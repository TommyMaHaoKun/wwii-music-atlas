<script setup lang="ts">
import { computed, ref } from 'vue'
import { navigateTo, routeHref, useCurrentRoute, type AtlasRoutePath } from '@/router'
import { useAtlasState } from '@/composables/useAtlasState'

const route = useCurrentRoute()
const atlas = useAtlasState()
const menuOpen = ref(false)

const links: Array<{ path: AtlasRoutePath; labelZh: string; labelEn: string }> = [
  { path: '/', labelZh: '地图', labelEn: 'Map' },
  { path: '/events', labelZh: '时间线', labelEn: 'Timeline' },
  { path: '/countries', labelZh: '地区', labelEn: 'Regions' },
  { path: '/works', labelZh: '作品', labelEn: 'Works' },
  { path: '/people', labelZh: '人物', labelEn: 'People' },
  { path: '/sources', labelZh: '资料', labelEn: 'Sources' },
  { path: '/training-data', labelZh: '方法', labelEn: 'Methods' },
  { path: '/generate', labelZh: '声音实验', labelEn: 'Experiment' },
]

const routeQuery = computed(() => ({
  year: atlas.activeYear.value,
  event: atlas.selectedEventId.value,
  countries: atlas.selectedCountryIds.value.join(','),
  artist: atlas.selectedArtistId.value,
  lang: atlas.language.value,
}))

function openPath(path: AtlasRoutePath) {
  menuOpen.value = false
  navigateTo({ path, query: routeQuery.value })
}

function linkHref(path: AtlasRoutePath) {
  return routeHref({ path, query: routeQuery.value })
}
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main-content">
      {{ atlas.language.value === 'zh' ? '跳到主要内容' : 'Skip to content' }}
    </a>

    <header class="site-nav" data-testid="site-nav" @keydown.esc="menuOpen = false">
      <a
        class="brand"
        :href="linkHref('/')"
        :aria-label="atlas.language.value === 'zh' ? '返回地图首页' : 'Return to map home'"
        @click.prevent="openPath('/')"
      >
        <span>1931—1945</span>
        <strong>{{ atlas.language.value === 'zh' ? '战争年代的音乐' : 'Music in an Age of War' }}</strong>
      </a>

      <nav id="primary-navigation" class="nav-links" :class="{ open: menuOpen }" aria-label="Main navigation">
        <a
          v-for="link in links"
          :key="link.path"
          :class="{ active: route.path === link.path }"
          :href="linkHref(link.path)"
          :aria-current="route.path === link.path ? 'page' : undefined"
          @click.prevent="openPath(link.path)"
        >
          {{ atlas.language.value === 'zh' ? link.labelZh : link.labelEn }}
        </a>
      </nav>

      <div class="nav-actions" aria-label="Language">
        <button
          type="button"
          :class="{ active: atlas.language.value === 'zh' }"
          :aria-pressed="atlas.language.value === 'zh'"
          @click="atlas.setLanguage('zh')"
        >
          中文
        </button>
        <button
          type="button"
          :class="{ active: atlas.language.value === 'en' }"
          :aria-pressed="atlas.language.value === 'en'"
          @click="atlas.setLanguage('en')"
        >
          EN
        </button>
      </div>

      <button
        class="menu-toggle"
        type="button"
        data-testid="mobile-menu-toggle"
        :aria-expanded="menuOpen"
        aria-controls="primary-navigation"
        @click="menuOpen = !menuOpen"
      >
        <span aria-hidden="true"><i></i><i></i></span>
        {{ atlas.language.value === 'zh' ? '菜单' : 'Menu' }}
      </button>
    </header>

    <button
      v-if="menuOpen"
      class="nav-scrim"
      type="button"
      :aria-label="atlas.language.value === 'zh' ? '关闭菜单' : 'Close menu'"
      @click="menuOpen = false"
    ></button>

    <div id="main-content" class="page-slot" tabindex="-1">
      <slot />
    </div>

    <footer class="site-footer">
      <p>
        {{ atlas.language.value === 'zh' ? '历史国界' : 'Historical borders' }}:
        <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener noreferrer">historical-basemaps</a>
        (1938 / 1945, GPL-3.0)
        · {{ atlas.language.value === 'zh' ? '海岸线' : 'Coastlines' }}: Natural Earth
        · {{ atlas.language.value === 'zh' ? '地球渲染' : 'Globe' }}: globe.gl
      </p>
      <p class="footer-note">
        {{
          atlas.language.value === 'zh'
            ? '地图用于定位历史材料。法理领土、殖民统治、军事占领、傀儡政权与实际控制不能由一条边界替代。'
            : 'The map locates historical material. Legal territory, colonial rule, occupation, puppet regimes and effective control are not interchangeable.'
        }}
      </p>
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.page-slot:focus {
  outline: none;
}

