// Cloudflare Pages Functions —— 全部后端 API（迁移自 Express routes/*）
// 运行环境: Cloudflare Workers。数据库: D1(env.DB)。对象存储: R2(env.BUCKET)。
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { sign, verify } from 'hono/jwt';
import { handle } from 'hono/cloudflare-pages';
import bcrypt from 'bcryptjs';
import { ensureDbInitialized } from '../lib/init.js';

const app = new Hono().basePath('/api');

app.use('*', cors());

// 首次请求自动建表 + 写入默认数据（幂等，无需手动执行 schema.sql）
app.use('*', async (c, next) => {
  try {
    await ensureDbInitialized(c.env);
  } catch (e) {
    return c.json({ error: '数据库初始化失败: ' + (e && e.message ? e.message : e) }, 500);
  }
  await next();
});

// ---------- 工具函数 ----------
function jwtSecret(env) {
  return env.JWT_SECRET || 'your_jwt_secret_key';
}

// 认证中间件: 校验 Authorization: Bearer <token>
async function auth(c, next) {
  const header = c.req.header('Authorization') || '';
  if (!header.startsWith('Bearer ')) {
    return c.json({ error: '未授权' }, 401);
  }
  try {
    const payload = await verify(header.slice(7), jwtSecret(c.env), 'HS256');
    c.set('user', payload);
    await next();
  } catch (e) {
    return c.json({ error: '无效token' }, 401);
  }
}

function getClientIp(c) {
  let ip = c.req.header('CF-Connecting-IP')
    || c.req.header('x-forwarded-for')
    || '';
  if (ip.includes(',')) ip = ip.split(',')[0].trim();
  if (ip.startsWith('::ffff:')) ip = ip.replace('::ffff:', '');
  return ip;
}

function getShanghaiTime() {
  const parts = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).formatToParts(new Date());
  const p = {};
  parts.forEach(x => { p[x.type] = x.value; });
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}


// ==================== Logo 兜底（D1 / KV） ====================
// 前端顺序：官方 logo -> apple-touch-icon -> Google favicon -> favicon.ico
//            -> 后台上传的备用 logo(custom_logo_path) -> 本接口 -> 默认图。
// 本接口先读 KV（绑定 LOGO_KV 或 KV 时），再读 D1 logo_cache；
// 都没有时服务端再抓一次官方 logo，存入 KV + D1 后返回，之后官方挂了也能显示。
const LOGO_MAX_BYTES = 512 * 1024;

function logoKv(env) {
  return env.LOGO_KV || env.KV || env.LOGOS || null;
}

function hostOf(url) {
  try { return new URL(url).hostname.toLowerCase(); } catch { return ''; }
}

function isPrivateHost(host) {
  return !host || host === 'localhost' || host.endsWith('.local') ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) || host === '::1';
}

function bytesToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function getStoredLogo(env, host) {
  const kv = logoKv(env);
  if (kv) {
    try {
      const raw = await kv.get('logo:' + host);
      if (raw) {
        const v = JSON.parse(raw);
        if (v && v.data) return { ...v, from: 'kv' };
      }
    } catch (e) {}
  }
  try {
    const row = await env.DB.prepare(
      'SELECT content_type, data, source_url FROM logo_cache WHERE host = ?'
    ).bind(host).first();
    if (row && row.data) {
      return { contentType: row.content_type, data: row.data, sourceUrl: row.source_url, from: 'd1' };
    }
  } catch (e) {}
  return null;
}

async function putStoredLogo(env, host, logo) {
  const value = {
    contentType: logo.contentType || 'image/png',
    data: logo.data,
    sourceUrl: logo.sourceUrl || '',
    updatedAt: new Date().toISOString(),
  };
  const kv = logoKv(env);
  if (kv) {
    try { await kv.put('logo:' + host, JSON.stringify(value)); } catch (e) {}
  }
  try {
    await env.DB.prepare(
      `INSERT INTO logo_cache (host, content_type, data, source_url, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(host) DO UPDATE SET content_type=excluded.content_type,
         data=excluded.data, source_url=excluded.source_url, updated_at=excluded.updated_at`
    ).bind(host, value.contentType, value.data, value.sourceUrl, value.updatedAt).run();
  } catch (e) {}
  return value;
}

