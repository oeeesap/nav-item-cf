<template>
  <div class="theme-manage">
    <div class="tm-card">
      <div class="tm-card-header">
        <h3 class="tm-card-title">主题管理</h3>
      </div>
      <div class="tm-card-body">
        <!-- 深色/浅色模式切换 -->
        <div class="tm-section">
          <label class="tm-label">后台主题模式</label>
          <div class="tm-theme-switch">
            <button
              :class="['tm-switch-btn', { active: form.admin_theme === 'light' }]"
              @click="form.admin_theme = 'light'"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
              浅色
            </button>
            <button
              :class="['tm-switch-btn', { active: form.admin_theme === 'dark' }]"
              @click="form.admin_theme = 'dark'"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              深色
            </button>
          </div>
        </div>

        <!-- 主页主题色 -->
        <div class="tm-section">
          <label class="tm-label">主页主题色</label>
          <div class="tm-theme-colors">
            <button v-for="th in siteThemes" :key="th.value" type="button"
              :class="['tm-theme-color-btn', { active: form.site_theme === th.value }]"
              @click="form.site_theme = th.value">
              <span :class="['tm-theme-swatch', 'swatch-' + th.value]"></span>
              {{ th.label }}
            </button>
          </div>
          <p class="tm-hint">选主题色会改变主页遮罩、卡片玻璃色和强调色，保存后主页生效。</p>
        </div>

        <!-- 站点名称 -->
        <div class="tm-section">
          <label class="tm-label">站点名称</label>
          <input v-model="form.site_name" class="tm-input" placeholder="请输入站点名称" />
          <p class="tm-hint">同时应用到浏览器标签页标题和主页展示</p>
        </div>


        <!-- 卡片字体 / 图标大小 -->
        <div class="tm-section">
          <label class="tm-label">卡片字体大小：{{ form.card_font_size }}px</label>
          <input type="range" min="12" max="24" step="1" v-model.number="form.card_font_size" class="tm-range" />
          <label class="tm-label" style="margin-top:16px;">卡片图标大小：{{ form.card_icon_size }}px</label>
          <input type="range" min="20" max="72" step="2" v-model.number="form.card_icon_size" class="tm-range" />
          <p class="tm-hint">图标优先取高清大图（apple-touch-icon / 128px），调大也清晰。保存后主页生效。</p>
          <label class="tm-label" style="margin-top:16px;">卡片布局</label>
          <div class="tm-icon-styles">
            <button v-for="lo in cardLayouts" :key="lo.value" type="button"
              :class="['tm-icon-style-btn', { active: form.card_layout === lo.value }]"
              @click="form.card_layout = lo.value">
              <span :class="['tm-layout-demo', 'demo-layout-' + lo.value]">
                <img src="/default-favicon.png" alt="" /><i>示例站点</i>
              </span>
              {{ lo.label }}
            </button>
          </div>
          <p class="tm-hint">横向长条：左图标右文字、玻璃感（默认）；方形网格：图标在上文字在下。</p>
          <label class="tm-label" style="margin-top:16px;">桌面列数</label>
          <div class="tm-icon-styles">
            <button v-for="n in cardColumnOptions" :key="n" type="button"
              :class="['tm-icon-style-btn', 'tm-columns-btn', { active: form.card_columns === n }]"
              @click="form.card_columns = n">
              <span class="tm-columns-demo" :style="{ gridTemplateColumns: `repeat(${n}, 1fr)` }">
                <i v-for="i in n * 2" :key="i"></i>
              </span>
              {{ n }} 列
            </button>
          </div>
          <p class="tm-hint">桌面端每排显示的卡片数（默认 5 列）；窗口较窄时逐级减少，手机自动减少。</p>
          <label class="tm-label" style="margin-top:16px;">横向卡片长度：{{ form.card_width }}%</label>
          <input type="range" min="70" max="115" step="1" v-model.number="form.card_width" class="tm-range" />
          <p class="tm-hint">横向长条已压细高度；长度可拉长到 115% 或缩短到 70%（默认 100%），保存后主页生效，手机自动满宽。</p>
          <label class="tm-label" style="margin-top:16px;">横向卡片细宽（高度）：{{ form.card_height }}px</label>
          <input type="range" min="36" max="80" step="1" v-model.number="form.card_height" class="tm-range" />
          <p class="tm-hint">横向长条的细宽/高度（默认 52px，与现在一样）；调小更细，调大更宽厚，保存后主页生效。</p>
          <label class="tm-label" style="margin-top:16px;">卡片间距：{{ form.card_gap }}px</label>
          <input type="range" min="8" max="40" step="1" v-model.number="form.card_gap" class="tm-range" />
          <p class="tm-hint">卡片之间横竖距离（默认 22px，比原来更疏朗）；调大更透气，调小更密集，保存后主页生效，手机自动收窄。</p>
          <label class="tm-label" style="margin-top:16px;">图标风格</label>
          <div class="tm-icon-style-group">
            <div class="tm-icon-styles">
              <button v-for="st in iconStyles" :key="st.value" type="button"
                :class="['tm-icon-style-btn', { active: form.card_icon_style === st.value }]"
                @click="form.card_icon_style = st.value">
                <span :class="['tm-icon-style-demo', 'demo-' + st.value]">
                  <img src="/default-favicon.png" :style="{ filter: iconFilter }" alt="" />
                </span>
                {{ st.label }}
              </button>
            </div>
            <label class="tm-sub-label">调色（色块）</label>
            <div class="tm-tint-swatches" @mouseleave="previewTint = null">
              <button v-for="tc in iconTints" :key="tc.value" type="button"
                :class="['tm-tint-btn', { active: form.icon_tint === tc.value, previewing: previewTint === tc.value }]"
                @mouseenter="previewTint = tc.value" @focus="previewTint = tc.value" @blur="previewTint = null"
                @touchstart.passive="previewTint = tc.value"
                @click="form.icon_tint = tc.value">
                <span class="tm-tint-dot" :style="{ background: tc.swatch }"></span>
                <img src="/default-favicon.png" class="tm-tint-sample" :style="{ filter: tintFilter(tc.value) }" alt="" />
                {{ tc.label }}
              </button>
            </div>
            <p class="tm-hint">黄 / 橙 / 蓝 / 紫 / 黑 / 白 / 青等单色染色：悬停（手机轻触）色块，上面的图标风格和下方大预览都会先变色看效果，点选后保存主页生效；选「原色」恢复图标本来的颜色。下面的色相 / 饱和 / 光亮 / 对比滑杆还能在此基础上微调。</p>
          </div>
          <label class="tm-label" style="margin-top:16px;">图标颜色（色相）：{{ form.icon_hue }}°</label>
          <input type="range" min="-180" max="180" step="1" v-model.number="form.icon_hue" class="tm-range" />
          <label class="tm-label" style="margin-top:16px;">图标饱和度：{{ form.icon_saturate }}%</label>
          <input type="range" min="0" max="200" step="1" v-model.number="form.icon_saturate" class="tm-range" />
          <label class="tm-label" style="margin-top:16px;">图标光亮（亮度）：{{ form.icon_brightness }}%</label>
          <input type="range" min="50" max="150" step="1" v-model.number="form.icon_brightness" class="tm-range" />
          <label class="tm-label" style="margin-top:16px;">图标对比度：{{ form.icon_contrast }}%</label>
          <input type="range" min="50" max="150" step="1" v-model.number="form.icon_contrast" class="tm-range" />
          <p class="tm-hint">自定义图标颜色：色相转颜色、饱和调鲜艳/灰白、光亮调明暗、对比调深浅（默认 0°/100%/100%/100% 为原样）；下方预览实时变化，保存后主页生效。</p>
          <button type="button" class="tm-restore-btn" @click="resetIconColor">恢复图标原色</button>
          <div class="tm-size-preview">
            <div :class="['tm-preview-card', { 'tm-preview-wide': form.card_layout === 'wide' }]"
              :style="form.card_layout === 'wide' ? { width: Math.round(260 * form.card_width / 100) + 'px', maxWidth: '100%', minHeight: form.card_height + 'px', boxSizing: 'border-box' } : {}">
              <span :class="['tm-icon-style-demo', 'demo-' + form.card_icon_style, 'tm-preview-base']"
                :style="form.card_layout === 'wide'
                  ? { width: (form.card_icon_size + 6) + 'px', height: (form.card_icon_size + 6) + 'px', borderRadius: '12px' }
                  : form.card_icon_style.startsWith('wide-')
                  ? { width: (form.card_icon_size + 38) + 'px', height: (form.card_icon_size + 12) + 'px' }
                  : { width: (form.card_icon_size + 18) + 'px', height: (form.card_icon_size + 18) + 'px' }">
                <img src="/default-favicon.png" :style="{ width: form.card_icon_size + 'px', height: form.card_icon_size + 'px', filter: iconFilter }" alt="" />
              </span>
              <span :style="{ fontSize: form.card_font_size + 'px' }">示例站点</span>
            </div>
          </div>
        </div>

        <!-- 自定义 Favicon -->
        <div class="tm-section">
          <label class="tm-label">自定义 Favicon</label>
          <div class="tm-tabs">
            <button :class="['tm-tab', { active: form.favicon_type === 'upload' }]" @click="form.favicon_type = 'upload'">上传图标</button>
            <button :class="['tm-tab', { active: form.favicon_type === 'url' }]" @click="form.favicon_type = 'url'">图标 API / URL</button>
          </div>
          <div v-if="form.favicon_type === 'upload'" class="tm-upload-area">
            <input type="file" accept="image/*" @change="e => handleUpload(e, 'favicon')" ref="faviconFileInput" class="tm-file-input" />
            <button class="tm-upload-btn" @click="$refs.faviconFileInput.click()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              选择图标
            </button>
            <span v-if="uploadingFavicon" class="tm-uploading">上传中...</span>
          </div>
          <div v-else>
            <input v-model="form.favicon_url" class="tm-input" placeholder="请输入 Favicon 图片 URL" />
          </div>
          <div v-if="form.favicon_url" class="tm-preview" style="border:none; margin-top:8px;">
            <img :src="form.favicon_url" class="tm-favicon-preview" @error="e => e.target.style.display='none'" />
          </div>
        </div>

        
        <!-- 默认壁纸库 -->
        <div class="tm-section">
          <label class="tm-label">默认壁纸</label>
          <p class="tm-hint">点一张就设为桌面背景（移动端留空时跟随），再点保存设置生效；也可以一键恢复默认壁纸。</p>
          <div class="tm-wallpapers">
            <button v-for="w in defaultWallpapers" :key="w.url" type="button"
              :class="['tm-wallpaper', { active: form.bg_desktop_value === w.url }]"
              @click="pickWallpaper(w)">
              <img :src="w.thumb" :alt="w.label" loading="lazy" />
              <span>{{ w.label }}</span>
            </button>
          </div>
          <button type="button" class="tm-restore-btn" @click="restoreDefaultBg">恢复默认壁纸</button>
        </div>

        <!-- 桌面端背景图片 -->
        <div class="tm-section">
          <label class="tm-label">桌面端背景图片</label>
          <div class="tm-tabs">
            <button :class="['tm-tab', { active: form.bg_desktop_type === 'upload' }]" @click="form.bg_desktop_type = 'upload'">上传图片</button>
            <button :class="['tm-tab', { active: form.bg_desktop_type === 'url' }]" @click="form.bg_desktop_type = 'url'">图片 API / URL</button>
          </div>
          <div v-if="form.bg_desktop_type === 'upload'" class="tm-upload-area">
            <input type="file" accept="image/*" @change="e => handleUpload(e, 'desktop')" ref="desktopFileInput" class="tm-file-input" />
            <button class="tm-upload-btn" @click="$refs.desktopFileInput.click()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              选择图片
            </button>
            <span v-if="uploadingDesktop" class="tm-uploading">上传中...</span>
          </div>
          <div v-else>
            <input v-model="form.bg_desktop_value" class="tm-input" placeholder="请输入背景图片 URL 或 API 地址" />
          </div>
          <div v-if="form.bg_desktop_value" class="tm-preview">
            <img :src="form.bg_desktop_value" class="tm-preview-img" @error="e => e.target.style.display='none'" />
          </div>
        </div>

        <!-- 移动端背景图片 -->
        <div class="tm-section">
          <label class="tm-label">移动端背景图片</label>
          <p class="tm-hint">留空则使用桌面端背景图片</p>
          <div class="tm-tabs">
            <button :class="['tm-tab', { active: form.bg_mobile_type === 'upload' }]" @click="form.bg_mobile_type = 'upload'">上传图片</button>
            <button :class="['tm-tab', { active: form.bg_mobile_type === 'url' }]" @click="form.bg_mobile_type = 'url'">图片 API / URL</button>
          </div>
          <div v-if="form.bg_mobile_type === 'upload'" class="tm-upload-area">
            <input type="file" accept="image/*" @change="e => handleUpload(e, 'mobile')" ref="mobileFileInput" class="tm-file-input" />
            <button class="tm-upload-btn" @click="$refs.mobileFileInput.click()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              选择图片
            </button>
            <span v-if="uploadingMobile" class="tm-uploading">上传中...</span>
          </div>
          <div v-else>
            <input v-model="form.bg_mobile_value" class="tm-input" placeholder="请输入移动端背景图片 URL（留空使用桌面端）" />
          </div>
          <div v-if="form.bg_mobile_value" class="tm-preview">
            <img :src="form.bg_mobile_value" class="tm-preview-img tm-preview-mobile" @error="e => e.target.style.display='none'" />
          </div>
        </div>

        <!-- 保存按钮 -->
        <div class="tm-actions">
          <button class="tm-save-btn" @click="saveSettings" :disabled="saving">
            {{ saving ? '保存中...' : '保存设置' }}
          </button>
          <span v-if="saveMsg" class="tm-save-msg" :class="saveMsgType">{{ saveMsg }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';

const emit = defineEmits(['theme-change']);

const form = ref({
  site_name: '',
  admin_theme: 'light',
  bg_desktop_type: 'url',
  bg_desktop_value: '',
  bg_mobile_type: 'url',
  bg_mobile_value: '',
  favicon_type: 'url',
  favicon_url: '',
  card_font_size: 16,
  card_icon_size: 32,
  card_icon_style: 'tech',
  card_layout: 'wide',
  card_columns: 5,
  card_width: 100,
  card_gap: 22,
  card_height: 52,
  site_theme: 'default',
  icon_hue: 0,
  icon_saturate: 100,
  icon_brightness: 100,
  icon_contrast: 100,
  icon_tint: 'none'
});

const siteThemes = [
  { value: 'default', label: '默认' },
  { value: 'night', label: '夜间模式' },
  { value: 'green', label: '绿色' },
  { value: 'navy', label: '军蓝' },
  { value: 'ocean', label: '深海' },
  { value: 'sunset', label: '紫霞' },
  { value: 'forest', label: '墨绿' },
  { value: 'amber', label: '琥珀' },
  { value: 'crimson', label: '绯红' },
  { value: 'graphite', label: '石墨' }
];

const cardColumnOptions = [3, 4, 5, 6, 7, 8];

const iconTints = [
  { value: 'none', label: '原色', swatch: 'linear-gradient(135deg,#f87171,#facc15 35%,#4ade80 60%,#38bdf8 85%,#a78bfa)' },
  { value: 'yellow', label: '黄', swatch: '#facc15' },
  { value: 'orange', label: '橙', swatch: '#fb923c' },
  { value: 'blue', label: '蓝', swatch: '#3b82f6' },
  { value: 'purple', label: '紫', swatch: '#a855f7' },
  { value: 'black', label: '黑', swatch: '#111827' },
  { value: 'white', label: '白', swatch: '#ffffff' },
  { value: 'cyan', label: '青', swatch: '#22d3ee' },
  { value: 'red', label: '红', swatch: '#ef4444' },
  { value: 'green', label: '绿', swatch: '#22c55e' },
  { value: 'pink', label: '粉', swatch: '#f472b6' }
];
const TINT_FILTERS = {
  yellow: 'grayscale(1) sepia(1) saturate(420%) hue-rotate(8deg)',
  orange: 'grayscale(1) sepia(1) saturate(520%) hue-rotate(-12deg)',
  blue: 'grayscale(1) sepia(1) saturate(420%) hue-rotate(178deg)',
  purple: 'grayscale(1) sepia(1) saturate(360%) hue-rotate(-128deg)',
  black: 'grayscale(1) brightness(0)',
  white: 'grayscale(1) brightness(0) invert(1)',
  cyan: 'grayscale(1) sepia(1) saturate(420%) hue-rotate(143deg)',
  red: 'grayscale(1) sepia(1) saturate(520%) hue-rotate(-42deg)',
  green: 'grayscale(1) sepia(1) saturate(360%) hue-rotate(88deg)',
  pink: 'grayscale(1) sepia(1) saturate(320%) hue-rotate(-72deg)'
};
function tintFilter(v) { return TINT_FILTERS[v] || 'none'; }
// 悬停/轻触色块时先预览（不改已选值），移开恢复已选颜色
const previewTint = ref(null);
const iconFilter = computed(() => {
  const tint = previewTint.value ?? form.value.icon_tint;
  const base = TINT_FILTERS[tint] ? TINT_FILTERS[tint] + ' ' : '';
  return `${base}hue-rotate(${form.value.icon_hue}deg) saturate(${form.value.icon_saturate}%) brightness(${form.value.icon_brightness}%) contrast(${form.value.icon_contrast}%)`;
});
function resetIconColor() {
  form.value.icon_tint = 'none';
  form.value.icon_hue = 0;
  form.value.icon_saturate = 100;
  form.value.icon_brightness = 100;
  form.value.icon_contrast = 100;
}

const cardLayouts = [
  { value: 'wide', label: '横向长条' },
  { value: 'grid', label: '方形网格' }
];

const iconStyles = [
  { value: 'tech', label: '科技' },
  { value: 'glass', label: '玻璃' },
  { value: 'circle', label: '圆形' },
  { value: 'square', label: '方形' },
  { value: 'neon', label: '霓虹' },
  { value: 'plain', label: '简洁' },
  { value: 'wide-glass', label: '横向玻璃' },
  { value: 'wide-crystal', label: '横向水晶' },
  { value: 'wide-aurora', label: '横向极光' },
  { value: 'wide-pill', label: '横向胶囊' },
  { value: 'soft', label: '柔和' },
  { value: 'cream', label: '奶油' },
  { value: 'minimal', label: '极简' },
  { value: 'wood', label: '木纹' },
  { value: 'paper', label: '纸感' },
  { value: 'clay', label: '陶土' },
  { value: 'transparent', label: '透明' }
];

const DEFAULT_BG = 'https://wallpaperbat.com/img/389651-space-universe-blue-nebula-outer-space-darkness-stars-glow.jpg';
const unsplash = (id) => ({
  url: `https://images.unsplash.com/${id}?w=3840&q=90&auto=format&fit=crop`,
  thumb: `https://images.unsplash.com/${id}?w=400&q=60&auto=format&fit=crop`
});
const defaultWallpapers = [
  { label: '军蓝星云（默认）', url: DEFAULT_BG, thumb: DEFAULT_BG },
  { label: '山间晨光', ...unsplash('photo-1469474968028-56623f02e42e') },
  { label: '森林', ...unsplash('photo-1441974231531-c6227db76b6e') },
  { label: '云雾山峦', ...unsplash('photo-1470071459604-3b5ec3a7fe05') },
  { label: '雪山', ...unsplash('photo-1506905925346-21bda4d32df4') },
  { label: '星空雪山', ...unsplash('photo-1519681393784-d120267933ba') },
  { label: '湖畔山色', ...unsplash('photo-1493246507139-91e8fad9978e') },
  { label: '草原落日', ...unsplash('photo-1472214103451-9374bd1c798e') },
  { label: '海滩', ...unsplash('photo-1507525428034-b723cf961d3e') }
];

function pickWallpaper(w) {
  form.value.bg_desktop_type = 'url';
  form.value.bg_desktop_value = w.url;
}

function restoreDefaultBg() {
  form.value.bg_desktop_type = 'url';
  form.value.bg_desktop_value = DEFAULT_BG;
  form.value.bg_mobile_type = 'url';
  form.value.bg_mobile_value = '';
  saveSettings();
}

const saving = ref(false);
const saveMsg = ref('');
const saveMsgType = ref('success');
const uploadingDesktop = ref(false);
const uploadingMobile = ref(false);
const uploadingFavicon = ref(false);

const getHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
});

