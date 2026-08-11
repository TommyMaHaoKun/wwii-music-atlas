<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useAtlasState } from '@/composables/useAtlasState'
import { researchEvents } from '@/data/researchContent'
import { YEAR_MAX, YEAR_MIN, type LayerKey } from '@/data/ww2MusicAtlas'
import { navigateTo } from '@/router'

const GlobeStage = defineAsyncComponent(() => import('@/components/GlobeStage.vue'))
const atlas = useAtlasState()
const layers: LayerKey[] = ['events']

const language = computed(() => atlas.language.value)
const currentEvent = computed(() => {
  const exact = researchEvents.find((event) => event.year === atlas.activeYear.value)
  if (exact) return exact

  return [...researchEvents]
    .filter((event) => event.year <= atlas.activeYear.value)
    .sort((left, right) => right.year - left.year)[0] ?? researchEvents[0]
})
const focusPose = computed(() => currentEvent.value?.globeFocus ?? { lat: 30, lng: 20, altitude: 2.2 })
const timelineProgress = computed(() => `${((atlas.activeYear.value - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100}%`)

const readingEntries = [
  { path: '/events' as const, index: '01', zh: '历史时间线', en: 'Historical timeline', noteZh: '十四个事件，分别说明事实、地点与音乐关系。', noteEn: 'Fourteen events with facts, locations and musical relations.' },
  { path: '/countries' as const, index: '02', zh: '地区音乐场景', en: 'Regional music scenes', noteZh: '比较八个地区的制度、媒介、日常聆听与跨境流动。', noteEn: 'Compare institutions, media, listening and circulation across eight regions.' },
  { path: '/works' as const, index: '03', zh: '作品与录音', en: 'Works and recordings', noteZh: '区分创作、首演、录音、再版与数字化版本。', noteEn: 'Separate composition, performance, recording, reissue and digitisation.' },
  { path: '/people' as const, index: '04', zh: '人物与机构', en: 'People and institutions', noteZh: '把音乐活动放回广播、军队、文化管理与演出网络。', noteEn: 'Place music within broadcast, military, cultural and performance networks.' },
]

async function selectEvent(eventId: string) {
  const event = researchEvents.find((item) => item.id === eventId)
  if (!event) return

  await atlas.setYear(event.year)
  await navigateTo({ path: '/events', query: { event: event.id, year: event.year, lang: language.value } })
}

function openEntry(path: '/events' | '/countries' | '/works' | '/people') {
  navigateTo({ path, query: { year: atlas.activeYear.value, lang: language.value } })
}
</script>