function officialLogoCandidates(card) {
  const list = [];
  const push = (u) => { if (u && !list.includes(u)) list.push(u); };
  if (card.logo_url) push(card.logo_url);
  try {
    const url = new URL(card.url);
    push(url.origin + '/apple-touch-icon.png');
    push(url.origin + '/favicon.ico');
    push(`https://www.google.com/s2/favicons?domain=${url.hostname}&sz=128`);
  } catch (e) {}
  return list;
}

async function fetchLogoImage(url) {
  let target;
  try { target = new URL(url); } catch { return null; }
  if (!/^https?:$/.test(target.protocol) || isPrivateHost(target.hostname)) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(target.toString(), {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NavItemLogo/1.0)' },
    });
    if (!res.ok) return null;
    const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const looksImage = type.startsWith('image/') ||
      ((type === 'application/octet-stream' || type === '') && /\.(png|jpe?g|gif|webp|ico|svg)(\?|$)/i.test(target.pathname));
    if (!looksImage) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (!buf.length || buf.length > LOGO_MAX_BYTES) return null;
    return {
      contentType: type.startsWith('image/') ? type : 'image/x-icon',
      data: bytesToBase64(buf),
      sourceUrl: target.toString(),
    };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// 把卡片的官方 logo 抓一份存进 KV + D1（已有则不重复抓）
async function cacheCardLogo(env, card) {
  const host = hostOf(card && card.url);
  if (!host || isPrivateHost(host)) return null;
  const existing = await getStoredLogo(env, host);
  if (existing) return existing;
  for (const candidate of officialLogoCandidates(card)) {
    const logo = await fetchLogoImage(candidate);
    if (logo) return { ...(await putStoredLogo(env, host, logo)), from: 'cache' };
  }
  return null;
}

function cacheCardLogoInBackground(c, card) {
  const task = cacheCardLogo(c.env, card).catch(() => null);
  try { c.executionCtx.waitUntil(task); } catch (e) {}
}

// ==================== 登录 ====================
app.post('/login', async (c) => {
  const { username, password } = await c.req.json().catch(() => ({}));
  const user = await c.env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
  if (!user) return c.json({ error: '用户名或密码错误' }, 401);

  const ok = bcrypt.compareSync(password || '', user.password);
  if (!ok) return c.json({ error: '用户名或密码错误' }, 401);

  const lastLoginTime = user.last_login_time;
  const lastLoginIp = user.last_login_ip;
  const now = getShanghaiTime();
  const ip = getClientIp(c);
  await c.env.DB.prepare('UPDATE users SET last_login_time = ?, last_login_ip = ? WHERE id = ?')
    .bind(now, ip, user.id).run();

  const token = await sign(
    { id: user.id, username: user.username, exp: Math.floor(Date.now() / 1000) + 2 * 60 * 60 },
    jwtSecret(c.env)
  );
  return c.json({ token, lastLoginTime, lastLoginIp });
});

// ==================== 菜单 ====================
app.get('/menus', async (c) => {
  const page = c.req.query('page');
  const pageSize = c.req.query('pageSize');

  if (!page && !pageSize) {
    const menus = (await c.env.DB.prepare('SELECT * FROM menus ORDER BY "order"').all()).results;
    const result = [];
    for (const menu of menus) {
      const subMenus = (await c.env.DB.prepare('SELECT * FROM sub_menus WHERE parent_id = ? ORDER BY "order"')
        .bind(menu.id).all()).results;
      result.push({ ...menu, subMenus });
    }
    return c.json(result);
  }

  const pageNum = parseInt(page) || 1;
  const size = parseInt(pageSize) || 10;
  const offset = (pageNum - 1) * size;
  const total = (await c.env.DB.prepare('SELECT COUNT(*) as total FROM menus').first()).total;
  const rows = (await c.env.DB.prepare('SELECT * FROM menus ORDER BY "order" LIMIT ? OFFSET ?')
    .bind(size, offset).all()).results;
  return c.json({ total, page: pageNum, pageSize: size, data: rows });
});

app.get('/menus/:id/submenus', async (c) => {
  const rows = (await c.env.DB.prepare('SELECT * FROM sub_menus WHERE parent_id = ? ORDER BY "order"')
    .bind(c.req.param('id')).all()).results;
  return c.json(rows);
});

