<template>
  <div class="container card-grid" :class="[animationClass, `icon-style-${iconStyle}`, `layout-${layout}`, `cols-${normalizedColumns}`]" :style="sizeStyle">
    <div v-for="(card, index) in cards" :key="card.id" 
         class="link-item" 
         :style="getCardStyle(index)">
      <a :href="card.url" target="_blank" :title="getTooltip(card)">
        <span class="icon-base" :style="{ '--float-delay': `${(index % 6) * 0.22}s` }">
          <img class="link-icon" :src="getLogo(card)" data-logo-index="0" alt="" @error="onImgError($event, card)" @load="onImgLoad($event, card)" loading="lazy" decoding="async" referrerpolicy="no-referrer">
        </span>
        <span class="link-text">{{ truncate(card.title) }}</span>
      </a>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, computed } from 'vue';

const props = defineProps({
  cards: Array,
  // 后台「主题管理」可调：卡片字体大小 / 图标大小（px）
  fontSize: { type: Number, default: 16 },
  iconSize: { type: Number, default: 32 },
  // 后台可选图标风格：tech 科技 / glass 玻璃 / circle 圆形 / square 方形 / neon 霓虹 / plain 简洁
  iconStyle: { type: String, default: 'tech' },
  // 后台可选卡片布局：wide 横向长条（左图标右文字，默认）/ grid 方形网格
  layout: { type: String, default: 'wide' },
  // 后台可选桌面列数（3-8，默认 5）；平板/手机自动减少
  columns: { type: Number, default: 5 },
  // 后台可调横向卡片长度（整体宽度百分比 70-115，默认 100）；高度已压细
  cardWidth: { type: Number, default: 100 },
  // 后台可调卡片间距（px 8-40，默认 22，比原来 10/14 更疏朗）
  cardGap: { type: Number, default: 22 },
  // 后台可调横向卡片细宽/高度（px 36-80，默认 52 与原来一致）
  cardHeight: { type: Number, default: 52 },
  // 后台可调图标颜色：色相(-180~180) / 饱和(0~200%) / 光亮(50~150%) / 对比(50~150%)
  iconHue: { type: Number, default: 0 },
  iconSaturate: { type: Number, default: 100 },
  iconBrightness: { type: Number, default: 100 },
  iconContrast: { type: Number, default: 100 },
  // 后台可选图标单色染色：none 原色 / yellow 黄 / orange 橙 / blue 蓝 / purple 紫 / black 黑 / white 白 / cyan 青 / red 红 / green 绿 / pink 粉
  iconTint: { type: String, default: 'none' }
});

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

const normalizedColumns = computed(() => Math.min(8, Math.max(3, parseInt(props.columns, 10) || 5)));

const sizeStyle = computed(() => ({
  '--card-font-size': `${Math.min(24, Math.max(12, props.fontSize || 16))}px`,
  '--card-icon-size': `${Math.min(72, Math.max(20, props.iconSize || 32))}px`,
  '--card-width': Math.min(115, Math.max(70, parseInt(props.cardWidth, 10) || 100)),
  '--card-gap': `${Math.min(40, Math.max(8, parseInt(props.cardGap, 10) || 22))}px`,
  '--card-height': `${Math.min(80, Math.max(36, parseInt(props.cardHeight, 10) || 52))}px`,
  '--icon-filter': `${TINT_FILTERS[props.iconTint] ? TINT_FILTERS[props.iconTint] + ' ' : ''}hue-rotate(${Math.min(180, Math.max(-180, parseInt(props.iconHue, 10) || 0))}deg) saturate(${Math.min(200, Math.max(0, isNaN(parseInt(props.iconSaturate, 10)) ? 100 : parseInt(props.iconSaturate, 10)))}%) brightness(${Math.min(150, Math.max(50, parseInt(props.iconBrightness, 10) || 100))}%) contrast(${Math.min(150, Math.max(50, parseInt(props.iconContrast, 10) || 100))}%) drop-shadow(0 5px 8px rgba(2, 20, 55, .42))`
}));

// 动画状态
const animationClass = ref('');
const animationType = ref('slideUp'); // 'slideUp' 或 'radial'

