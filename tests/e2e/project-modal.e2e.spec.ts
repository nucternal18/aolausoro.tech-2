import { test, expect } from '@playwright/test'

// These open a real project card. Seeding one would upload media to the shared
// Spaces bucket, so the tests skip when the database has none published.
test.beforeEach(async ({ request }) => {
  const response = await request.get(
    'http://localhost:3000/api/projects?where[published][equals]=true&limit=1',
  )
  const { totalDocs } = await response.json()
  test.skip(totalDocs === 0, 'no published project in the database')
})

test('project pop-up has exactly one close button, and it closes the pop-up', async ({ page }) => {
  await page.goto('http://localhost:3000/')
  await page.locator('#work [role="button"]').first().click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const close = dialog.getByRole('button', { name: /^close$/i })
  await expect(close).toHaveCount(1)

  await close.click()
  await expect(dialog).toBeHidden()
})

test('project pop-up fits a small phone, so the close button stays reachable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('http://localhost:3000/')
  await page.locator('#work [role="button"]').first().click()

  const close = page.getByRole('dialog').getByRole('button', { name: /^close$/i })
  await expect(close).toBeInViewport({ ratio: 1 })
  await close.click()
  await expect(page.getByRole('dialog')).toBeHidden()
})

// The backdrop must be dark in both themes, with nothing lighter stacked on it.
for (const colorScheme of ['light', 'dark'] as const) {
  test(`project pop-up has a dark backdrop in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('http://localhost:3000/')
    await page.locator('#work [role="button"]').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()

    // Whatever is on top in the corner, outside the pop-up, is the backdrop.
    // --static-navy (#0b1220) at 86%, as Chromium reports a colour-mix.
    await expect
      .poll(() =>
        page.evaluate(() => getComputedStyle(document.elementFromPoint(5, 5)!).backgroundColor),
      )
      .toMatch(/^oklab\(0\.18\d* -0\.00\d+ -0\.03\d+ \/ 0\.86\)$/)
  })
}
