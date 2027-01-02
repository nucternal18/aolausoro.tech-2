import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { describe, it, beforeAll, afterAll, afterEach, expect, vi } from 'vitest'

import type { User } from '@payload-types/'

let payload: Payload

const stamp = Date.now()
const emails = [`plain-${stamp}@example.com`, `boss-${stamp}@example.com`]

describe('admin hardening', () => {
  let plain: User
  let boss: User

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const created = await Promise.all(
      emails.map((email, i) =>
        payload.create({
          collection: 'users',
          data: { email, name: 'Test', password: 'test-only-password', isAdmin: i === 1 },
        }),
      ),
    )
    ;[plain, boss] = created as [User, User]
  })

  afterAll(async () => {
    await payload.delete({ collection: 'users', where: { email: { in: emails } } })
  })

  const setAdmin = (target: User, as: User, isAdmin: boolean) =>
    payload.update({
      collection: 'users',
      id: target.id,
      data: { isAdmin, name: 'Renamed' },
      user: { ...as, collection: 'users' },
      overrideAccess: false,
    })

  it('does not let a user make themselves an admin', async () => {
    const result = await setAdmin(plain, plain, true)
    expect(result.isAdmin).toBe(false)
    expect(result.name).toBe('Renamed')
  })

  it('lets an admin grant the role', async () => {
    expect((await setAdmin(plain, boss, true)).isAdmin).toBe(true)
  })

  it.each(['folders', 'locked-documents', 'preferences', 'jobs', 'migrations'])(
    'keeps a password-only session out of payload-%s',
    async (name) => {
      const collection = payload.config.collections.find((c) => c.slug === `payload-${name}`)
      if (!collection) return expect(name).toBe('jobs') // only present when jobs are configured
      const req = { user: { id: boss.id, collection: 'users', hasTotp: true }, payload }
      for (const operation of ['create', 'read', 'update', 'delete'] as const) {
        const access = collection.access[operation]
        expect(await access({ req } as never), operation).toBe(false)
      }
    },
  )

  it('still gives a verified session its folders', async () => {
    const folders = payload.config.collections.find((c) => c.slug === 'payload-folders')
    const req = { user: { id: boss.id, _strategy: 'totp', hasTotp: true }, payload }
    expect(await folders?.access.create({ req } as never)).toBe(true)
  })
})

describe('login cookie', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it.each([
    ['production', true],
    ['development', false],
  ])('in %s, secure is %s', async (env, secure) => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', env)
    const { default: users } = await import('../../payload/collections/Users')
    expect(users.auth).toMatchObject({ cookies: { secure, sameSite: 'Lax' } })
  })
})

describe('security headers', () => {
  it('are sent on every route', async () => {
    const { default: nextConfig } = await import('../../next.config.mjs')
    const rules = await nextConfig.headers!()
    const sent = Object.fromEntries(
      rules
        .filter((rule) => rule.source === '/:path*')
        .flatMap((rule) => rule.headers.map((h) => [h.key, h.value])),
    )
    expect(sent['Strict-Transport-Security']).toBe('max-age=31536000')
    expect(sent['X-Frame-Options']).toBe('SAMEORIGIN')
    expect(sent['Content-Security-Policy']).toBe("frame-ancestors 'self'")
  })
})