<template>
  <main class="atlas-home" data-testid="home-page">
    <section class="map-hero" data-testid="home-hero">
      <div class="map-copy" data-testid="home-intro">
        <p class="eyebrow">{{ language === 'zh' ? '数字历史研究 · 1931—1945' : 'DIGITAL HISTORY · 1931—1945' }}</p>
        <h1>{{ language === 'zh' ? '战争年代的音乐地图' : 'Music in an Age of War' }}</h1>
        <p class="intro">
          {{
            language === 'zh'
              ? '以音乐作品、广播、演出与制度为线索，观察战争如何改变音乐的创作、传播和使用。'
              : 'An atlas of works, broadcasts, performances and institutions, tracing how war changed musical creation, circulation and use.'
          }}
        </p>
        <p class="scope-note">
          {{
            language === 'zh'
              ? '时间从1931年东亚冲突扩大开始；欧洲战事主要从1939年展开。地图只用于定位材料，不把法理领土、占领与实际控制混为一谈。'
              : 'The chronology begins with the expansion of conflict in East Asia in 1931; the European war begins chiefly in 1939. The map locates evidence without equating legal territory, occupation and effective control.'
          }}
        </p>
      </div>

      <div class="globe-wrap" data-testid="home-globe" aria-label="Interactive historical globe">
        <GlobeStage
          :active-year="atlas.activeYear.value"
          chrome="minimal"
          :countries="atlas.countries"
          :enabled-layers="layers"
          :events="researchEvents"
          :focus-pose="focusPose"
          :highlighted-event-id="currentEvent?.id ?? null"
          :language="language"
          :selected-artist-id="null"
          :selected-country-ids="[]"
          :timeline-playing="atlas.isPlaying.value"
          @select-event="selectEvent"
        />
      </div>

      <div
        class="map-controls"
        data-testid="home-timeline-controls"
        :aria-label="language === 'zh' ? '地图时间控制' : 'Map timeline controls'"
      >
        <button
          class="play-button"
          type="button"
          data-testid="home-timeline-play"
          :aria-pressed="atlas.isPlaying.value"
          @click="atlas.togglePlay"
        >
          <span aria-hidden="true">{{ atlas.isPlaying.value ? 'Ⅱ' : '▶' }}</span>
          {{ atlas.isPlaying.value ? (language === 'zh' ? '暂停' : 'Pause') : language === 'zh' ? '播放' : 'Play' }}
        </button>
        <div class="year-readout">
          <span>{{ language === 'zh' ? '年份' : 'Year' }}</span>
          <strong>{{ atlas.activeYear.value }}</strong>
        </div>
        <div class="slider-wrap">
          <input
            :value="atlas.activeYear.value"
            data-testid="home-year-range"
            type="range"
            :min="YEAR_MIN"
            :max="YEAR_MAX"
            step="1"
            :style="{ '--timeline-progress': timelineProgress }"
            :aria-label="language === 'zh' ? '选择年份' : 'Select year'"
            @input="atlas.setYear(Number(($event.target as HTMLInputElement).value))"
          />
          <div class="year-range"><span>1931</span><span>1945</span></div>
        </div>
        <button
          v-if="currentEvent"
          class="current-event"
          type="button"
          data-testid="home-current-event"
          @click="selectEvent(currentEvent.id)"
        >
          <span>
            {{ language === 'zh' ? '当前材料' : 'Current material' }}
            <i aria-hidden="true">↗</i>
          </span>
          <strong>{{ language === 'zh' ? currentEvent.titleZh : currentEvent.titleEn }}</strong>
        </button>
      </div>
    </section>

    <section class="reading-section" data-testid="research-paths">
      <header>
        <p class="eyebrow">{{ language === 'zh' ? '研究路径' : 'RESEARCH PATHS' }}</p>
        <h2>{{ language === 'zh' ? '从地图进入材料' : 'Enter the evidence from the map' }}</h2>
        <p>{{ language === 'zh' ? '每个页面只展开一类材料，避免把历史叙述压缩成一张拥挤的总览。' : 'Each page opens one class of evidence instead of compressing the history into a crowded overview.' }}</p>
      </header>

      <div class="reading-grid">
        <button v-for="entry in readingEntries" :key="entry.path" v-reveal type="button" @click="openEntry(entry.path)">
          <span class="path-index">{{ entry.index }}</span>
          <strong>{{ language === 'zh' ? entry.zh : entry.en }}</strong>
          <p>{{ language === 'zh' ? entry.noteZh : entry.noteEn }}</p>
          <i aria-hidden="true">→</i>
        </button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.atlas-home {
  overflow: hidden;
  background:
    radial-gradient(circle at 72% 16%, rgba(27, 68, 155, 0.22), transparent 33rem),
    linear-gradient(180deg, #070a10, var(--atlas-bg) 54rem);
  color: var(--atlas-text);
}

.map-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(20rem, 0.78fr) minmax(34rem, 1.22fr);
  grid-template-rows: minmax(34rem, 1fr) auto;
  gap: clamp(1rem, 2.5vw, 2.4rem);
  min-height: max(49rem, 100svh);
  padding:
    var(--shell-offset)
    max(1.5rem, calc((100vw - var(--page-width)) / 2))
    clamp(1.25rem, 3vw, 2.2rem);
  isolation: isolate;
}

.map-hero::before {
  content: '';
  position: absolute;
  top: 10%;
  right: -12rem;
  z-index: -1;
  width: min(74vw, 64rem);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(49, 93, 193, 0.2), rgba(15, 37, 82, 0.08) 48%, transparent 70%);
  filter: blur(1.4rem);
  pointer-events: none;
}

.map-copy {
  z-index: 3;
  grid-column: 1;
  grid-row: 1;
  align-self: center;
  max-width: 32rem;
  padding: clamp(1.35rem, 3vw, 2.15rem);
  border: 1px solid var(--atlas-line);
  border-radius: var(--atlas-radius);
  background: linear-gradient(145deg, rgba(19, 21, 27, 0.84), rgba(11, 13, 18, 0.62));
  box-shadow: var(--atlas-shadow);
  backdrop-filter: blur(1.5rem) saturate(145%);
  -webkit-backdrop-filter: blur(1.5rem) saturate(145%);
}

