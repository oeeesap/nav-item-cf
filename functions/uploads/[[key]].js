// 配信上传的图片，路径 /uploads/<filename>
// 顺序：R2（绑了才有）-> KV（LOGO_KV / KV）-> D1 stored_files
function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function onRequestGet({ params, env }) {
  const key = Array.isArray(params.key) ? params.key.join('/') : params.key;

  if (env.BUCKET) {
    const obj = await env.BUCKET.get(key);
    if (obj) {
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set('etag', obj.httpEtag);
      headers.set('cache-control', 'public, max-age=31536000, immutable');
      return new Response(obj.body, { headers });
    }
  }

  const kv = env.LOGO_KV || env.KV || env.LOGOS || null;
  if (kv) {
    try {
      const raw = await kv.get('file:' + key);
      if (raw) {
        const v = JSON.parse(raw);
        if (v && v.data) {
          return new Response(base64ToBytes(v.data), {
            headers: {
              'Content-Type': v.contentType || 'application/octet-stream',
              'Cache-Control': 'public, max-age=31536000, immutable',
              'X-Logo-Source': 'kv',
            },
          });
        }
      }
    } catch (e) {}
  }

  if (env.DB) {
    try {
      const row = await env.DB.prepare(
        'SELECT content_type, data FROM stored_files WHERE key = ?'
      ).bind(key).first();
      if (row && row.data) {
        let b64 = row.data;
        // 分片存储：主行是 {parts:n} 元信息，拼回分片
        if (b64.startsWith('{')) {
          try {
            const meta = JSON.parse(b64);
            if (meta && meta.parts) {
              const chunks = [];
              for (let i = 0; i < meta.parts; i++) {
                const part = await env.DB.prepare(
                  'SELECT data FROM stored_files WHERE key = ?'
                ).bind(key + '#' + i).first();
                if (!part || !part.data) { chunks.length = 0; break; }
                chunks.push(part.data);
              }
              b64 = chunks.join('');
            }
          } catch (e) { b64 = ''; }
        }
        if (!b64) return new Response('Not found', { status: 404 });
        return new Response(base64ToBytes(b64), {
          headers: {
            'Content-Type': row.content_type || 'application/octet-stream',
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-Logo-Source': 'd1',
          },
        });
      }
    } catch (e) {}
  }

  return new Response('Not found', { status: 404 });
}
