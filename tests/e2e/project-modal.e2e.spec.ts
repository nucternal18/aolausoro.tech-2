import { test, expect } from '@playwright/test'

// Needs at least one published project in the database.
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
