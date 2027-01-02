import { describe, it, expect, vi } from 'vitest'

// Only the metadata is under test, so the page's component tree and CMS are left out.
vi.mock('@/components/home', () => ({ default: () => null }))
vi.mock('@utils/getSiteSettings', () => ({
  getSiteSettings: async () => ({ hero: { name: 'Site Owner', lead: 'What I do.' } }),
}))

const { generateMetadata } = await import('../../app/(home)/page')

describe('home page link previews', () => {
  const title = 'Site Owner | Cybersecurity and software'
  const image = expect.stringMatching(/^https?:\/\/[^/]+\/android-chrome-512x512\.png$/)

  it('describes the page to social sites', async () => {
    const { openGraph } = await generateMetadata()
    expect(openGraph).toMatchObject({
      title,
      description: 'What I do.',
      siteName: 'aolausoro.tech',
      type: 'website',
      url: expect.stringMatching(/^https?:\/\//),
      images: [{ url: image, width: 512, height: 512, alt: 'aolausoro.tech logo' }],
    })
  })

  it('asks for a small card, which suits a square image', async () => {
    const { twitter } = await generateMetadata()
    expect(twitter).toMatchObject({ card: 'summary', title, description: 'What I do.' })
  })
})