// 监听 cards 变化，触发动画
watch(() => props.cards, (newCards, oldCards) => {
  // 如果是新的卡片数据或者从有数据变成其他数据
  if (newCards && newCards.length > 0) {
    // 如果是首次加载或者数据发生了变化
    const isDataChanged = !oldCards || oldCards.length === 0 || JSON.stringify(newCards) !== JSON.stringify(oldCards);
    if (isDataChanged) {
      // 延迟一下确保DOM更新完成
      nextTick(() => {
        triggerAnimation();
      });
    }
  }
}, { deep: true, immediate: false });

// 触发动画
function triggerAnimation() {
  // 随机选择动画类型，替换bounceIn为convergeIn
  const animations = ['slideUp', 'radial', 'fadeIn', 'slideLeft', 'slideRight', 'convergeIn', 'flipIn'];
  const randomIndex = Math.floor(Math.random() * animations.length);
  animationType.value = animations[randomIndex];
  animationClass.value = `animate-${animationType.value}`;
  
  // 动画结束后清除类名
  setTimeout(() => {
    animationClass.value = '';
  }, 1200);
}

// 获取卡片样式（用于延迟动画）
function getCardStyle(index) {
  if (!animationClass.value) return {};
  
  // 在移动设备上不使用延迟动画
  const isMobile = window.innerWidth <= 480;
  if (isMobile) {
    return {
      animationDelay: '0s'
    };
  }
  
  if (animationType.value === 'slideUp') {
    // 从下往上：按索引顺序延迟
    return {
      animationDelay: `${index * 0.05}s`
    };
  } else if (animationType.value === 'radial') {
    // 从中心扩散：根据距离中心的位置计算延迟
    const cols = currentCols();
    const row = Math.floor(index / cols);
    const col = index % cols;
    const centerCol = Math.floor(cols / 2);
    const distance = Math.abs(col - centerCol) + row;
    return {
      animationDelay: `${distance * 0.08}s`
    };
  } else if (animationType.value === 'fadeIn') {
    // 淡入动画：随机延迟
    return {
      animationDelay: `${Math.random() * 0.5}s`
    };
  } else if (animationType.value === 'slideLeft') {
    // 从左往右：按行延迟
    const cols = currentCols();
    const row = Math.floor(index / cols);
    return {
      animationDelay: `${row * 0.1}s`
    };
  } else if (animationType.value === 'slideRight') {
    // 从右往左：按行延迟（反向）
    const cols = currentCols();
    const row = Math.floor(index / cols);
    const col = index % cols;
    return {
      animationDelay: `${(row + (cols - col - 1) * 0.02) * 0.08}s`
    };
  } else if (animationType.value === 'convergeIn') {
    // 从两边往中间靠拢：根据列的位置计算延迟
    const cols = currentCols();
    const col = index % cols;
    const centerCol = Math.floor(cols / 2);
    const distanceFromCenter = Math.abs(col - centerCol);
    // 边缘的元素先出现，中间的最后出现
    return {
      animationDelay: `${(cols - distanceFromCenter - 1) * 0.08}s`
    };
  } else if (animationType.value === 'flipIn') {
    // 翻转入场：按对角线延迟
    const cols = currentCols();
    const row = Math.floor(index / cols);
    const col = index % cols;
    return {
      animationDelay: `${(row + col) * 0.06}s`
    };
  }
  
  return {};
}

function currentCols() {
  const w = window.innerWidth;
  if (w <= 640) return props.layout === 'wide' ? 2 : 3;
  if (w <= 800) return Math.min(normalizedColumns.value, 4);
  if (w <= 950) return Math.min(normalizedColumns.value, 5);
  if (w <= 1100) return Math.min(normalizedColumns.value, 6);
  return normalizedColumns.value;
}

// 高清图标：优先取大尺寸源，失败时按候选链逐级降级，最后用默认图
function upgradeLogoUrl(url) {
  if (!url) return url;
  // icons8 的尺寸段 /96/ /100/ /128/ 等升到 240
  url = url.replace(/(img\.icons8\.com\/[^/]+\/)\d+(\/)/, '$1240$2');
  // 32x32 小图尝试 180x180（不存在时自动降级回原图）
  url = url.replace(/32x32/g, '180x180');
  return url;
}