/**
 * 加载当前站点设置
 */
const loadSettings = async () => {
  try {
    const res = await fetch('/api/settings');
    const data = await res.json();
    if (data.code === 200 && data.data) {
      Object.keys(form.value).forEach(key => {
        if (data.data[key] !== undefined) {
          form.value[key] = (key === 'card_font_size' || key === 'card_icon_size' || key === 'card_columns' || key === 'card_width' || key === 'card_gap' || key === 'card_height' || key === 'icon_hue' || key === 'icon_saturate' || key === 'icon_brightness' || key === 'icon_contrast')
            ? (isNaN(parseInt(data.data[key], 10)) ? form.value[key] : parseInt(data.data[key], 10))
            : data.data[key];
        }
      });
      form.value.card_columns = Math.min(8, Math.max(3, parseInt(form.value.card_columns, 10) || 5));
      form.value.card_width = Math.min(115, Math.max(70, parseInt(form.value.card_width, 10) || 100));
      form.value.card_gap = Math.min(40, Math.max(8, parseInt(form.value.card_gap, 10) || 22));
      form.value.card_height = Math.min(80, Math.max(36, parseInt(form.value.card_height, 10) || 52));
      form.value.icon_hue = Math.min(180, Math.max(-180, parseInt(form.value.icon_hue, 10) || 0));
      form.value.icon_saturate = Math.min(200, Math.max(0, isNaN(parseInt(form.value.icon_saturate, 10)) ? 100 : parseInt(form.value.icon_saturate, 10)));
      form.value.icon_brightness = Math.min(150, Math.max(50, parseInt(form.value.icon_brightness, 10) || 100));
      form.value.icon_contrast = Math.min(150, Math.max(50, parseInt(form.value.icon_contrast, 10) || 100));
      if (!['none', 'yellow', 'orange', 'blue', 'purple', 'black', 'white', 'cyan', 'red', 'green', 'pink'].includes(form.value.icon_tint)) form.value.icon_tint = 'none';
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
};

/**
 * 保存设置到后端
 */
const saveSettings = async () => {
  saving.value = true;
  saveMsg.value = '';
  try {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(form.value)
    });
    const data = await res.json().catch(() => ({}));
    if (data.code === 200) {
      saveMsg.value = '保存成功';
      saveMsgType.value = 'success';
      // NOTE: 同步更新 localStorage 缓存，避免主页刷新时闪烁旧设置
      localStorage.setItem('siteSettings', JSON.stringify(form.value));
      // NOTE: 通知父组件切换主题
      emit('theme-change', form.value.admin_theme);
    } else {
      saveMsg.value = data.message || '保存失败';
      saveMsgType.value = 'error';
    }
  } catch (error) {
    saveMsg.value = '保存失败';
    saveMsgType.value = 'error';
  } finally {
    saving.value = false;
    setTimeout(() => { saveMsg.value = ''; }, 3000);
  }
};

