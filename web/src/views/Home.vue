<template>
  <div class="home-container" :class="`theme-${siteTheme}`" :style="bgStyle">
    <div class="menu-bar-fixed">
      <MenuBar 
        :menus="menus" 
        :activeId="activeMenu?.id" 
        :activeSubMenuId="activeSubMenu?.id"
        @select="selectMenu"
      />
    </div>
    
    <div class="search-section">
      <div class="search-box-wrapper">
        <div class="search-engine-select">
          <button v-for="engine in searchEngines" :key="engine.name"
            :class="['engine-btn', {active: selectedEngine.name === engine.name}]"
            @click="selectEngine(engine)"
          >
            {{ engine.label }}
          </button>
        </div>
        <div class="search-container">
          <input 
            v-model="searchQuery" 
            type="text" 
            :placeholder="selectedEngine.placeholder" 
            class="search-input"
            @keyup.enter="handleSearch"
          />
          <button v-if="searchQuery" class="clear-btn" @click="clearSearch" aria-label="清空" title="clear">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"></path></svg>
          </button>
          <button @click="handleSearch" class="search-btn" title="search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
    
    <!-- 左侧广告条 -->
    <div v-if="leftAds.length" class="ad-space-fixed left-ad-fixed">
      <a v-for="ad in leftAds" :key="ad.id" :href="ad.url" target="_blank">
        <img :src="ad.img" alt="广告" />
      </a>
    </div>
    <!-- 右侧广告条 -->
    <div v-if="rightAds.length" class="ad-space-fixed right-ad-fixed">
      <a v-for="ad in rightAds" :key="ad.id" :href="ad.url" target="_blank">
        <img :src="ad.img" alt="广告" />
      </a>
    </div>
    
    <CardGrid :cards="filteredCards" :font-size="cardFontSize" :icon-size="cardIconSize" :icon-style="cardIconStyle" :layout="cardLayout" :columns="cardColumns" :card-width="cardWidth" :card-gap="cardGap" :card-height="cardHeight" :icon-hue="iconHue" :icon-saturate="iconSaturate" :icon-brightness="iconBrightness" :icon-contrast="iconContrast" :icon-tint="iconTint"/>
    
    <footer class="footer">
      <div class="footer-content">
        <button @click="showFriendLinks = true" class="friend-link-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
          </svg>
          友情链接
        </button>
        <p class="copyright">Copyright © 2025 Nav-Item | <a href="https://github.com/eooce/Nav-Item" target="_blank" class="footer-link">Powered by eooce</a></p>
      </div>
    </footer>

    <!-- 友情链接弹窗 -->
    <div v-if="showFriendLinks" class="modal-overlay" @click="showFriendLinks = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>友情链接</h3>
          <button @click="showFriendLinks = false" class="close-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="friend-links-grid">
            <a 
              v-for="friend in friendLinks" 
              :key="friend.id" 
              :href="friend.url" 
              target="_blank" 
              class="friend-link-card"
            >
              <div class="friend-link-logo">
                <img 
                  v-if="friend.logo" 
                  :src="friend.logo" 
                  :alt="friend.title"
                  @error="handleLogoError"
                />
                <div v-else class="friend-link-placeholder">
                  {{ friend.title.charAt(0) }}
                </div>
              </div>
              <div class="friend-link-info">
                <h4>{{ friend.title }}</h4>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { getMenus, getCards, getAds, getFriends } from '../api';
import MenuBar from '../components/MenuBar.vue';
import CardGrid from '../components/CardGrid.vue';