function logoCandidates(card) {
  const list = [];
  const push = (u) => { if (u && !list.includes(u)) list.push(u); };
  // 1) 官方 logo（后台填的 logo_url + 站点自己的图标）
  if (card.logo_url) {
    push(upgradeLogoUrl(card.logo_url));
    push(card.logo_url);
  }
  try {
    const url = new URL(card.url);
    // apple-touch-icon 通常 180x180，最清晰
    push(url.origin + '/apple-touch-icon.png');
    // Google favicon 服务可指定 128px 高清
    push(`https://www.google.com/s2/favicons?domain=${url.hostname}&sz=128`);
    push(url.origin + '/favicon.ico');
  } catch {}
  // 2) 官方识别/加载不了 -> 后台上传的备用 logo（存 D1 / KV，无 R2 也能用）
  if (card.custom_logo_url) {
    push(card.custom_logo_url);
  } else if (card.custom_logo_path) {
    push(/^(https?:|data:|blob:)/.test(card.custom_logo_path)
      ? card.custom_logo_path
      : '/uploads/' + String(card.custom_logo_path).replace(/^\/+/, ''));
  }
  // 3) D1 / KV 里按域名存的 logo（服务端缓存的官方 logo）
  push(card.fallback_logo || (card.id ? `/api/logo-fallback/${card.id}` : ''));
  // 4) 默认图
  push('/default-favicon.png');
  return list;
}

function getLogo(card) {
  return logoCandidates(card)[0];
}

function nextLogo(e, card) {
  const list = logoCandidates(card);
  const idx = Number(e.target.dataset.logoIndex || 0) + 1;
  if (idx < list.length) {
    e.target.dataset.logoIndex = String(idx);
    e.target.src = list[idx];
  } else if (!e.target.src.endsWith('/default-favicon.png')) {
    e.target.src = '/default-favicon.png';
  }
}

function onImgError(e, card) {
  nextLogo(e, card);
}

// 官方图能打开但只有 1px（占位/防盗链小图）也算识别不了，继续往后找备用 logo
function onImgLoad(e, card) {
  if (e.target.naturalWidth <= 1 || e.target.naturalHeight <= 1) nextLogo(e, card);
}

function getTooltip(card) {
  let tip = '';
  if (card.desc) tip += card.desc + '\n';
  tip += card.url;
  return tip;
}

function truncate(str) {
  if (!str) return '';
  return str.length > 20 ? str.slice(0, 20) + '...' : str;
}
</script>

<style scoped>
.container {
  max-width: 55rem;
  margin: 0 auto;
  width: 100%;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--card-gap, 22px);
  opacity: 1;
  transition: opacity 0.2s ease;
}
/* 桌面列数（后台可选 3-8 列，默认 5 列） */
.container.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.container.cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.container.cols-5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.container.cols-6 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.container.cols-7 { grid-template-columns: repeat(7, minmax(0, 1fr)); }
.container.cols-8 { grid-template-columns: repeat(8, minmax(0, 1fr)); }
/* 分级收窄：所选列数在常见桌面宽度（缩放/未最大化约 1024px）也要生效，
   只在窗口实在太窄时才逐级减少，避免设了 5 列却被断点压成 4 列 */
