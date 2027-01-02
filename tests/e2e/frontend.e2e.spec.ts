import { test, expect } from '@playwright/test'

test('home page renders', async ({ page }) => {
  await page.goto('http://localhost:3000/')
  await expect(page).toHaveTitle('Adewoyin Oladipupo-Usoro | Cybersecurity and software')
  await expect(page.locator('body')).toBeVisible()
})
