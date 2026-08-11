import { expect, test } from '@playwright/test'

test('home keeps the globe, timeline, and current-material handoff in sync', async ({ page }) => {
  await page.goto('/?year=1931&lang=zh')

  await expect(page.getByTestId('home-page')).toBeVisible()
  await expect(page.getByTestId('globe-stage')).toHaveAttribute('data-active-year', '1931')
  await expect(page.getByTestId('home-timeline-controls')).toBeVisible()
  await expect(page.locator('[aria-current="page"]')).toHaveText('地图')

  const range = page.getByTestId('home-year-range')
  await range.evaluate((element) => {
    const input = element as HTMLInputElement
    input.value = '1944'
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })

  await expect(page.locator('.year-readout strong')).toHaveText('1944')
  await expect(page.getByTestId('globe-stage')).toHaveAttribute('data-active-year', '1944')
  await expect(page).toHaveURL(/year=1944/)
  await expect(page.getByTestId('home-current-event')).toContainText('巴黎解放')

  await page.getByTestId('home-current-event').click()
  await expect(page).toHaveURL(/\/events/)
  await expect(page.getByRole('heading', { name: '巴黎解放' })).toBeVisible()
})

test('timeline play remains explicit and can be paused immediately', async ({ page }) => {
  await page.goto('/?year=1931&lang=zh')

  const play = page.getByTestId('home-timeline-play')
  await expect(play).toHaveAttribute('aria-pressed', 'false')
  await play.click()
  await expect(play).toHaveAttribute('aria-pressed', 'true')
  await expect(play).toContainText('暂停')
  await play.click()
  await expect(play).toHaveAttribute('aria-pressed', 'false')
  await expect(play).toContainText('播放')
})

test('a globe event pin stays keyboard focusable and opens the event archive', async ({ page }) => {
  await page.goto('/?year=1931&lang=zh')

  const firstEventPin = page.getByTestId('globe-event-pin').first()
  await expect(firstEventPin).toBeVisible({ timeout: 15000 })
  await firstEventPin.focus()
  await expect(firstEventPin).toBeFocused()
  await firstEventPin.click({ force: true })

  await expect(page).toHaveURL(/\/events/)
  await expect(page.locator('.research-surface')).toBeVisible()
})

test('wheel input zooms only over the sphere and scrolls elsewhere', async ({ page }) => {
  await page.goto('/?year=1931&lang=zh')

  const globe = page.getByTestId('home-globe')
  const outsideBox = await globe.boundingBox()
  expect(outsideBox).not.toBeNull()

  await page.mouse.move(outsideBox!.x + 8, outsideBox!.y + 8)
  await page.mouse.wheel(0, 320)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)

  const sphereBox = await globe.boundingBox()
  expect(sphereBox).not.toBeNull()
  await page.mouse.move(
    sphereBox!.x + sphereBox!.width / 2,
    sphereBox!.y + sphereBox!.height / 2,
  )
  await page.mouse.wheel(0, 320)
  await page.waitForTimeout(160)

  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('event selection, source search, and incremental source loading still work', async ({ page }) => {
  await page.goto('/events?event=mukden-incident&year=1931&lang=zh')

  await page.locator('.research-index').getByRole('button', { name: /巴黎解放/ }).click()
  await expect(page).toHaveURL(/event=liberation-paris/)
  await expect(page.getByRole('heading', { name: '巴黎解放' })).toBeVisible()

  await page.goto('/sources?lang=zh')
  await expect(page.locator('.source-card')).toHaveCount(12)

  const search = page.getByRole('searchbox')
  await search.fill('Mukden')
  await expect(page.locator('.source-card')).toHaveCount(1)
  await expect(page.locator('.source-card').first()).toContainText('Mukden')

  await search.clear()
  await page.getByRole('button', { name: /继续显示/ }).click()
  await expect(page.locator('.source-card')).toHaveCount(24)
})

test('mobile navigation exposes every route and avoids horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?lang=zh')

  const menu = page.getByTestId('mobile-menu-toggle')
  const experiment = page.locator('.nav-links a').filter({ hasText: '声音实验' })
  await expect(experiment).toBeHidden()
  await menu.click()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')

  await expect(experiment).toBeVisible()
  await experiment.click()

  await expect(page).toHaveURL(/\/generate/)
  await expect(page.getByRole('heading', { name: '历史声音特征实验' })).toBeVisible()
  await expect(page.locator('[aria-current="page"]')).toHaveText('声音实验')

  const horizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(horizontalOverflow).toBe(0)
})

test('mobile archive index precedes its article without overlap', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/events?lang=zh')

  const positions = await page.evaluate(() => {
    const sidebar = document.querySelector('.research-sidebar')?.getBoundingClientRect()
    const article = document.querySelector('.research-surface')?.getBoundingClientRect()
    return {
      sidebarBottom: sidebar?.bottom ?? 0,
      articleTop: article?.top ?? 0,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }
  })

  expect(positions.articleTop).toBeGreaterThanOrEqual(positions.sidebarBottom - 1)
  expect(positions.scrollWidth).toBe(positions.clientWidth)
})

test('generated audio materializes without autoplay', async ({ page }) => {
  let generatePayload: Record<string, unknown> | undefined

  await page.route('**/api/music**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())

    if (request.method() === 'GET' && url.searchParams.has('file')) {
      await route.fulfill({ status: 200, contentType: 'audio/mpeg', body: '' })
      return
    }

    if (request.method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ready: true,
          autoLyricsReady: true,
          model: 'acestep-v15-xl-sft',
          lyricModel: 'acestep-5Hz-lm-4B',
        }),
      })
      return
    }

    const body = request.postDataJSON()
    if (body.action === 'generate') {
      generatePayload = body
      await route.fulfill({
        status: 202,
        contentType: 'application/json',
        body: JSON.stringify({ taskId: '123e4567-e89b-42d3-a456-426614174000' }),
      })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: 'succeeded',
        audioPath: 'mock-result.mp3',
        seed: '42',
        lyrics: '[Verse]\nMock lyrics',
        caption: 'Mock caption',
        metadata: { duration: 31.2 },
      }),
    })
  })

  await page.goto('/generate?lang=en')
  await expect(page.getByTestId('generation-service-status')).toContainText('XL-SFT')
  await expect(page.getByTestId('generation-result')).toHaveCount(0)

  await page.getByTestId('generate-submit').click()
  await expect(page.getByTestId('generation-result')).toBeVisible({ timeout: 5000 })

  const audio = page.getByTestId('generated-audio')
  await expect(audio).toHaveAttribute('controls', '')
  await expect(audio).not.toHaveAttribute('autoplay', '')
  expect(await audio.evaluate((element: HTMLAudioElement) => element.paused)).toBe(true)
  expect(generatePayload).toMatchObject({ mode: 'auto', vocalLanguage: 'en', lyrics: '' })
})
