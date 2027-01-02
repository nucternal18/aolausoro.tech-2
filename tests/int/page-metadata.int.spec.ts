import { describe, it, expect } from 'vitest'
import { generateMeta } from '@utils/generateMeta'

const titleFor = async (title: string) =>
  (await generateMeta({ doc: { meta: { title }, slug: 'a-post' } })).title

describe('page metadata', () => {
  it('brands titles and link previews with the site name, not the template', async () => {
    const meta = await generateMeta({ doc: { meta: { title: 'A post' }, slug: 'a-post' } })
    expect(meta.title).toBe('A post | aolausoro.tech')
    expect(JSON.stringify(meta)).not.toMatch(/template/i)
    expect(meta.openGraph).toMatchObject({ siteName: 'aolausoro.tech' })
  })

  it('does not repeat a suffix the title already has', async () => {
    expect(await titleFor('A post | aolausoro.tech')).toBe('A post | aolausoro.tech')
  })
})