@media (max-width: 1100px) {
  .container.cols-7, .container.cols-8 {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}
@media (max-width: 950px) {
  .container.cols-6, .container.cols-7, .container.cols-8 {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
@media (max-width: 800px) {
  .container.cols-5, .container.cols-6, .container.cols-7, .container.cols-8 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .container:not(.layout-wide).cols-4, .container:not(.layout-wide).cols-5,
  .container:not(.layout-wide).cols-6, .container:not(.layout-wide).cols-7,
  .container:not(.layout-wide).cols-8 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 480px) {
  .container:not(.layout-wide).cols-3, .container:not(.layout-wide).cols-4,
  .container:not(.layout-wide).cols-5, .container:not(.layout-wide).cols-6,
  .container:not(.layout-wide).cols-7, .container:not(.layout-wide).cols-8 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.link-item {
  background-color: var(--theme-card-bg, rgba(255, 255, 255, 0.15));
  border: 1px solid var(--theme-card-border, transparent);
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  border-radius: 15px;
  padding: 0;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  text-align: center;
  min-height: calc(var(--card-icon-size, 32px) + var(--card-font-size, 16px) * 2.6 + 34px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.link-item:hover {
  background-color: var(--theme-card-hover, rgba(255, 255, 255, 0.3));
  box-shadow: 0 6px 22px rgba(0,0,0,.18), 0 0 18px var(--theme-glow, transparent);
  transform: translateY(-2px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.15);
}
.link-item a {
  /* margin-top: 8px; */
  text-decoration: none;
  color: #ffffff;
  font-weight: 500;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: 10px 4px;
  box-sizing: border-box;
}
/* 科技感图标：发光圆角玻璃底座 + 透视倾斜 + 悬浮 */
.icon-base {
  --base-size: calc(var(--card-icon-size, 32px) + 18px);
  position: relative;
  width: var(--base-size);
  height: var(--base-size);
  margin: 6px auto 8px;
  display: grid;
  place-items: center;
  border-radius: 28%;
  background:
    linear-gradient(145deg, rgba(255,255,255,.42), rgba(255,255,255,.10) 45%, rgba(56,189,248,.16)),
    rgba(15, 35, 75, .28);
  border: 1px solid rgba(186, 230, 253, .65);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.75),
    inset 0 -10px 18px rgba(14,116,233,.18),
    0 10px 22px rgba(2, 20, 55, .38),
    0 0 18px rgba(56, 189, 248, .38);
  backdrop-filter: blur(10px) saturate(150%);
  -webkit-backdrop-filter: blur(10px) saturate(150%);
  transform: perspective(520px) rotateX(10deg) rotateY(-7deg);
  transform-style: preserve-3d;
  animation: iconFloat 3.6s ease-in-out var(--float-delay, 0s) infinite;
  transition: transform .28s ease, box-shadow .28s ease;
}
.icon-base::before {
  content: "";
  position: absolute;
  inset: 5% 8% auto 8%;
  height: 42%;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,0));
  transform: translateZ(18px);
  pointer-events: none;
}
.icon-base::after {
  content: "";
  position: absolute;
  left: 14%;
  right: 14%;
  bottom: -9px;
  height: 10px;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(56,189,248,.55), rgba(56,189,248,0) 70%);
  filter: blur(3px);
  transform: rotateX(68deg);
  pointer-events: none;
}
.link-item:hover .icon-base {
  animation-play-state: paused;
  transform: perspective(520px) rotateX(4deg) rotateY(-3deg) translateY(-6px) scale(1.06);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.85),
    inset 0 -10px 18px rgba(14,116,233,.20),
    0 16px 30px rgba(2, 20, 55, .42),
    0 0 28px rgba(56, 189, 248, .62);
}
@keyframes iconFloat {
  0%, 100% { transform: perspective(520px) rotateX(10deg) rotateY(-7deg) translateY(0); }
  50% { transform: perspective(520px) rotateX(8deg) rotateY(-5deg) translateY(-5px); }
}
@media (prefers-reduced-motion: reduce) {
  .icon-base { animation: none; }
}
.link-icon {
  width: var(--card-icon-size, 32px);
  height: var(--card-icon-size, 32px);
  object-fit: contain;
  border-radius: 22%;
  image-rendering: auto;
  transform: translateZ(24px);
  filter: drop-shadow(0 5px 8px rgba(2, 20, 55, .42));
}

/* 图标风格（后台主题管理可选，默认科技） */
.icon-style-glass .icon-base {
  border-radius: 32%;
  background: linear-gradient(145deg, rgba(255,255,255,.48), rgba(255,255,255,.12));
  border-color: rgba(255,255,255,.75);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.85), 0 12px 26px rgba(2,20,55,.28), 0 0 14px rgba(255,255,255,.28);
  animation-name: iconFloatSoft;
}
.icon-style-circle .icon-base {
  border-radius: 50%;
  background: radial-gradient(circle at 32% 26%, rgba(255,255,255,.65), rgba(56,189,248,.20) 52%, rgba(15,35,75,.42));
  animation-name: iconFloatSoft;
}
.icon-style-circle .link-icon { border-radius: 50%; }
.icon-style-square .icon-base {
  border-radius: 14%;
  background: linear-gradient(160deg, rgba(30,58,110,.72), rgba(10,25,55,.72));
  border-color: rgba(125,211,252,.45);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 10px 20px rgba(2,20,55,.38);
  animation-name: iconFloatSoft;
}
.icon-style-neon .icon-base {
  border-radius: 26%;
  background: rgba(5, 10, 30, .72);
  border: 1px solid rgba(34,211,238,.9);
  box-shadow: 0 0 14px rgba(34,211,238,.75), 0 0 30px rgba(217,70,239,.38), inset 0 0 16px rgba(34,211,238,.28);
  animation-name: iconFloatSoft;
}
.icon-style-plain .icon-base {
  background: transparent;
  border-color: transparent;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  animation: none;
  transform: none;
}
.icon-style-plain .icon-base::before,
.icon-style-plain .icon-base::after { display: none; }
.icon-style-plain .link-icon { filter: drop-shadow(0 4px 8px rgba(2,20,55,.35)); }
@keyframes iconFloatSoft {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}
.link-item:hover .icon-base { animation-play-state: paused; }
.icon-style-glass .link-item:hover .icon-base,
.icon-style-circle .link-item:hover .icon-base,
.icon-style-square .link-item:hover .icon-base,
.icon-style-neon .link-item:hover .icon-base,
.icon-style-plain .link-item:hover .icon-base {
  transform: translateY(-6px) scale(1.06);
}

