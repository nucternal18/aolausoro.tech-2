import { test, expect } from '@playwright/test'

// Phone, tablet, laptop and wide desktop. 320px is the WCAG 1.4.10 reflow width.
const WIDTHS = [320, 375, 768, 1024, 1440, 2560]

for (const width of WIDTHS) {
  test(`home page fits a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('http://localhost:3000/')
    await page.locator('#hero').waitFor()

    const overflow = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth
      // Content inside an overflow-hidden box is clipped rather than scrollable,
      // so page scrollWidth alone would miss it. The ticker is meant to clip.
      const clipped = [...document.querySelectorAll('h1 span, h1, dd, footer p, #stack img')]
        .filter((el) => {
          const box = el.getBoundingClientRect()
          return box.left < -1 || box.right > viewport + 1 || el.scrollWidth > el.clientWidth + 1
        })
        .map((el) => (el.textContent || el.getAttribute('alt') || '').trim())
      return { pageScroll: document.documentElement.scrollWidth - viewport, clipped }
    })

    expect(overflow).toEqual({ pageScroll: 0, clipped: [] })
  })
}

for (const width of WIDTHS) {
  test(`home page content keeps a side gutter at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('http://localhost:3000/')
    // The route streams a loading state first; measure the real content.
    await page.locator('#hero h1').waitFor()

    // The first text block of each band; none may touch the screen edge.
    for (const selector of ['#hero h1', '#security h2', '#work h2', '#stack h2', 'footer p']) {
      const box = await page.locator(selector).first().boundingBox()
      expect(box?.x, selector).toBeGreaterThanOrEqual(16)
    }
  })
}

// Search and the theme switch must stay reachable at every width.
for (const width of [375, 900]) {
  test(`search and theme controls are reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('http://localhost:3000/')
    await page.locator('#hero h1').waitFor()
    if (width < 768) await page.getByRole('button', { name: 'Menu' }).click()

    await expect(page.getByRole('link', { name: /search/i })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Toggle theme' })).toBeVisible()
  })
}

for (const [path, title] of [
  ['/contact', 'Contact | aolausoro.tech'],
  ['/search', 'Search | aolausoro.tech'],
] as const) {
  test(`${path} has its own title and no home description`, async ({ page }) => {
    await page.goto(`http://localhost:3000${path}`)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('meta[name="description"]')).toHaveCount(0)
  })
}
