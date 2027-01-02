import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import { describe, it, beforeAll, expect } from 'vitest'

let payload: Payload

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
    await expect(
      payload.find({ collection: 'projects', user: passwordOnly, overrideAccess: false }),
    ).resolves.toBeDefined()
    const posts = await payload.find({
      collection: 'posts',
      user: passwordOnly,
      overrideAccess: false,
      pagination: false,
    })
    expect(posts.docs.every((post) => post._status === 'published')).toBe(true)
  })

  it('allows a session that has entered the code', async () => {
    await expect(
      payload.find({ collection: 'messages', user: verified, overrideAccess: false }),
    ).resolves.toBeDefined()
  })
})