.eyebrow {
  margin: 0;
  color: var(--atlas-accent);
  font-size: 0.69rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.map-copy h1 {
  max-width: 30rem;
  margin: 0.85rem 0 1rem;
  font-size: clamp(2.7rem, 5vw, 5.4rem);
  font-weight: 510;
  line-height: 0.97;
  letter-spacing: -0.05em;
  text-wrap: balance;
}

.intro {
  max-width: 29rem;
  margin: 0;
  color: rgba(245, 245, 247, 0.8);
  font-size: clamp(1rem, 1.4vw, 1.12rem);
  line-height: 1.72;
}

.scope-note {
  max-width: 29rem;
  margin: 1.3rem 0 0;
  padding-top: 1.05rem;
  border-top: 1px solid var(--atlas-line);
  color: var(--atlas-faint);
  font-size: 0.78rem;
  line-height: 1.66;
}

.globe-wrap {
  position: relative;
  z-index: 1;
  grid-column: 2;
  grid-row: 1;
  min-height: 34rem;
  border-radius: 50%;
}

.map-controls {
  z-index: 5;
  grid-column: 1 / -1;
  grid-row: 2;
  display: grid;
  grid-template-columns: auto auto minmax(12rem, 1fr) minmax(14rem, 21rem);
  gap: 1rem;
  align-items: center;
  padding: 0.82rem;
  border: 1px solid var(--atlas-line);
  border-radius: 1.4rem;
  background: rgba(18, 19, 24, 0.76);
  box-shadow: var(--atlas-shadow-soft);
  backdrop-filter: blur(1.4rem) saturate(150%);
  -webkit-backdrop-filter: blur(1.4rem) saturate(150%);
}

.play-button,
.current-event {
  border: 0;
  color: var(--atlas-text);
  cursor: pointer;
}

.play-button {
  min-height: 2.8rem;
  padding: 0.62rem 1rem;
  border-radius: 0.9rem;
  background: var(--atlas-accent);
  color: var(--atlas-accent-ink);
  font-weight: 700;
  box-shadow: inset 0 1px rgba(255, 255, 255, 0.34);
  transition:
    background 180ms ease,
    transform 100ms ease-out;
}

.play-button:hover {
  background: var(--atlas-accent-strong);
}

.play-button:active,
.current-event:active,
.reading-grid button:active {
  transform: scale(0.97);
}

.play-button span {
  margin-right: 0.42rem;
}

.year-readout {
  display: grid;
  min-width: 4.2rem;
}

.year-readout span {
  color: var(--atlas-faint);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.year-readout strong {
  font-size: 1.65rem;
  font-variant-numeric: tabular-nums;
  font-weight: 620;
  line-height: 1.05;
  letter-spacing: -0.035em;
}

.slider-wrap {
  display: grid;
  gap: 0.46rem;
  padding-inline: 0.2rem;
}

.slider-wrap input {
  width: 100%;
}

.year-range {
  display: flex;
  justify-content: space-between;
  color: var(--atlas-faint);
  font-size: 0.64rem;
  font-variant-numeric: tabular-nums;
}

.current-event {
  display: grid;
  gap: 0.25rem;
  min-height: 3.25rem;
  padding: 0.62rem 0.8rem;
  border-radius: 0.9rem;
  background: rgba(255, 255, 255, 0.055);
  text-align: left;
  transition:
    background 180ms ease,
    transform 100ms ease-out;
}

.current-event:hover {
  background: rgba(255, 255, 255, 0.09);
}

.current-event > span {
  display: flex;
  justify-content: space-between;
  color: var(--atlas-accent);
  font-size: 0.62rem;
  font-weight: 650;
  letter-spacing: 0.08em;
}

.current-event i {
  font-style: normal;
}

.current-event strong {
  overflow: hidden;
  font-size: 0.82rem;
  font-weight: 540;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.reading-section {
  width: min(100%, var(--page-width));
  margin: 0 auto;
  padding: clamp(5rem, 9vw, 8rem) 1.5rem clamp(6rem, 10vw, 9rem);
}

.reading-section header {
  max-width: 49rem;
}

.reading-section h2 {
  margin: 0.7rem 0 0.9rem;
  font-size: clamp(2.5rem, 5vw, 4.7rem);
  font-weight: 500;
  line-height: 1.02;
  letter-spacing: -0.048em;
  text-wrap: balance;
}

.reading-section header > p:last-child {
  max-width: 42rem;
  color: var(--atlas-muted);
  line-height: 1.72;
}

.reading-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 3rem;
}

.reading-grid button {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-rows: auto 1fr;
  gap: 0.7rem 1rem;
  min-height: 12rem;
  padding: clamp(1.3rem, 3vw, 2rem);
  overflow: hidden;
  border: 1px solid var(--atlas-line);
  border-radius: 1.5rem;
  color: inherit;
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.018)),
    var(--atlas-surface);
  cursor: pointer;
  text-align: left;
  transition:
    border-color 260ms ease,
    background 260ms ease,
    box-shadow 260ms ease,
    transform 260ms var(--atlas-ease-out);
}