const menus = ref([]);
const activeMenu = ref(null);
const activeSubMenu = ref(null);
const cards = ref([]);
const searchQuery = ref('');
const leftAds = ref([]);
const rightAds = ref([]);
const showFriendLinks = ref(false);
const friendLinks = ref([]);
const bgUrl = ref('https://wallpaperbat.com/img/389651-space-universe-blue-nebula-outer-space-darkness-stars-glow.jpg');
const cardFontSize = ref(16);
const cardIconSize = ref(32);
const cardIconStyle = ref('tech');
const cardLayout = ref('wide');
const cardColumns = ref(5);
const cardWidth = ref(100);
const cardGap = ref(22);
const cardHeight = ref(52);
const siteTheme = ref('default');
const iconHue = ref(0);
const iconSaturate = ref(100);
const iconBrightness = ref(100);
const iconContrast = ref(100);
const iconTint = ref('none');
function applySizeSettings(s) {
  const f = parseInt(s?.card_font_size, 10);
  const i = parseInt(s?.card_icon_size, 10);
  if (f) cardFontSize.value = Math.min(24, Math.max(12, f));
  if (i) cardIconSize.value = Math.min(72, Math.max(20, i));
  if (['tech', 'glass', 'circle', 'square', 'neon', 'plain', 'wide-glass', 'wide-crystal', 'wide-aurora', 'wide-pill', 'soft', 'cream', 'minimal', 'wood', 'paper', 'clay', 'transparent'].includes(s?.card_icon_style)) {
    cardIconStyle.value = s.card_icon_style;
  }
  if (['wide', 'grid'].includes(s?.card_layout)) {
    cardLayout.value = s.card_layout;
  }
  const cols = parseInt(s?.card_columns, 10);
  if (cols) cardColumns.value = Math.min(8, Math.max(3, cols));
  const cw = parseInt(s?.card_width, 10);
  if (cw) cardWidth.value = Math.min(115, Math.max(70, cw));
  const cg = parseInt(s?.card_gap, 10);
  if (cg) cardGap.value = Math.min(40, Math.max(8, cg));
  const ch = parseInt(s?.card_height, 10);
  if (ch) cardHeight.value = Math.min(80, Math.max(36, ch));
  const ih = parseInt(s?.icon_hue, 10);
  if (!isNaN(ih)) iconHue.value = Math.min(180, Math.max(-180, ih));
  const isat = parseInt(s?.icon_saturate, 10);
  if (!isNaN(isat)) iconSaturate.value = Math.min(200, Math.max(0, isat));
  const ib = parseInt(s?.icon_brightness, 10);
  if (!isNaN(ib)) iconBrightness.value = Math.min(150, Math.max(50, ib));
  const ic = parseInt(s?.icon_contrast, 10);
  if (!isNaN(ic)) iconContrast.value = Math.min(150, Math.max(50, ic));
  if (['none', 'yellow', 'orange', 'blue', 'purple', 'black', 'white', 'cyan', 'red', 'green', 'pink'].includes(s?.icon_tint)) {
    iconTint.value = s.icon_tint;
  }
  if (['default', 'night', 'green', 'navy', 'ocean', 'sunset', 'forest', 'amber', 'crimson', 'graphite'].includes(s?.site_theme)) {
    siteTheme.value = s.site_theme;
  }
}

const DEFAULT_BG = 'https://wallpaperbat.com/img/389651-space-universe-blue-nebula-outer-space-darkness-stars-glow.jpg';
function normalizeBg(v) {
  return ['https://main.ssss.nyc.mn/background.webp', '/background-8k'].includes(v) ? DEFAULT_BG : v;
}
// 背景图加载不了（旧上传文件丢失等）自动恢复默认壁纸，不留白
function setBg(url) {
  const target = normalizeBg(url) || DEFAULT_BG;
  bgUrl.value = target;
  if (target !== DEFAULT_BG) {
    const img = new Image();
    img.onerror = () => { if (bgUrl.value === target) bgUrl.value = DEFAULT_BG; };
    img.src = target;
  }
}

// NOTE: 同步从 localStorage 读取缓存的背景图，避免页面加载时闪烁默认壁纸
try {
  const cached = localStorage.getItem('siteSettings');
  if (cached) {
    const s = JSON.parse(cached);
    applySizeSettings(s);
    const mobile = window.innerWidth <= 768;
    if (mobile && s.bg_mobile_value) {
      setBg(s.bg_mobile_value);
    } else if (s.bg_desktop_value) {
      setBg(s.bg_desktop_value);
    }
  }
} catch (_e) {}

/**
 * 根据屏幕宽度判断是否为移动端
 * @returns {boolean}
 */
const isMobile = () => window.innerWidth <= 768;

/**
 * 动态背景图样式
 */
const bgStyle = computed(() => {
  if (!bgUrl.value) return {};
  return { backgroundImage: `url('${bgUrl.value}')` };
});

// 聚合搜索配置
const searchEngines = [
  {
    name: 'google',
    label: 'Google',
    placeholder: 'Google 搜索...',
    url: q => `https://www.google.com/search?q=${encodeURIComponent(q)}`
  },
  {
    name: 'baidu',
    label: '百度',
    placeholder: '百度搜索...',
    url: q => `https://www.baidu.com/s?wd=${encodeURIComponent(q)}`
  },
  {
    name: 'bing',
    label: 'Bing',
    placeholder: 'Bing 搜索...',
    url: q => `https://www.bing.com/search?q=${encodeURIComponent(q)}`
  },
  {
    name: 'github',
    label: 'github',
    placeholder: 'GitHub 搜索...',
    url: q => `https://github.com/search?q=${encodeURIComponent(q)}&type=repositories`
  },
  {
    name: 'site',
    label: '站内',
    placeholder: '站内搜索...',
    url: q => `/search?query=${encodeURIComponent(q)}`
  }
];
const selectedEngine = ref(searchEngines[0]);