.skip-link {
  position: fixed;
  top: 0.4rem;
  left: 1rem;
  z-index: 40;
  padding: 0.65rem 0.9rem;
  border-radius: 0.75rem;
  background: var(--atlas-text);
  color: var(--atlas-bg);
  font-size: 0.82rem;
  text-decoration: none;
  transform: translateY(-160%);
  transition: transform 160ms ease-out;
}

.skip-link:focus {
  transform: translateY(0);
}

.site-nav {
  position: fixed;
  top: 0.75rem;
  left: 50%;
  z-index: 30;
  display: grid;
  grid-template-columns: minmax(10.5rem, 1fr) auto minmax(6.5rem, 1fr);
  gap: 0.8rem;
  align-items: center;
  width: min(calc(100% - 2rem), var(--page-width));
  min-height: 3.85rem;
  padding: 0.42rem 0.5rem 0.42rem 1rem;
  border: 1px solid var(--atlas-line);
  border-radius: 1.35rem;
  color: var(--atlas-text);
  background: rgba(18, 19, 24, 0.72);
  box-shadow: 0 0.7rem 2.8rem rgba(0, 0, 0, 0.26);
  backdrop-filter: blur(1.55rem) saturate(160%);
  -webkit-backdrop-filter: blur(1.55rem) saturate(160%);
  transform: translateX(-50%);
}

.site-nav::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.055), transparent 58%);
  pointer-events: none;
}

