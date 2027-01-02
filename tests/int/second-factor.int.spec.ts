import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import { describe, it, beforeAll, afterAll, expect } from 'vitest'

let payload: Payload

const publicSlug = `second-factor-${Date.now()}`
const draftSlug = `${publicSlug}-draft`

const content = {
  root: {
    type: 'root',
    children: [
      { type: 'paragraph', version: 1, children: [{ type: 'text', version: 1, text: 'Body.' }] },
    ],
    direction: null,
    format: '',
    indent: 0,
    version: 1,
  },
} as never

// What Payload puts on the request after a password login, before the code is entered.
const passwordOnly = {
  id: '000000000000000000000001',
  collection: 'users',
  email: 'second-factor@example.com',
  isAdmin: true,
  hasTotp: true,
  _strategy: 'local-jwt',
} as never
const verified = { ...(passwordOnly as object), _strategy: 'totp' } as never

describe('second factor is enforced on data access', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await payload.create({ collection: 'categories', data: { title: 'Public', slug: publicSlug } })
    for (const [slug, _status] of [
      [publicSlug, 'published'],
      [draftSlug, 'draft'],
    ] as const) {
      await payload.create({
        collection: 'posts',
        data: { title: slug, slug, content, _status },
        context: { disableRevalidate: true },
      })
    }
  })

  afterAll(async () => {
    const where = { slug: { in: [publicSlug, draftSlug] } }
    await payload.delete({ collection: 'posts', where, context: { disableRevalidate: true } })
    await payload.delete({ collection: 'categories', where })
  })

  it('denies private reads to a password-only session', async () => {
    for (const collection of ['messages', 'jobs', 'issues', 'wiki', 'cvs'] as const) {
      await expect(
        payload.find({ collection, user: passwordOnly, overrideAccess: false }),
      ).rejects.toThrow(/Forbidden|not allowed/i)
    }
  })

  it('denies writes to a password-only session', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'site-settings',
        data: {},
        user: passwordOnly,
        overrideAccess: false,
      }),
    ).rejects.toThrow(/Forbidden|not allowed/i)
    await expect(
      payload.create({
        collection: 'categories',
        data: { title: 'blocked', slug: 'blocked' },
        user: passwordOnly,
        overrideAccess: false,
      }),
    ).rejects.toThrow(/Forbidden|not allowed/i)
  })

  it('still gives a password-only session what the public can see', async () => {
    const asPasswordOnly = async (collection: 'categories' | 'posts', slug: string) => {
      const found = await payload.find({
        collection,
        where: { slug: { equals: slug } },
        user: passwordOnly,
        overrideAccess: false,
      })
      return found.totalDocs
    }

    expect(await asPasswordOnly('categories', publicSlug)).toBe(1)
    expect(await asPasswordOnly('posts', publicSlug)).toBe(1)
    expect(await asPasswordOnly('posts', draftSlug)).toBe(0)
  })

  it('allows a session that has entered the code', async () => {
    await expect(
      payload.find({ collection: 'messages', user: verified, overrideAccess: false }),
    ).resolves.toBeDefined()
  })
})