function selectEngine(engine) {
  selectedEngine.value = engine;
}

function clearSearch() {
  searchQuery.value = '';
}

const filteredCards = computed(() => {
  if (!searchQuery.value) return cards.value;
  return cards.value.filter(card => 
    card.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    card.url.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

onMounted(async () => {
  // NOTE: 从 API 拉取最新站点设置并更新 localStorage 缓存
  try {
    const settingsRes = await fetch('/api/settings');
    const settingsData = await settingsRes.json();
    if (settingsData.code === 200 && settingsData.data) {
      const s = settingsData.data;
      // 缓存到 localStorage 供下次加载时同步读取
      localStorage.setItem('siteSettings', JSON.stringify(s));
      applySizeSettings(s);
      // 动态背景图：移动端优先使用移动端图，无则回退桌面端
      if (isMobile() && s.bg_mobile_value) {
        setBg(s.bg_mobile_value);
      } else if (s.bg_desktop_value) {
        setBg(s.bg_desktop_value);
      } else {
        setBg('');
      }
      // 动态站点名称
      if (s.site_name) {
        document.title = s.site_name;
      }
      // 动态 Favicon
      if (s.favicon_url) {
        const link = document.querySelector('link[rel="icon"]');
        if (link) link.href = s.favicon_url;
      }
    }
  } catch (_e) {
    // ignore, use cached or default background
  }

  const res = await getMenus();
  menus.value = res.data;
  if (menus.value.length) {
    activeMenu.value = menus.value[0];
    loadCards();
  }
  // 加载广告
  const adRes = await getAds();
  leftAds.value = adRes.data.filter(ad => ad.position === 'left');
  rightAds.value = adRes.data.filter(ad => ad.position === 'right');
  
  const friendRes = await getFriends();
  friendLinks.value = friendRes.data;
});

async function selectMenu(menu, parentMenu = null) {
  if (parentMenu) {
    // 选择的是子菜单
    activeMenu.value = parentMenu;
    activeSubMenu.value = menu;
  } else {
    // 选择的是主菜单
    activeMenu.value = menu;
    activeSubMenu.value = null;
  }
  loadCards();
}

async function loadCards() {
  if (!activeMenu.value) return;
  const res = await getCards(activeMenu.value.id, activeSubMenu.value?.id);
  cards.value = res.data;
}

async function handleSearch() {
  if (!searchQuery.value.trim()) return;
  if (selectedEngine.value.name === 'site') {
    // 站内搜索：遍历所有菜单，查找所有卡片
    let found = false;
    for (const menu of menus.value) {
      const res = await getCards(menu.id);
      const match = res.data.find(card =>
        card.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        card.url.toLowerCase().includes(searchQuery.value.toLowerCase())
      );
      if (match) {
        activeMenu.value = menu;
        cards.value = res.data;
        setTimeout(() => {
          const el = document.querySelector(`[data-card-id='${match.id}']`);
          if (el) el.scrollIntoView({behavior: 'smooth', block: 'center'});
        }, 100);
        found = true;
        break;
      }
    }
    if (!found) {
      alert('未找到相关内容');
    }
  } else {
    const url = selectedEngine.value.url(searchQuery.value);
    window.open(url, '_blank');
  }
}

function handleLogoError(event) {
  event.target.style.display = 'none';
  event.target.nextElementSibling.style.display = 'flex';
}
</script>

<style scoped>
.menu-bar-fixed {
  position: fixed;
  top: .6rem;
  left: 0;
  width: 100vw;
  z-index: 100;
  /* background: rgba(0,0,0,0.6); /* 可根据需要调整 */
  /* backdrop-filter: blur(8px);  /*  毛玻璃效果 */
}

.search-engine-select {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding-bottom: .3rem;
  gap: 5px;
  z-index: 2;
}
.engine-btn {
  border: none;
  background: none;
  color: #ffffff;
  font-size: .8rem ;
  padding: 2px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: color 0.2s, background 0.2s;
}
.engine-btn.active, .engine-btn:hover {
  color: var(--theme-accent, #399dff);
  background: #ffffff1a;
}

.search-container {
  display: flex;
  align-items: center;
  background: #b3b7b83b;
  border-radius: 20px;
  padding: 0.3rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  max-width: 480px;
  width: 92%;
  position: relative;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  padding: .1rem .5rem;
  font-size: 1.2rem;
  color: #ffffff;
  outline: none;
}

.search-input::placeholder {
  color: #999;
}

.clear-btn {
  background: none;
  border: none;
  outline: none;
  cursor: pointer;
  margin-right: 0.2rem;
  display: flex;
  align-items: center;
  padding: 0;
}

.search-btn {
  background: #e9e9eb00;
  color: #ffffff;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
  margin-right: 0.1rem;
}

.search-btn:hover {
  background: var(--theme-accent-strong, #3367d6);
}

.home-container {
  min-height: 95vh;
  /* NOTE: 不设默认 background-image，由 JS 同步从 localStorage 初始化，避免闪烁 */
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  display: flex;
  flex-direction: column;
  position: relative;
  padding-top: 50px; 
}

.home-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--theme-overlay, rgba(0, 0, 0, 0.3));
  z-index: 1;
}

.search-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2.8rem 0;
  position: relative;
  z-index: 2;
}

.search-box-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 480px;
}

.content-wrapper {
  display: flex;
  max-width: 1400px;
  margin: 0 auto;
  gap: 2rem;
  position: relative;
  z-index: 2;
  flex: 1;
  justify-content: space-between;
}

.main-content {
  flex: 1;
  min-width: 0;
}

.ad-space {
  width: 90px;
  min-width: 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 0;
  background: transparent;
  margin: 0;
}
.ad-space a {
  width: 100%;
  display: block;
}
.ad-space img {
  width: 100%;
  max-width: 90px;
  max-height: 160px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.12);
  background: #fff;
  object-fit: contain;
  margin: 0 auto;
}