.brand,
.nav-actions button,
.menu-toggle {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.brand {
  display: grid;
  gap: 0.04rem;
  justify-self: start;
  min-width: 0;
  max-width: 24rem;
  padding: 0.3rem 0.45rem;
  border-radius: 0.75rem;
  text-align: left;
  text-decoration: none;
  transition: background 180ms ease, transform 100ms ease-out;
}

.brand:hover {
  background: rgba(255, 255, 255, 0.055);
}

.brand:active,
.nav-actions button:active,
.menu-toggle:active,
.nav-links a:active {
  transform: scale(0.97);
}

.brand span {
  display: block;
  color: var(--atlas-accent);
  font-size: 0.59rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.brand strong {
  overflow: hidden;
  color: var(--atlas-text);
  font-size: 0.88rem;
  font-weight: 620;
  line-height: 1.2;
  letter-spacing: -0.012em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-links {
  display: flex;
  gap: 0.14rem;
  padding: 0.2rem;
  border: 1px solid rgba(255, 255, 255, 0.055);
  border-radius: 1rem;
  background: rgba(0, 0, 0, 0.2);
}

.nav-links a {
  padding: 0.48rem 0.62rem;
  border-radius: 0.72rem;
  color: var(--atlas-muted);
  font-size: 0.78rem;
  font-weight: 480;
  text-decoration: none;
  white-space: nowrap;
  transition:
    color 180ms ease,
    background 180ms ease,
    transform 100ms ease-out;
}

.nav-links a:hover {
  color: var(--atlas-text);
  background: rgba(255, 255, 255, 0.055);
}

.nav-links a.active {
  color: var(--atlas-text);
  background: rgba(255, 255, 255, 0.1);
  box-shadow: inset 0 1px rgba(255, 255, 255, 0.07);
}

.nav-actions {
  display: flex;
  justify-self: end;
  gap: 0.12rem;
  padding: 0.18rem;
  border-radius: 0.85rem;
  background: rgba(0, 0, 0, 0.18);
}

.nav-actions button {
  min-height: 2rem;
  padding: 0.28rem 0.58rem;
  border-radius: 0.65rem;
  color: var(--atlas-faint);
  font-size: 0.75rem;
  transition:
    background 180ms ease,
    color 180ms ease,
    transform 100ms ease-out;
}

.nav-actions button:hover {
  color: var(--atlas-text);
}

.nav-actions button.active {
  color: var(--atlas-accent-strong);
  background: var(--atlas-accent-soft);
}

.menu-toggle,
.nav-scrim {
  display: none;
}

.site-footer {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.42rem;
  padding: 2.5rem max(1.2rem, calc((100vw - var(--page-width)) / 2)) 3rem;
  border-top: 1px solid rgba(255, 255, 255, 0.065);
  background: linear-gradient(180deg, rgba(5, 7, 11, 0.4), var(--atlas-bg-deep));
  color: var(--atlas-faint);
  font-size: 0.72rem;
  line-height: 1.55;
  text-align: center;
}

.site-footer p {
  margin: 0 auto;
  max-width: 64rem;
}

.site-footer a {
  color: var(--atlas-muted);
  text-decoration-color: rgba(255, 255, 255, 0.28);
  text-underline-offset: 0.2rem;
}

.site-footer a:hover {
  color: var(--atlas-text);
}

.footer-note {
  color: var(--atlas-faint);
}

@media (max-width: 1180px) {
  .site-nav {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 0.35rem;
    width: min(calc(100% - 1rem), var(--page-width));
    min-height: 0;
    padding: 0.45rem 0.55rem;
  }

  .nav-links {
    grid-column: 1 / -1;
    grid-row: 2;
    justify-self: stretch;
    overflow-x: auto;
  }

  .nav-links a {
    flex: 1 0 auto;
    text-align: center;
  }

  .nav-actions {
    grid-column: 2;
    grid-row: 1;
  }
}

@media (max-width: 760px) {
  .site-nav {
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 0.25rem;
    min-height: 3.85rem;
    padding: 0.4rem 0.42rem 0.4rem 0.72rem;
    border-radius: 1.2rem;
  }

  .brand {
    padding-inline: 0.2rem;
  }

  .brand span {
    font-size: 0.55rem;
  }

  .brand strong {
    font-size: 0.82rem;
  }

  .nav-actions {
    grid-column: 2;
    grid-row: 1;
  }

  .nav-actions button {
    min-height: 2.15rem;
    padding-inline: 0.48rem;
  }

  .menu-toggle {
    grid-column: 3;
    grid-row: 1;
    display: flex;
    gap: 0.42rem;
    align-items: center;
    min-height: 2.5rem;
    padding: 0.4rem 0.62rem;
    border-radius: 0.78rem;
    color: var(--atlas-muted);
    font-size: 0.74rem;
  }

  .menu-toggle[aria-expanded='true'] {
    color: var(--atlas-text);
    background: rgba(255, 255, 255, 0.08);
  }

  .menu-toggle > span {
    display: grid;
    gap: 0.23rem;
    width: 0.8rem;
  }

  .menu-toggle i {
    display: block;
    height: 1px;
    background: currentColor;
  }

  .nav-links {
    position: absolute;
    top: calc(100% + 0.45rem);
    right: 0;
    left: 0;
    z-index: 2;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.22rem;
    max-height: min(70vh, 28rem);
    padding: 0.45rem;
    overflow-y: auto;
    border-color: var(--atlas-line);
    border-radius: 1.2rem;
    background: rgba(20, 21, 26, 0.94);
    box-shadow: var(--atlas-shadow);
    backdrop-filter: blur(1.6rem) saturate(150%);
    -webkit-backdrop-filter: blur(1.6rem) saturate(150%);
    visibility: hidden;
    opacity: 0;
    pointer-events: none;
    transform: translateY(-0.5rem) scale(0.98);
    transform-origin: top center;
    transition:
      visibility 0s linear 180ms,
      opacity 180ms ease-out,
      transform 240ms var(--atlas-ease-out);
  }

  .nav-links.open {
    display: grid;
    visibility: visible;
    opacity: 1;
    pointer-events: auto;
    transform: none;
    transition-delay: 0s;
  }

  .nav-links a {
    display: grid;
    place-items: center;
    min-height: 3.15rem;
    font-size: 0.88rem;
  }

  .nav-scrim {
    position: fixed;
    inset: 0;
    z-index: 25;
    display: block;
    border: 0;
    background: rgba(0, 0, 0, 0.48);
    backdrop-filter: blur(0.2rem);
  }
}

@media (prefers-reduced-transparency: reduce) {
  .site-nav,
  .nav-links {
    background: #17181d;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
</style>