/**
 * 处理背景图片上传
 * @param {Event} e - 文件选择事件
 * @param {'desktop'|'mobile'} target - 上传目标
 */
const handleUpload = async (e, target) => {
  const file = e.target.files[0];
  if (!file) return;

  const loading = target === 'desktop' ? uploadingDesktop : (target === 'mobile' ? uploadingMobile : uploadingFavicon);
  loading.value = true;

  // 原图直传，不压缩；后端分片存 D1，大图也不会超单行上限
  const formData = new FormData();
  formData.append('bg', file);

  try {
    const res = await fetch('/api/settings/upload-bg', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
      body: formData
    });
    const data = await res.json().catch(() => ({}));
    if (data.code === 200) {
      if (target === 'desktop') {
        form.value.bg_desktop_value = data.data.url;
      } else if (target === 'mobile') {
        form.value.bg_mobile_value = data.data.url;
      } else {
        form.value.favicon_url = data.data.url;
      }
    } else {
      alert(data.message || ('上传失败（' + res.status + '）'));
    }
  } catch (error) {
    alert('上传失败：' + (error && error.message ? error.message : error));
  } finally {
    loading.value = false;
    e.target.value = '';
  }
};

// NOTE: 主题模式切换时立即通知父组件，实现实时预览
watch(() => form.value.admin_theme, (newTheme) => {
  emit('theme-change', newTheme);
});