.ad-placeholder {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 2px dashed rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.6);
  padding: 2rem 1rem;
  text-align: center;
  font-size: 14px;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.footer {
  margin-top: auto;
  text-align: center;
  padding-top: 1rem;
  padding-bottom: 2rem;
  position: relative;
  z-index: 2;
}

.footer-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 50px;
}

.friend-link-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  padding: 0;
}

.friend-link-btn:hover {
  color: var(--theme-accent, #1976d2);
  transform: translateY(-1px);
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.modal-content {
  background: #8585859c;
  border-radius: 16px;
  width: 55rem;
  height: 30rem;
  max-width: 95vw;
  max-height: 95vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  border-bottom: 1px solid #e5e7eb;
  background: #d3d6d8;
}

.modal-header h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #111827;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  color: #6b7280;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #cf1313;
}

.modal-body {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
}

.friend-links-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
}
@media (max-width: 768px) {
  .friend-links-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .container {
    width: 95%;
  }
}

.friend-link-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px;
  background: #cfd3d661;
  border-radius: 15px;
  text-decoration: none;
  color: inherit;
  transition: all 0.2s ease;
  border: 1px solid #cfd3d661;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.friend-link-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  background: #ffffff8e;
}

.friend-link-logo {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}

.friend-link-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.friend-link-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e5e7eb;
  color: #6b7280;
  font-size: 18px;
  font-weight: 600;
  border-radius: 8px;
}

.friend-link-info h4 {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  text-align: center;
  line-height: 1.3;
  word-break: break-all;
}

.copyright {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  margin: 0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}
.footer-link {
  color: #ffffffcc;
  text-decoration: none;
  transition: color 0.2s;
}
.footer-link:hover {
  color: var(--theme-accent, #1976d2);
}

:deep(.menu-bar) {
  position: relative;
  z-index: 2;
}

:deep(.card-grid) {
  position: relative;
  z-index: 2;
}

.ad-space-fixed {
  position: fixed;
  top: 13rem;
  z-index: 10;
  width: 90px;
  min-width: 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 0;
  background: transparent;
  margin: 0;
}
.left-ad-fixed {
  left: 0;
}
.right-ad-fixed {
  right: 0;
}
.ad-space-fixed a {
  width: 100%;
  display: block;
}
.ad-space-fixed img {
  width: 100%;
  max-width: 90px;
  max-height: 160px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.12);
  background: #fff;
  margin: 0 auto;
}

@media (max-width: 1200px) {
  .content-wrapper {
    flex-direction: column;
    gap: 1rem;
  }
  
  .ad-space {
    width: 100%;
    height: 100px;
  }
  
  .ad-placeholder {
    height: 80px;
  }
}