app.post('/menus', auth, async (c) => {
  const { name, order } = await c.req.json();
  const r = await c.env.DB.prepare('INSERT INTO menus (name, "order") VALUES (?, ?)')
    .bind(name, order || 0).run();
  return c.json({ id: r.meta.last_row_id });
});

app.put('/menus/:id', auth, async (c) => {
  const { name, order } = await c.req.json();
  const r = await c.env.DB.prepare('UPDATE menus SET name = ?, "order" = ? WHERE id = ?')
    .bind(name, order || 0, c.req.param('id')).run();
  return c.json({ changed: r.meta.changes });
});

app.delete('/menus/:id', auth, async (c) => {
  const r = await c.env.DB.prepare('DELETE FROM menus WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ deleted: r.meta.changes });
});

app.post('/menus/:id/submenus', auth, async (c) => {
  const { name, order } = await c.req.json();
  const r = await c.env.DB.prepare('INSERT INTO sub_menus (parent_id, name, "order") VALUES (?, ?, ?)')
    .bind(c.req.param('id'), name, order || 0).run();
  return c.json({ id: r.meta.last_row_id });
});

app.put('/menus/submenus/:id', auth, async (c) => {
  const { name, order } = await c.req.json();
  const r = await c.env.DB.prepare('UPDATE sub_menus SET name = ?, "order" = ? WHERE id = ?')
    .bind(name, order || 0, c.req.param('id')).run();
  return c.json({ changed: r.meta.changes });
});

app.delete('/menus/submenus/:id', auth, async (c) => {
  const r = await c.env.DB.prepare('DELETE FROM sub_menus WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ deleted: r.meta.changes });
});

// ==================== 卡片 ====================
app.get('/cards/:menuId', async (c) => {
  const subMenuId = c.req.query('subMenuId');
  let rows;
  if (subMenuId) {
    rows = (await c.env.DB.prepare('SELECT * FROM cards WHERE sub_menu_id = ? ORDER BY "order"')
      .bind(subMenuId).all()).results;
  } else {
    rows = (await c.env.DB.prepare('SELECT * FROM cards WHERE menu_id = ? AND sub_menu_id IS NULL ORDER BY "order"')
      .bind(c.req.param('menuId')).all()).results;
  }
  rows.forEach(card => {
    card.display_logo = card.logo_url || (card.url.replace(/\/+$/, '') + '/favicon.ico');
    // 官方 logo 加载失败时前端改用这个：KV / D1 里存的 logo
    card.fallback_logo = '/api/logo-fallback/' + card.id;
    if (card.custom_logo_path) {
      card.custom_logo_url = /^(https?:|data:|blob:)/.test(card.custom_logo_path)
        ? card.custom_logo_path
        : '/uploads/' + String(card.custom_logo_path).replace(/^\/+/, '');
    }
  });
  return c.json(rows);
});

app.post('/cards', auth, async (c) => {
  const { menu_id, sub_menu_id, title, url, logo_url, custom_logo_path, desc, order } = await c.req.json();
  const r = await c.env.DB.prepare(
    'INSERT INTO cards (menu_id, sub_menu_id, title, url, logo_url, custom_logo_path, desc, "order") VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(menu_id ?? null, sub_menu_id || null, title, url, logo_url ?? null, custom_logo_path ?? null, desc ?? null, order || 0).run();
  cacheCardLogoInBackground(c, { url, logo_url });
  return c.json({ id: r.meta.last_row_id });
});

app.put('/cards/:id', auth, async (c) => {
  const { menu_id, sub_menu_id, title, url, logo_url, custom_logo_path, desc, order } = await c.req.json();
  const r = await c.env.DB.prepare(
    'UPDATE cards SET menu_id = ?, sub_menu_id = ?, title = ?, url = ?, logo_url = ?, custom_logo_path = ?, desc = ?, "order" = ? WHERE id = ?'
  ).bind(menu_id ?? null, sub_menu_id || null, title, url, logo_url ?? null, custom_logo_path ?? null, desc ?? null, order || 0, c.req.param('id')).run();
  cacheCardLogoInBackground(c, { url, logo_url });
  return c.json({ changed: r.meta.changes });
});

app.delete('/cards/:id', auth, async (c) => {
  const r = await c.env.DB.prepare('DELETE FROM cards WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ deleted: r.meta.changes });
});


// 官方 logo 识别/加载不了时用：返回 KV / D1 里存的 logo（没有就现抓官方的存好再返回）
app.get('/logo-fallback/:id', async (c) => {
  const card = await c.env.DB.prepare('SELECT * FROM cards WHERE id = ?')
    .bind(c.req.param('id')).first();
  if (!card) return c.text('Not found', 404);
  const host = hostOf(card.url);
  let logo = host ? await getStoredLogo(c.env, host) : null;
  if (!logo) logo = await cacheCardLogo(c.env, card);
  if (!logo || !logo.data) return c.text('No stored logo', 404);
  return new Response(base64ToBytes(logo.data), {
    headers: {
      'Content-Type': logo.contentType || 'image/png',
      'Cache-Control': 'public, max-age=604800',
      'X-Logo-Source': logo.from || 'stored',
    },
  });
});

// ==================== 文件上传（R2，可选；无 R2 存 D1 / KV） ====================
async function saveToR2(c, field, prefix) {
  const body = await c.req.parseBody();
  const file = body[field];
  if (!file || typeof file === 'string') return null;
  const name = file.name || '';
  const dot = name.lastIndexOf('.');
  const ext = dot >= 0 ? name.slice(dot) : '';
  const filename = `${prefix}${Date.now()}${ext}`;
  const buf = await file.arrayBuffer();
  if (c.env.BUCKET) {
    await c.env.BUCKET.put(filename, buf, {
      httpMetadata: { contentType: file.type || 'application/octet-stream' }
    });
    return filename;
  }
  // 没绑 R2（不用绑卡）：上传文件存 D1，/uploads/ 从那里读。
  // D1 单行有大小上限，大背景图 base64 后很容易超限导致上传失败，
  // 所以分片存：主行 data 存 JSON 元信息 {parts:n}，分片行 key#0..n-1。
  if (buf.byteLength > 20 * 1024 * 1024) {
    throw new Error('图片太大了（超过 20MB），请换一张小一点的');
  }
  const b64 = bytesToBase64(new Uint8Array(buf));
  const contentType = file.type || 'application/octet-stream';
  const updatedAt = new Date().toISOString();
  const CHUNK = 400000;
  const parts = Math.max(1, Math.ceil(b64.length / CHUNK));
  const kv = logoKv(c.env);
  if (kv && b64.length <= 20 * 1024 * 1024) {
    try { await kv.put('file:' + filename, JSON.stringify({ contentType, data: b64, updatedAt })); } catch (e) {}
  }
  const stmt = c.env.DB.prepare(
    `INSERT INTO stored_files (key, content_type, data, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET content_type=excluded.content_type,
       data=excluded.data, updated_at=excluded.updated_at`
  );
  const batch = [stmt.bind(filename, contentType, JSON.stringify({ parts }), updatedAt)];
  for (let i = 0; i < parts; i++) {
    batch.push(stmt.bind(filename + '#' + i, contentType, b64.slice(i * CHUNK, (i + 1) * CHUNK), updatedAt));
  }
  await c.env.DB.batch(batch);
  return filename;
}

app.post('/upload', auth, async (c) => {
  try {
    const filename = await saveToR2(c, 'logo', '');
    if (!filename) return c.json({ error: 'No file uploaded' }, 400);
    return c.json({ filename, url: '/uploads/' + filename });
  } catch (e) {
    return c.json({ error: '上传失败：' + (e && e.message ? e.message : e) }, 500);
  }
});

// ==================== 广告 ====================
app.get('/ads', async (c) => {
  const page = c.req.query('page');
  const pageSize = c.req.query('pageSize');
  if (!page && !pageSize) {
    const rows = (await c.env.DB.prepare('SELECT * FROM ads').all()).results;
    return c.json(rows);
  }
  const pageNum = parseInt(page) || 1;
  const size = parseInt(pageSize) || 10;
  const offset = (pageNum - 1) * size;
  const total = (await c.env.DB.prepare('SELECT COUNT(*) as total FROM ads').first()).total;
  const rows = (await c.env.DB.prepare('SELECT * FROM ads LIMIT ? OFFSET ?').bind(size, offset).all()).results;
  return c.json({ total, page: pageNum, pageSize: size, data: rows });
});

app.post('/ads', auth, async (c) => {
  const { position, img, url } = await c.req.json();
  const r = await c.env.DB.prepare('INSERT INTO ads (position, img, url) VALUES (?, ?, ?)')
    .bind(position, img, url).run();
  return c.json({ id: r.meta.last_row_id });
});

app.put('/ads/:id', auth, async (c) => {
  const { img, url } = await c.req.json();
  const r = await c.env.DB.prepare('UPDATE ads SET img = ?, url = ? WHERE id = ?')
    .bind(img, url, c.req.param('id')).run();
  return c.json({ changed: r.meta.changes });
});

app.delete('/ads/:id', auth, async (c) => {
  const r = await c.env.DB.prepare('DELETE FROM ads WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ deleted: r.meta.changes });
});

// ==================== 友情链接 ====================
app.get('/friends', async (c) => {
  const page = c.req.query('page');
  const pageSize = c.req.query('pageSize');
  if (!page && !pageSize) {
    const rows = (await c.env.DB.prepare('SELECT * FROM friends').all()).results;
    return c.json(rows);
  }
  const pageNum = parseInt(page) || 1;
  const size = parseInt(pageSize) || 10;
  const offset = (pageNum - 1) * size;
  const total = (await c.env.DB.prepare('SELECT COUNT(*) as total FROM friends').first()).total;
  const rows = (await c.env.DB.prepare('SELECT * FROM friends LIMIT ? OFFSET ?').bind(size, offset).all()).results;
  return c.json({ total, page: pageNum, pageSize: size, data: rows });
});

app.post('/friends', auth, async (c) => {
  const { title, url, logo } = await c.req.json();
  const r = await c.env.DB.prepare('INSERT INTO friends (title, url, logo) VALUES (?, ?, ?)')
    .bind(title, url, logo).run();
  return c.json({ id: r.meta.last_row_id });
});

app.put('/friends/:id', auth, async (c) => {
  const { title, url, logo } = await c.req.json();
  const r = await c.env.DB.prepare('UPDATE friends SET title = ?, url = ?, logo = ? WHERE id = ?')
    .bind(title, url, logo, c.req.param('id')).run();
  return c.json({ changed: r.meta.changes });
});

app.delete('/friends/:id', auth, async (c) => {
  const r = await c.env.DB.prepare('DELETE FROM friends WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ deleted: r.meta.changes });
});

// ==================== 用户 ====================
app.get('/users/profile', auth, async (c) => {
  const user = await c.env.DB.prepare('SELECT id, username FROM users WHERE id = ?')
    .bind(c.get('user').id).first();
  if (!user) return c.json({ message: '用户不存在' }, 404);
  return c.json({ data: user });
});

app.get('/users/me', auth, async (c) => {
  const user = await c.env.DB.prepare('SELECT id, username, last_login_time, last_login_ip FROM users WHERE id = ?')
    .bind(c.get('user').id).first();
  if (!user) return c.json({ message: '用户不存在' }, 404);
  return c.json({ last_login_time: user.last_login_time, last_login_ip: user.last_login_ip });
});

app.put('/users/password', auth, async (c) => {
  const { oldPassword, newPassword } = await c.req.json();
  if (!oldPassword || !newPassword) return c.json({ message: '请提供旧密码和新密码' }, 400);
  if (newPassword.length < 6) return c.json({ message: '新密码长度至少6位' }, 400);

  const user = await c.env.DB.prepare('SELECT password FROM users WHERE id = ?').bind(c.get('user').id).first();
  if (!user) return c.json({ message: '用户不存在' }, 404);
  if (!bcrypt.compareSync(oldPassword, user.password)) return c.json({ message: '旧密码错误' }, 400);

  const newHash = bcrypt.hashSync(newPassword, 10);
  await c.env.DB.prepare('UPDATE users SET password = ? WHERE id = ?').bind(newHash, c.get('user').id).run();
  return c.json({ message: '密码修改成功' });
});

app.get('/users', auth, async (c) => {
  const page = c.req.query('page');
  const pageSize = c.req.query('pageSize');
  if (!page && !pageSize) {
    const users = (await c.env.DB.prepare('SELECT id, username FROM users').all()).results;
    return c.json({ data: users });
  }
  const pageNum = parseInt(page) || 1;
  const size = parseInt(pageSize) || 10;
  const offset = (pageNum - 1) * size;
  const total = (await c.env.DB.prepare('SELECT COUNT(*) as total FROM users').first()).total;
  const users = (await c.env.DB.prepare('SELECT id, username FROM users LIMIT ? OFFSET ?').bind(size, offset).all()).results;
  return c.json({ total, page: pageNum, pageSize: size, data: users });
});

// ==================== 站点设置 ====================
app.get('/settings', async (c) => {
  const rows = (await c.env.DB.prepare('SELECT key, value FROM site_settings').all()).results;
  const settings = {};
  rows.forEach(row => { settings[row.key] = row.value; });
  return c.json({ code: 200, data: settings });
});

app.put('/settings', auth, async (c) => {
  const settings = await c.req.json().catch(() => null);
  if (!settings || typeof settings !== 'object') return c.json({ code: 400, message: '参数无效' }, 400);

  const allowedKeys = [
    'site_name', 'admin_theme',
    'bg_desktop_type', 'bg_desktop_value',
    'bg_mobile_type', 'bg_mobile_value',
    'favicon_type', 'favicon_url',
    'card_font_size', 'card_icon_size', 'card_icon_style', 'site_theme', 'card_layout', 'card_columns', 'card_width', 'card_gap', 'card_height', 'icon_hue', 'icon_saturate', 'icon_brightness', 'icon_contrast', 'icon_tint'
  ];
  let updatedCount = 0;
  const stmt = c.env.DB.prepare('INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)');
  const batch = [];
  for (const [key, value] of Object.entries(settings)) {
    if (allowedKeys.includes(key)) {
      let v = String(value);
      if (key === 'card_font_size') v = String(Math.min(24, Math.max(12, parseInt(value, 10) || 16)));
      if (key === 'card_icon_size') v = String(Math.min(72, Math.max(20, parseInt(value, 10) || 32)));
      if (key === 'card_icon_style') v = ['tech', 'glass', 'circle', 'square', 'neon', 'plain', 'wide-glass', 'wide-crystal', 'wide-aurora', 'wide-pill', 'soft', 'cream', 'minimal', 'wood', 'paper', 'clay', 'transparent'].includes(value) ? value : 'tech';
      if (key === 'site_theme') v = ['default', 'night', 'green', 'navy', 'ocean', 'sunset', 'forest', 'amber', 'crimson', 'graphite'].includes(value) ? value : 'default';
      if (key === 'card_layout') v = ['wide', 'grid'].includes(value) ? value : 'wide';
      if (key === 'card_columns') v = String(Math.min(8, Math.max(3, parseInt(value, 10) || 5)));
      if (key === 'card_width') v = String(Math.min(115, Math.max(70, parseInt(value, 10) || 100)));
      if (key === 'card_gap') v = String(Math.min(40, Math.max(8, parseInt(value, 10) || 22)));
      if (key === 'card_height') v = String(Math.min(80, Math.max(36, parseInt(value, 10) || 52)));
      if (key === 'icon_hue') v = String(Math.min(180, Math.max(-180, parseInt(value, 10) || 0)));
      if (key === 'icon_saturate') v = String(Math.min(200, Math.max(0, isNaN(parseInt(value, 10)) ? 100 : parseInt(value, 10))));
      if (key === 'icon_brightness') v = String(Math.min(150, Math.max(50, parseInt(value, 10) || 100)));
      if (key === 'icon_contrast') v = String(Math.min(150, Math.max(50, parseInt(value, 10) || 100)));
      if (key === 'icon_tint') v = ['none', 'yellow', 'orange', 'blue', 'purple', 'black', 'white', 'cyan', 'red', 'green', 'pink'].includes(value) ? value : 'none';
      batch.push(stmt.bind(key, v));
      updatedCount++;
    }
  }
  if (batch.length) await c.env.DB.batch(batch);
  return c.json({ code: 200, message: `已更新 ${updatedCount} 项设置` });
});

app.post('/settings/upload-bg', auth, async (c) => {
  try {
    const filename = await saveToR2(c, 'bg', 'bg-');
    if (!filename) return c.json({ code: 400, message: '未选择文件' }, 400);
    return c.json({ code: 200, data: { url: '/uploads/' + filename } });
  } catch (e) {
    return c.json({ code: 500, message: '上传失败：' + (e && e.message ? e.message : e) }, 500);
  }
});

export const onRequest = handle(app);