/* 横向玻璃感图标（后台可选）：宽扁玻璃底座 + 高光 + 悬浮 */
.icon-style-wide-glass .icon-base,
.icon-style-wide-crystal .icon-base,
.icon-style-wide-aurora .icon-base,
.icon-style-wide-pill .icon-base {
  width: calc(var(--card-icon-size, 32px) + 38px);
  height: calc(var(--card-icon-size, 32px) + 12px);
  border-radius: 18px;
  animation-name: iconFloatSoft;
}
.icon-style-wide-glass .icon-base {
  background: linear-gradient(115deg, rgba(255,255,255,.55), rgba(255,255,255,.14) 55%, rgba(125,211,252,.25));
  border-color: rgba(255,255,255,.8);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.9), inset 0 -8px 16px rgba(125,211,252,.22), 0 12px 26px rgba(2,20,55,.3), 0 0 16px var(--theme-glow, rgba(56,189,248,.35));
}
.icon-style-wide-crystal .icon-base {
  background: linear-gradient(120deg, rgba(224,242,254,.75), rgba(186,230,253,.25) 45%, rgba(224,231,255,.55));
  border-color: rgba(224,242,254,.95);
  box-shadow: inset 0 1px 0 #fff, inset 0 -10px 18px rgba(56,189,248,.3), 0 14px 28px rgba(2,20,55,.32), 0 0 20px rgba(186,230,253,.55);
}
.icon-style-wide-aurora .icon-base {
  background: linear-gradient(115deg, rgba(52,211,153,.45), rgba(56,189,248,.4) 52%, rgba(167,139,250,.45));
  border-color: rgba(255,255,255,.65);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.8), 0 12px 26px rgba(2,20,55,.32), 0 0 22px rgba(52,211,153,.45), 0 0 34px rgba(167,139,250,.3);
}
.icon-style-wide-pill .icon-base {
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255,255,255,.5), rgba(255,255,255,.12));
  border-color: rgba(255,255,255,.75);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.9), inset 0 -6px 12px rgba(2,20,55,.15), 0 10px 22px rgba(2,20,55,.28);
}
.icon-style-wide-glass .link-item:hover .icon-base,
.icon-style-wide-crystal .link-item:hover .icon-base,
.icon-style-wide-aurora .link-item:hover .icon-base,
.icon-style-wide-pill .link-item:hover .icon-base { transform: translateY(-6px) scale(1.05); }
.link-text {
  padding-right: 4px;
  padding-left: 4px;
  font-size: var(--card-font-size, 16px);
  text-align: center;
  word-break: break-all;
  max-width: 100%;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: normal;
  line-height: 1.25;
  min-height: 1.5em;
}


