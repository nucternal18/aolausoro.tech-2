import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:3000'
const UNWANTED = /open to|\bhire\b|availability|replies within|reply within|got a role/i

const SECURITY_POINTS = [
  'Passed a Cyber Essentials Plus audit',
  'Incident response and threat monitoring',
  'Firewalls, patching, vulnerability scanning and endpoint protection',
  'Email filtering and phishing defence',
  'Identity and access in Microsoft 365, Entra ID and Active Directory',
]

test('home page title leads with security', async ({ page }) => {
  await page.goto(`${BASE}/`)
  await expect(page).toHaveTitle('Adewoyin Oladipupo-Usoro | Cybersecurity and software')
})

test('Security section lists the five points, before the projects', async ({ page }) => {
  await page.goto(`${BASE}/`)
  const section = page.locator('section#security')
  await expect(section.getByRole('heading', { level: 2, name: 'Security' })).toBeVisible()
  await expect(section.getByRole('listitem')).toHaveText(SECURITY_POINTS)

  const order = await page.locator('section[id]').evaluateAll((els) => els.map((el) => el.id))
  expect(order.indexOf('security')).toBeLessThan(order.indexOf('work'))
})

test('footer does not link to the admin panel', async ({ page }) => {
  await page.goto(`${BASE}/`)
  await expect(page.locator('footer a[href^="/admin"]')).toHaveCount(0)
})

for (const path of ['/', '/contact', '/posts', '/search']) {
  test(`${path} has no availability or hiring wording`, async ({ page }) => {
    const response = await page.goto(`${BASE}${path}`)
    // The raw response covers <head> metadata and serialised page data.
    expect(await response!.text()).not.toMatch(UNWANTED)
  })
}
