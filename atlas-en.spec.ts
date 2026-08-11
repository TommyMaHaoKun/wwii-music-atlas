import { expect, test } from '@playwright/test'

const routeChecks = [
  { path: '/', heading: 'Music in an Age of War', nav: 'Map' },
  { path: '/events', heading: '1931—1945', nav: 'Timeline' },
  { path: '/countries', heading: 'Institutions, media and listening', nav: 'Regions' },
  { path: '/works', heading: 'Version before listening', nav: 'Works' },
  { path: '/people', heading: 'Music within institutions', nav: 'People' },
  { path: '/sources', heading: 'From claim back to evidence', nav: 'Sources' },
  { path: '/training-data', heading: 'How material becomes data', nav: 'Methods' },
  { path: '/generate', heading: 'Historical sound-feature experiment', nav: 'Experiment' },
]

test('all current routes render in English with accurate wayfinding', async ({ page }) => {
  const runtimeErrors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(message.text())
  })
  page.on('pageerror', (error) => runtimeErrors.push(error.message))

  for (const route of routeChecks) {
    await page.goto(route.path + '?lang=en')
    await expect(page.getByRole('heading', { name: route.heading }).first()).toBeVisible()
    await expect(page.locator('[aria-current="page"]')).toHaveText(route.nav)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  }

  expect(runtimeErrors).toEqual([])
})

test('navigation retains timeline, event, country, artist, and language query state', async ({ page }) => {
  await page.goto('/?year=1944&event=liberation-paris&countries=fr,us&artist=edith-piaf&lang=en')

  await page.getByRole('link', { name: 'Works', exact: true }).click()
  await expect(page).toHaveURL(/\/works/)
  await expect(page).toHaveURL(/year=1944/)
  await expect(page).toHaveURL(/event=liberation-paris/)
  await expect(page).toHaveURL(/countries=fr(?:%2C|,)us/)
  await expect(page).toHaveURL(/artist=edith-piaf/)
  await expect(page).toHaveURL(/lang=en/)

  await page.getByRole('link', { name: 'Return to map home' }).click()
  await expect(page).toHaveURL(/\/?/)
  await expect(page.getByRole('heading', { name: 'Music in an Age of War' })).toBeVisible()
})

test('home research paths remain usable after the visual redesign', async ({ page }) => {
  await page.goto('/?lang=en')
  const paths = page.getByTestId('research-paths')
  await paths.scrollIntoViewIfNeeded()

  await expect(paths.getByRole('button')).toHaveCount(4)
  await paths.getByRole('button', { name: /Historical timeline/ }).click()

  await expect(page).toHaveURL(/\/events/)
  await expect(page.getByRole('heading', { name: '1931—1945' })).toBeVisible()
})

test('reduced-motion users can see every research path without reveal animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?lang=en')

  const firstPath = page.getByTestId('research-paths').getByRole('button').first()
  const opacity = await firstPath.evaluate((element) => getComputedStyle(element).opacity)
  const transform = await firstPath.evaluate((element) => getComputedStyle(element).transform)

  expect(opacity).toBe('1')
  expect(transform).toBe('none')
})
