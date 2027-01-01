import { afterEach, describe, expect, it, vi } from 'vitest'

// `debug: true` makes Payload return server stack traces in API error responses.
describe('payload config: debug', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('is off in production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.resetModules()
    const config = await (await import('@/payload.config')).default
    expect(config.debug).toBe(false)
  }, 60_000)
})