.reading-grid button::after {
  content: '';
  position: absolute;
  right: -20%;
  bottom: -65%;
  width: 14rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(240, 196, 120, 0.12), transparent 68%);
  opacity: 0;
  transition: opacity 260ms ease;
}

.reading-grid button:hover {
  border-color: rgba(240, 196, 120, 0.28);
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.075), rgba(255, 255, 255, 0.025)),
    var(--atlas-surface);
  box-shadow: var(--atlas-shadow-soft);
  transform: translateY(-0.28rem);
}

.reading-grid button:hover::after {
  opacity: 1;
}

.reading-grid button:nth-child(2) {
  --reveal-delay: 70ms;
}

.reading-grid button:nth-child(3) {
  --reveal-delay: 140ms;
}

.reading-grid button:nth-child(4) {
  --reveal-delay: 210ms;
}

.path-index {
  grid-column: 1;
  grid-row: 1;
  color: var(--atlas-accent);
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
  font-weight: 650;
}

.reading-grid strong {
  grid-column: 2;
  grid-row: 1;
  font-size: clamp(1.15rem, 2vw, 1.45rem);
  font-weight: 560;
  letter-spacing: -0.018em;
}

.reading-grid p {
  grid-column: 2;
  grid-row: 2;
  align-self: start;
  max-width: 28rem;
  margin: 0;
  color: var(--atlas-muted);
  font-size: 0.86rem;
  line-height: 1.68;
}

.reading-grid i {
  grid-column: 3;
  grid-row: 1 / -1;
  align-self: end;
  color: var(--atlas-accent);
  font-style: normal;
  font-size: 1.35rem;
  transition: transform 260ms var(--atlas-ease-out);
}

.reading-grid button:hover i {
  transform: translate(0.2rem, -0.2rem);
}

@media (max-width: 1000px) {
  .map-hero {
    grid-template-columns: minmax(17rem, 0.78fr) minmax(27rem, 1.22fr);
    grid-template-rows: minmax(33rem, 1fr) auto;
  }

  .map-copy h1 {
    font-size: clamp(2.5rem, 6vw, 4rem);
  }

  .map-controls {
    grid-template-columns: auto auto 1fr;
  }

  .current-event {
    grid-column: 1 / -1;
  }
}

@media (max-width: 760px) {
  .map-hero {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(26rem, 56svh) auto;
    gap: 0.85rem;
    min-height: 0;
    padding: var(--shell-offset) 0.8rem 1.2rem;
  }

  .map-copy {
    grid-column: 1;
    grid-row: 1;
    max-width: none;
    padding: 1.25rem;
    border-radius: 1.35rem;
  }

  .map-copy h1 {
    max-width: 20rem;
    margin-block: 0.7rem 0.8rem;
    font-size: clamp(2.55rem, 12vw, 3.35rem);
  }

  .intro {
    font-size: 0.95rem;
    line-height: 1.65;
  }

  .scope-note {
    margin-top: 1rem;
    font-size: 0.73rem;
  }

  .globe-wrap {
    grid-column: 1;
    grid-row: 2;
    min-height: 26rem;
    margin-inline: -2.8rem;
  }

  .map-controls {
    grid-column: 1;
    grid-row: 3;
    grid-template-columns: auto 1fr;
    gap: 0.75rem;
    padding: 0.7rem;
    border-radius: 1.2rem;
  }

  .slider-wrap,
  .current-event {
    grid-column: 1 / -1;
  }

  .current-event strong {
    white-space: normal;
  }

  .reading-section {
    padding: 4.8rem 1rem 6rem;
  }

  .reading-section h2 {
    font-size: clamp(2.35rem, 11vw, 3.2rem);
  }

  .reading-grid {
    grid-template-columns: 1fr;
    margin-top: 2.3rem;
  }

  .reading-grid button {
    min-height: 11.5rem;
    padding: 1.3rem;
  }
}

@media (prefers-reduced-transparency: reduce) {
  .map-copy,
  .map-controls {
    background: var(--atlas-surface-strong);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
</style>