onMounted(loadSettings);
</script>

<style scoped>
.theme-manage {
  width: 100%;
  max-width: 800px;
  padding: 20px;
}
.tm-card {
  background: var(--admin-card-bg, #fff);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  border: 1px solid var(--admin-border, #eaeaea);
  overflow: hidden;
}
.tm-card-header {
  padding: 16px 24px;
  border-bottom: 1px solid var(--admin-border, #eaeaea);
  background: var(--admin-card-header-bg, #fafbfc);
}
.tm-card-title {
  margin: 0;
  font-size: 1.25rem;
  color: var(--admin-text, #222);
  font-weight: 600;
}
.tm-card-body {
  padding: 24px;
}
.tm-section {
  margin-bottom: 28px;
  padding-bottom: 28px;
  border-bottom: 1px solid var(--admin-border, #eaeaea);
}
.tm-section:last-of-type {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}
.tm-label {
  display: block;
  font-size: 15px;
  font-weight: 600;
  color: var(--admin-text, #222);
  margin-bottom: 10px;
}
.tm-hint {
  font-size: 13px;
  color: var(--admin-text-secondary, #888);
  margin: 6px 0 0 0;
}
.tm-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--admin-input-border, #d0d7e2);
  border-radius: 6px;
  font-size: 14px;
  background: var(--admin-input-bg, #fff);
  color: var(--admin-text, #222);
  transition: border-color 0.2s;
  box-sizing: border-box;
}
.tm-input:focus {
  outline: none;
  border-color: #2566d8;
}
.tm-input-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.tm-favicon-preview {
  width: 32px;
  height: 32px;
  object-fit: contain;
  border-radius: 4px;
  border: 1px solid var(--admin-border, #eaeaea);
  flex-shrink: 0;
}
.tm-theme-switch {
  display: flex;
  gap: 12px;
}
.tm-switch-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: 2px solid var(--admin-border, #e3e6ef);
  background: var(--admin-card-bg, #fff);
  color: var(--admin-text-secondary, #888);
  transition: all 0.2s;
}
.tm-switch-btn.active {
  border-color: #2566d8;
  color: #2566d8;
  background: var(--admin-active-bg, #eff5ff);
}
.tm-tabs {
  display: flex;
  gap: 0;
  margin-bottom: 12px;
}
.tm-tab {
  padding: 8px 16px;
  border: 1px solid var(--admin-border, #d0d7e2);
  background: var(--admin-card-bg, #fff);
  color: var(--admin-text-secondary, #888);
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}
.tm-tab:first-child {
  border-radius: 6px 0 0 6px;
}
.tm-tab:last-child {
  border-radius: 0 6px 6px 0;
  border-left: none;
}
.tm-tab.active {
  background: #2566d8;
  color: #fff;
  border-color: #2566d8;
}
.tm-upload-area {
  display: flex;
  align-items: center;
  gap: 12px;
}
.tm-file-input {
  display: none;
}
.tm-upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  border: 1px solid var(--admin-border, #d0d7e2);
  background: var(--admin-card-bg, #fff);
  color: var(--admin-text, #222);
  transition: all 0.2s;
}
.tm-upload-btn:hover {
  background: var(--admin-active-bg, #f5f6fa);
}
.tm-uploading {
  font-size: 13px;
  color: #2566d8;
}
.tm-preview {
  margin-top: 12px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--admin-border, #eaeaea);
}
.tm-preview-img {
  width: 100%;
  max-height: 200px;
  object-fit: cover;
  display: block;
}
.tm-preview-mobile {
  max-width: 200px;
  max-height: 350px;
  object-fit: cover;
}
.tm-range { width: 100%; accent-color: #2566d8; height: 28px; cursor: pointer; }
.tm-size-preview { margin-top: 14px; display: flex; }
.tm-preview-card {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  min-width: 110px; padding: 14px 10px; border-radius: 15px;
  background: rgba(37,102,216,0.12); color: var(--admin-text, #222); font-weight: 500;
}
.tm-preview-card img { object-fit: contain; border-radius: 22%; }
.tm-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
}
.tm-save-btn {
  padding: 10px 28px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  background: #2566d8;
  color: #fff;
  transition: background 0.2s;
}
.tm-save-btn:hover:not(:disabled) {
  background: #174ea6;
}
.tm-save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.tm-save-msg {
  font-size: 14px;
}
.tm-save-msg.success {
  color: #0d8a57;
}
.tm-save-msg.error {
  color: #d1302b;
}

.tm-icon-styles {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.tm-icon-style-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 12px 14px 9px;
  border-radius: 12px;
  font-size: 13px;
  cursor: pointer;
  border: 2px solid var(--admin-border, #e3e6ef);
  background: linear-gradient(160deg, #16305e, #0a1c3d);
  color: #dbeafe;
  transition: all .2s;
}
.tm-icon-style-btn.active {
  border-color: #38bdf8;
  box-shadow: 0 0 0 2px rgba(56,189,248,.35), 0 0 16px rgba(56,189,248,.45);
  color: #fff;
}
.tm-icon-style-demo {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: 28%;
  background: linear-gradient(145deg, rgba(255,255,255,.42), rgba(56,189,248,.16));
  border: 1px solid rgba(186,230,253,.65);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.75), 0 8px 18px rgba(2,20,55,.4), 0 0 16px rgba(56,189,248,.4);
  transform: perspective(420px) rotateX(10deg) rotateY(-7deg);
}
.tm-icon-style-demo img { width: 34px; height: 34px; object-fit: contain; }
.tm-icon-style-demo.demo-glass { border-radius: 32%; background: linear-gradient(145deg, rgba(255,255,255,.55), rgba(255,255,255,.12)); transform: none; }
.tm-icon-style-demo.demo-circle { border-radius: 50%; background: radial-gradient(circle at 32% 26%, rgba(255,255,255,.65), rgba(56,189,248,.2) 52%, rgba(15,35,75,.42)); transform: none; }
.tm-icon-style-demo.demo-circle img { border-radius: 50%; }
.tm-icon-style-demo.demo-square { border-radius: 14%; background: linear-gradient(160deg, rgba(30,58,110,.85), rgba(10,25,55,.85)); transform: none; }
.tm-icon-style-demo.demo-neon { background: rgba(5,10,30,.85); border-color: rgba(34,211,238,.9); box-shadow: 0 0 14px rgba(34,211,238,.8), 0 0 28px rgba(217,70,239,.4), inset 0 0 16px rgba(34,211,238,.3); transform: none; }
.tm-icon-style-demo.demo-plain { background: transparent; border-color: transparent; box-shadow: none; transform: none; }

/* 非科技感图标预览：柔和 / 奶油 / 极简 / 木纹 / 纸感 / 陶土 */
.tm-icon-style-demo.demo-soft, .tm-icon-style-demo.demo-cream, .tm-icon-style-demo.demo-minimal,
.tm-icon-style-demo.demo-wood, .tm-icon-style-demo.demo-paper, .tm-icon-style-demo.demo-clay { transform: none; }
.tm-icon-style-demo.demo-soft { border-radius: 34%; border-color: rgba(255,255,255,.75); background: linear-gradient(145deg, #fdf2f8, #dbeafe 58%, #dcfce7); box-shadow: inset 0 1px 0 #fff, 0 8px 18px rgba(100,116,139,.28); }
.tm-icon-style-demo.demo-cream { border-radius: 30%; border-color: #f3e2c7; background: linear-gradient(150deg, #fffaf0, #fdeeda 55%, #f7dfba); box-shadow: inset 0 1px 0 #fff, inset 0 -6px 12px rgba(217,164,65,.18), 0 8px 16px rgba(146,104,52,.28); }
.tm-icon-style-demo.demo-minimal { border-radius: 24%; border-color: rgba(226,232,240,.9); background: #f8fafc; box-shadow: 0 4px 12px rgba(15,23,42,.18); }
.tm-icon-style-demo.demo-wood { border-radius: 26%; border-color: rgba(120,72,40,.65); background: repeating-linear-gradient(93deg, #b07a4a 0 5px, #9c6639 5px 7px, #c08a55 7px 13px, #a06a3c 13px 15px); box-shadow: inset 0 1px 0 rgba(255,235,205,.55), inset 0 -8px 14px rgba(80,45,20,.35), 0 8px 16px rgba(80,45,20,.35); }
.tm-icon-style-demo.demo-paper { border-radius: 18%; border-color: #e7e0cf; background: linear-gradient(160deg, #fffdf6, #f5efdd); box-shadow: inset 0 0 0 1px rgba(180,160,110,.18), 0 5px 12px rgba(100,85,50,.25); }
.tm-icon-style-demo.demo-clay { border-radius: 36%; border-color: rgba(255,220,200,.7); background: linear-gradient(150deg, #e8a07d, #cf7350 58%, #b85c3e); box-shadow: inset 0 2px 3px rgba(255,235,220,.65), inset 0 -8px 14px rgba(120,50,25,.32), 0 8px 16px rgba(120,55,30,.35); }
.tm-icon-style-demo.demo-transparent { background: transparent; border: none; border-radius: 0; box-shadow: none; transform: none; }
.tm-preview-base { margin: 0 auto; }
.tm-preview-base img { max-width: none; }

/* 图标风格分组：风格按钮 + 调色色块收在同一框里 */
.tm-icon-style-group {
  border: 1px solid var(--admin-border, #e3e6ef);
  border-radius: 14px;
  padding: 14px;
  background: var(--admin-card-bg, rgba(255,255,255,.04));
}
.tm-sub-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--admin-text-secondary, #888);
  margin: 16px 0 10px;
}
.tm-tint-swatches { display: flex; flex-wrap: wrap; gap: 10px; }
.tm-tint-btn {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 10px 12px 8px; border-radius: 12px; font-size: 13px; cursor: pointer;
  border: 2px solid var(--admin-border, #e3e6ef);
  background: linear-gradient(160deg, #16305e, #0a1c3d); color: #dbeafe; transition: all .2s;
}
.tm-tint-btn:hover, .tm-tint-btn.previewing { border-color: rgba(56,189,248,.7); transform: translateY(-2px); }
.tm-tint-btn.active { border-color: #38bdf8; box-shadow: 0 0 0 2px rgba(56,189,248,.35), 0 0 16px rgba(56,189,248,.45); color: #fff; }
.tm-tint-dot { width: 26px; height: 26px; border-radius: 50%; border: 2px solid rgba(255,255,255,.75); box-shadow: 0 3px 8px rgba(2,20,55,.45), inset 0 1px 2px rgba(255,255,255,.6); }
.tm-tint-sample { width: 30px; height: 30px; object-fit: contain; }
.tm-theme-colors { display: flex; flex-wrap: wrap; gap: 10px; }
.tm-theme-color-btn {
  display: flex; flex-direction: column; align-items: center; gap: 7px;
  padding: 12px 16px 9px; border-radius: 12px; font-size: 13px; cursor: pointer;
  border: 2px solid var(--admin-border, #e3e6ef);
  background: var(--admin-card-bg, #fff); color: var(--admin-text, #222); transition: all .2s;
}
.tm-theme-color-btn.active { border-color: #38bdf8; box-shadow: 0 0 0 2px rgba(56,189,248,.35), 0 0 14px rgba(56,189,248,.4); }
.tm-theme-swatch { width: 56px; height: 36px; border-radius: 10px; border: 1px solid rgba(255,255,255,.5); box-shadow: inset 0 1px 0 rgba(255,255,255,.6), 0 6px 14px rgba(2,20,55,.3); }
.swatch-default { background: linear-gradient(135deg, #38bdf8, #2566d8); }
.swatch-night { background: linear-gradient(135deg, #0f172a, #4c1d95); }
.swatch-green { background: linear-gradient(135deg, #065f46, #22c55e); }
.swatch-navy { background: linear-gradient(135deg, #082f5f, #0ea5e9); }
.swatch-ocean { background: linear-gradient(135deg, #083344, #14b8a6); }
.swatch-sunset { background: linear-gradient(135deg, #581c87, #ec4899 60%, #f59e0b); }
.swatch-forest { background: linear-gradient(135deg, #052e16, #22c55e); }
.swatch-amber { background: linear-gradient(135deg, #451a03, #f59e0b); }
.swatch-crimson { background: linear-gradient(135deg, #4c0519, #f43f5e); }
.swatch-graphite { background: linear-gradient(135deg, #111827, #64748b); }
.tm-icon-style-demo.demo-wide-glass, .tm-icon-style-demo.demo-wide-crystal,
.tm-icon-style-demo.demo-wide-aurora, .tm-icon-style-demo.demo-wide-pill {
  width: 72px; height: 44px; border-radius: 16px; transform: none;
}
.tm-icon-style-demo.demo-wide-glass { background: linear-gradient(115deg, rgba(255,255,255,.55), rgba(125,211,252,.25)); }
.tm-icon-style-demo.demo-wide-crystal { background: linear-gradient(120deg, rgba(224,242,254,.85), rgba(186,230,253,.35)); }
.tm-icon-style-demo.demo-wide-aurora { background: linear-gradient(115deg, rgba(52,211,153,.55), rgba(56,189,248,.5), rgba(167,139,250,.55)); }
.tm-icon-style-demo.demo-wide-pill { border-radius: 999px; background: linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.14)); }
.tm-columns-btn { padding: 12px 12px 9px; }
.tm-columns-demo {
  display: grid; gap: 3px; width: 64px; padding: 7px; border-radius: 10px;
  background: linear-gradient(120deg, rgba(255,255,255,.22), rgba(56,189,248,.16));
  border: 1px solid rgba(186,230,253,.55);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.65), 0 8px 18px rgba(2,20,55,.32);
}
.tm-columns-demo i {
  display: block; height: 9px; border-radius: 3px;
  background: linear-gradient(120deg, rgba(255,255,255,.75), rgba(125,211,252,.65));
}
.tm-wallpapers { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; margin: 12px 0; }
.tm-wallpaper { padding: 0; border: 2px solid var(--admin-border, #e3e6ef); border-radius: 10px; overflow: hidden; cursor: pointer; background: var(--admin-card-bg, #fff); color: var(--admin-text, #222); font-size: 13px; }
.tm-wallpaper img { width: 100%; height: 80px; object-fit: cover; display: block; }
.tm-wallpaper span { display: block; padding: 6px 4px; }
.tm-wallpaper.active { border-color: #38bdf8; box-shadow: 0 0 0 2px rgba(56,189,248,.35); }
.tm-restore-btn { padding: 8px 18px; border-radius: 6px; font-size: 14px; cursor: pointer; border: 1px solid var(--admin-border, #d0d7e2); background: var(--admin-card-bg, #fff); color: var(--admin-text, #222); }
.tm-restore-btn:hover { background: var(--admin-active-bg, #f5f6fa); }
</style>

<style scoped>
.tm-layout-demo {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 14px 9px 10px; border-radius: 12px;
  background: linear-gradient(120deg, rgba(255,255,255,.28), rgba(56,189,248,.18));
  border: 1px solid rgba(186,230,253,.6);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.7), 0 8px 18px rgba(2,20,55,.35);
  color: #fff; font-style: normal;
}
.tm-layout-demo img { width: 26px; height: 26px; object-fit: contain; }
.tm-layout-demo i { font-style: normal; font-size: 13px; white-space: nowrap; }
.tm-layout-demo.demo-layout-grid { flex-direction: column; gap: 5px; padding: 10px 16px 8px; }
.tm-preview-card.tm-preview-wide {
  flex-direction: row; justify-content: flex-start; gap: 10px;
  min-width: 180px; padding: 7px 14px; border-radius: 12px; text-align: left; box-sizing: border-box;
  background: linear-gradient(120deg, rgba(37,102,216,.28), rgba(56,189,248,.14));
  border: 1px solid rgba(125,211,252,.5);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 10px 22px rgba(2,20,55,.25);
}
</style>