/* 横向长条卡片（参考 Sun-Panel）：左图标右文字，玻璃感 */
.container.layout-wide {
  /* 细长：整体长度后台可调（70%-115%），默认 74rem 可再拉长 */
  max-width: calc(74rem * var(--card-width, 100) / 100);
  gap: var(--card-gap, 22px);
}
@media (max-width: 800px) {
  .container.layout-wide { max-width: 100%; }
}
@media (max-width: 640px) {
  .container.layout-wide.cols-3, .container.layout-wide.cols-4, .container.layout-wide.cols-5,
  .container.layout-wide.cols-6, .container.layout-wide.cols-7, .container.layout-wide.cols-8 {
    grid-template-columns: repeat(2, minmax(0, 1fr)); gap: min(var(--card-gap, 22px), 16px);
  }
}
.layout-wide .link-item {
  min-height: 0;
  text-align: left;
  border-radius: 12px;
  background: linear-gradient(120deg, rgba(255,255,255,.16), rgba(255,255,255,.06) 55%, rgba(56,189,248,.10)), var(--theme-card-bg, rgba(10,25,55,.35));
  border: 1px solid rgba(255,255,255,.22);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 8px 20px rgba(2,20,55,.28);
  backdrop-filter: blur(14px) saturate(150%);
  -webkit-backdrop-filter: blur(14px) saturate(150%);
  overflow: hidden;
}
.layout-wide .link-item:hover {
  background: linear-gradient(120deg, rgba(255,255,255,.26), rgba(255,255,255,.10) 55%, rgba(56,189,248,.18)), var(--theme-card-hover, rgba(10,25,55,.45));
  border-color: rgba(186,230,253,.55);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 12px 26px rgba(2,20,55,.36), 0 0 18px var(--theme-glow, rgba(56,189,248,.35));
  transform: translateY(-3px);
}
.layout-wide .link-item a {
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  /* 细宽/高度后台可调（默认 52px 与原来一致），上下内边距随之增减 */
  min-height: var(--card-height, 52px);
  box-sizing: border-box;
  padding: 7px 14px;
}
.layout-wide .icon-base {
  --base-size: calc(var(--card-icon-size, 32px) + 6px);
  width: var(--base-size);
  height: var(--base-size);
  flex: 0 0 auto;
  margin: 0;
  border-radius: 12px;
  animation: none;
  transform: none;
}
.layout-wide .icon-base::after { display: none; }
.layout-wide .link-item:hover .icon-base { transform: translateY(-2px) scale(1.05); }
.layout-wide .link-text {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0;
  text-align: left;
  white-space: nowrap;
  word-break: normal;
  display: block;
  -webkit-line-clamp: unset;
  min-height: 0;
  line-height: 1.3;
  text-shadow: 0 1px 4px rgba(2,20,55,.45);
}
@media (max-width: 640px) {
  .layout-wide .link-item a { gap: 8px; padding: 6px 10px; }
  .layout-wide .icon-base { --base-size: calc(var(--card-icon-size, 32px) * .82 + 10px); }
  .layout-wide .link-icon { width: calc(var(--card-icon-size, 32px) * .82); height: calc(var(--card-icon-size, 32px) * .82); }
}