@media (max-width: 768px) {
  .home-container {
    padding-top: 80px;
  }
  
  .content-wrapper {
    gap: 0.5rem;
  }
  
  .ad-space {
    height: 60px;
  }
  
  .ad-placeholder {
    height: 50px;
    font-size: 12px;
    padding: 1rem 0.5rem;
  }
  .footer {
    padding-top: 2rem;
  }
  .friend-link-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.8);
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 0.7rem;
    padding: 0;
  }
  .copyright {
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.7rem;
    margin: 0;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  }
  .footer-content {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
  }
}

/* 主题色（后台主题管理可选）：夜间/绿色/军蓝/深海/紫霞/墨绿/琥珀/绯红/石墨，默认不改变原样 */
.home-container.theme-night {
  --theme-accent: #a78bfa; --theme-accent-strong: #7c3aed;
  --theme-overlay: linear-gradient(180deg, rgba(2,6,23,.72), rgba(10,8,35,.62));
  --theme-card-bg: rgba(15,23,42,.45); --theme-card-hover: rgba(30,27,75,.55);
  --theme-card-border: rgba(167,139,250,.35); --theme-glow: rgba(139,92,246,.55);
}
.home-container.theme-green {
  --theme-accent: #4ade80; --theme-accent-strong: #16a34a;
  --theme-overlay: linear-gradient(180deg, rgba(2,44,34,.55), rgba(6,78,59,.42));
  --theme-card-bg: rgba(6,78,59,.32); --theme-card-hover: rgba(5,150,105,.38);
  --theme-card-border: rgba(74,222,128,.4); --theme-glow: rgba(52,211,153,.55);
}
.home-container.theme-navy {
  --theme-accent: #38bdf8; --theme-accent-strong: #0369a1;
  --theme-overlay: linear-gradient(180deg, rgba(4,25,55,.62), rgba(8,47,95,.5));
  --theme-card-bg: rgba(10,42,88,.4); --theme-card-hover: rgba(14,80,150,.45);
  --theme-card-border: rgba(56,189,248,.45); --theme-glow: rgba(56,189,248,.6);
}

.home-container.theme-ocean {
  --theme-accent: #2dd4bf; --theme-accent-strong: #0f766e;
  --theme-overlay: linear-gradient(180deg, rgba(4,47,56,.6), rgba(8,74,90,.45));
  --theme-card-bg: rgba(6,60,72,.38); --theme-card-hover: rgba(13,110,125,.42);
  --theme-card-border: rgba(45,212,191,.42); --theme-glow: rgba(45,212,191,.55);
}
.home-container.theme-sunset {
  --theme-accent: #f0abfc; --theme-accent-strong: #a21caf;
  --theme-overlay: linear-gradient(180deg, rgba(49,10,64,.62), rgba(88,28,80,.45));
  --theme-card-bg: rgba(74,20,90,.36); --theme-card-hover: rgba(140,40,120,.42);
  --theme-card-border: rgba(240,171,252,.4); --theme-glow: rgba(232,121,249,.55);
}
.home-container.theme-forest {
  --theme-accent: #86efac; --theme-accent-strong: #166534;
  --theme-overlay: linear-gradient(180deg, rgba(5,32,20,.68), rgba(10,52,32,.52));
  --theme-card-bg: rgba(8,46,30,.42); --theme-card-hover: rgba(16,84,52,.45);
  --theme-card-border: rgba(134,239,172,.36); --theme-glow: rgba(74,222,128,.5);
}
.home-container.theme-amber {
  --theme-accent: #fbbf24; --theme-accent-strong: #b45309;
  --theme-overlay: linear-gradient(180deg, rgba(46,26,4,.62), rgba(74,42,8,.46));
  --theme-card-bg: rgba(74,44,10,.36); --theme-card-hover: rgba(146,84,14,.42);
  --theme-card-border: rgba(251,191,36,.42); --theme-glow: rgba(245,158,11,.55);
}
.home-container.theme-crimson {
  --theme-accent: #fda4af; --theme-accent-strong: #be123c;
  --theme-overlay: linear-gradient(180deg, rgba(50,6,20,.64), rgba(80,12,32,.48));
  --theme-card-bg: rgba(82,14,36,.38); --theme-card-hover: rgba(150,24,60,.44);
  --theme-card-border: rgba(253,164,175,.4); --theme-glow: rgba(244,63,94,.55);
}
.home-container.theme-graphite {
  --theme-accent: #cbd5e1; --theme-accent-strong: #475569;
  --theme-overlay: linear-gradient(180deg, rgba(15,20,28,.7), rgba(30,38,50,.55));
  --theme-card-bg: rgba(30,40,54,.45); --theme-card-hover: rgba(55,70,90,.5);
  --theme-card-border: rgba(203,213,225,.34); --theme-glow: rgba(148,163,184,.5);
}
</style>