/* 非科技感图标（后台可选）：柔和 / 奶油 / 极简 / 木纹 / 纸感 / 陶土，无发光无倾斜 */
.icon-style-soft .icon-base, .icon-style-cream .icon-base, .icon-style-minimal .icon-base,
.icon-style-wood .icon-base, .icon-style-paper .icon-base, .icon-style-clay .icon-base {
  animation: none;
  transform: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
.icon-style-soft .icon-base::after, .icon-style-cream .icon-base::after, .icon-style-minimal .icon-base::after,
.icon-style-wood .icon-base::after, .icon-style-paper .icon-base::after, .icon-style-clay .icon-base::after { display: none; }
.icon-style-soft .icon-base::before, .icon-style-cream .icon-base::before, .icon-style-minimal .icon-base::before,
.icon-style-wood .icon-base::before, .icon-style-paper .icon-base::before, .icon-style-clay .icon-base::before {
  transform: none;
  background: linear-gradient(180deg, rgba(255,255,255,.45), rgba(255,255,255,0));
}
.icon-style-soft .link-icon, .icon-style-cream .link-icon, .icon-style-minimal .link-icon,
.icon-style-wood .link-icon, .icon-style-paper .link-icon, .icon-style-clay .link-icon {
  transform: none;
  filter: drop-shadow(0 2px 4px rgba(60,50,40,.25));
}
.icon-style-soft .icon-base {
  border-radius: 34%;
  background: linear-gradient(145deg, rgba(253,242,248,.95), rgba(219,234,254,.92) 58%, rgba(220,252,231,.92));
  border-color: rgba(255,255,255,.8);
  box-shadow: inset 0 1px 0 #fff, 0 8px 18px rgba(100,116,139,.30);
}
.icon-style-cream .icon-base {
  border-radius: 30%;
  background: linear-gradient(150deg, #fffaf0, #fdeeda 55%, #f7dfba);
  border-color: #f3e2c7;
  box-shadow: inset 0 1px 0 #fff, inset 0 -6px 12px rgba(217,164,65,.18), 0 8px 16px rgba(146,104,52,.30);
}
.icon-style-minimal .icon-base {
  border-radius: 24%;
  background: #f8fafc;
  border-color: rgba(226,232,240,.95);
  box-shadow: 0 4px 12px rgba(15,23,42,.20);
}
.icon-style-minimal .icon-base::before { display: none; }
.icon-style-wood .icon-base {
  border-radius: 26%;
  background: repeating-linear-gradient(93deg, #b07a4a 0 5px, #9c6639 5px 7px, #c08a55 7px 13px, #a06a3c 13px 15px);
  border-color: rgba(120,72,40,.65);
  box-shadow: inset 0 1px 0 rgba(255,235,205,.55), inset 0 -8px 14px rgba(80,45,20,.35), 0 8px 16px rgba(80,45,20,.38);
}
.icon-style-paper .icon-base {
  border-radius: 18%;
  background: linear-gradient(160deg, #fffdf6, #f5efdd);
  border-color: #e7e0cf;
  box-shadow: inset 0 0 0 1px rgba(180,160,110,.18), 0 5px 12px rgba(100,85,50,.28);
}
.icon-style-clay .icon-base {
  border-radius: 36%;
  background: linear-gradient(150deg, #e8a07d, #cf7350 58%, #b85c3e);
  border-color: rgba(255,220,200,.7);
  box-shadow: inset 0 2px 3px rgba(255,235,220,.65), inset 0 -8px 14px rgba(120,50,25,.32), 0 8px 16px rgba(120,55,30,.38);
}
.icon-style-soft .link-item:hover .icon-base, .icon-style-cream .link-item:hover .icon-base,
.icon-style-minimal .link-item:hover .icon-base, .icon-style-wood .link-item:hover .icon-base,
.icon-style-paper .link-item:hover .icon-base, .icon-style-clay .link-item:hover .icon-base {
  transform: translateY(-3px) scale(1.04);
}

/* 透明图标（后台可选）：无底座，图标直接显示 */
.icon-style-transparent .icon-base {
  --base-size: var(--card-icon-size, 32px);
  width: var(--card-icon-size, 32px);
  height: var(--card-icon-size, 32px);
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  animation: none;
  transform: none;
}
.icon-style-transparent .icon-base::before,
.icon-style-transparent .icon-base::after { display: none; }
.icon-style-transparent .link-icon {
  border-radius: 0;
  transform: none;
  filter: none;
}
.icon-style-transparent .link-item:hover .icon-base { transform: translateY(-2px) scale(1.05); }
/* 图标自定义颜色（后台色相/饱和/光亮/对比滑杆，覆盖各风格自带 filter） */
.card-grid .link-icon { filter: var(--icon-filter); }
@media (max-width: 640px) {
  .layout-wide.icon-style-transparent .icon-base {
    width: calc(var(--card-icon-size, 32px) * .82);
    height: calc(var(--card-icon-size, 32px) * .82);
  }
}

/* 动画样式 */
/* 从下往上滑入动画 */
.animate-slideUp .link-item {
  animation: slideUpIn 0.6s ease-out forwards;
  opacity: 0;
  transform: translateY(30px);
}

@keyframes slideUpIn {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 从中心扩散动画 */
.animate-radial .link-item {
  animation: radialIn 0.5s ease-out forwards;
  opacity: 0;
  transform: scale(0.3);
}

@keyframes radialIn {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

/* 淡入动画 */
.animate-fadeIn .link-item {
  animation: fadeIn 0.6s ease-out forwards;
  opacity: 0;
}

@keyframes fadeIn {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 从左滑入动画 */
.animate-slideLeft .link-item {
  animation: slideLeftIn 0.6s ease-out forwards;
  opacity: 0;
  transform: translateX(-50px);
}

@keyframes slideLeftIn {
  0% {
    opacity: 0;
    transform: translateX(-50px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 从右滑入动画 */
.animate-slideRight .link-item {
  animation: slideRightIn 0.6s ease-out forwards;
  opacity: 0;
  transform: translateX(50px);
}

@keyframes slideRightIn {
  0% {
    opacity: 0;
    transform: translateX(50px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 从两边往中间靠拢动画 */
.animate-convergeIn .link-item {
  animation: convergeIn 0.7s ease-out forwards;
  opacity: 0;
}

.animate-convergeIn .link-item:nth-child(6n+1),
.animate-convergeIn .link-item:nth-child(6n+6) {
  /* 最边缘的列（第1列和第6列） */
  transform: translateX(-80px);
}

.animate-convergeIn .link-item:nth-child(6n+2),
.animate-convergeIn .link-item:nth-child(6n+5) {
  /* 次边缘的列（第2列和第5列） */
  transform: translateX(-40px);
}

.animate-convergeIn .link-item:nth-child(6n+3),
.animate-convergeIn .link-item:nth-child(6n+4) {
  /* 中间的列（第3列和第4列） */
  transform: translateY(-30px);
}

/* 在中等屏幕上（4列布局） */
@media (max-width: 1200px) and (min-width: 769px) {
  .animate-convergeIn .link-item:nth-child(4n+1),
  .animate-convergeIn .link-item:nth-child(4n+4) {
    transform: translateX(-60px);
  }
  
  .animate-convergeIn .link-item:nth-child(4n+2),
  .animate-convergeIn .link-item:nth-child(4n+3) {
    transform: translateY(-30px);
  }
}

/* 在小屏幕上（3列布局） */
@media (max-width: 768px) {
  .animate-convergeIn .link-item:nth-child(3n+1),
  .animate-convergeIn .link-item:nth-child(3n+3) {
    transform: translateX(-50px);
  }
  
  .animate-convergeIn .link-item:nth-child(3n+2) {
    transform: translateY(-30px);
  }
}

@keyframes convergeIn {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
    transform: translate(0, 0);
  }
}

/* 翻转入场动画 */
.animate-flipIn .link-item {
  animation: flipIn 0.7s ease-out forwards;
  opacity: 0;
  transform: rotateY(-90deg);
}

@keyframes flipIn {
  0% {
    opacity: 0;
    transform: rotateY(-90deg);
  }
  50% {
    opacity: 1;
    transform: rotateY(-45deg);
  }
  100% {
    opacity: 1;
    transform: rotateY(0deg);
  }
}

/* 优化过渡效果 */
.container:not(.animate-slideUp):not(.animate-radial):not(.animate-fadeIn) .link-item {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* 响应式动画调整 */
@media (max-width: 768px) {
  .animate-slideUp .link-item {
    animation-duration: 0.4s;
  }
  
  .animate-radial .link-item {
    animation-duration: 0.4s;
  }
}

/* 减少动画延迟在移动设备上 */
@media (max-width: 480px) {
  .animate-slideUp .link-item {
    animation-delay: 0s !important;
  }
  
  .animate-radial .link-item {
    animation-delay: 0s !important;
  }
}

/* 为移动设备提供更快的动画 */
@media (prefers-reduced-motion: reduce) {
  .animate-slideUp .link-item,
  .animate-radial .link-item {
    animation: none;
    opacity: 1;
    transform: none;
  }
}
</style>
