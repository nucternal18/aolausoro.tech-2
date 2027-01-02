import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Config, PayloadRequest } from 'payload'
import { limitTotpAttempts } from '@access/totpAttemptLimit'

const RIGHT = '123456'

/** Stands in for the plugin's endpoint: answers ok only for the right code. */
const check = vi.fn(async (req: PayloadRequest) => {
  const { token } = await req.json!()
  return Response.json({ ok: token === RIGHT })
})

async function setup() {
  const config = await limitTotpAttempts({
    endpoints: [{ path: '/verify-totp', method: 'post', handler: check }],
  } as unknown as Config)
  const handler = config.endpoints![0]!.handler
  return async (userId: string, token: string) => {
    const response = await handler({
      user: { id: userId },
      json: async () => ({ token }),
    } as unknown as PayloadRequest)
    return { status: response.status, ...(await response.json().catch(() => ({}))) }
  }
}

describe('two-factor code attempt limit', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    check.mockClear()
  })
  afterEach(() => vi.useRealTimers())

  const guessWrong = async (attempt: Awaited<ReturnType<typeof setup>>, times: number) => {
    for (let i = 0; i < times; i++) await attempt('owner', '000000')
  }

  it('refuses even the right code for 2 minutes after five wrong ones', async () => {
    const attempt = await setup()
    await guessWrong(attempt, 5)

    const blocked = await attempt('owner', RIGHT)
    expect(blocked).toMatchObject({ status: 429, ok: false })
    expect(blocked.message).toMatch(/2 minutes/)
    expect(check).toHaveBeenCalledTimes(5)

    vi.advanceTimersByTime(2 * 60 * 1000 - 1)
    expect((await attempt('owner', RIGHT)).ok).toBe(false)
    vi.advanceTimersByTime(1)
    expect((await attempt('owner', RIGHT)).ok).toBe(true)
  })

  it('counts attempts sent at the same moment', async () => {
    const attempt = await setup()
    await Promise.all(Array.from({ length: 20 }, () => attempt('owner', '000000')))
    expect(check).toHaveBeenCalledTimes(5)
  })

  it('starts again after a right code', async () => {
    const attempt = await setup()
    await guessWrong(attempt, 4)
    await attempt('owner', RIGHT)
    await guessWrong(attempt, 4)
    expect((await attempt('owner', RIGHT)).ok).toBe(true)
  })

  it.each([
    ['the check throws', () => Promise.reject(new Error('database unavailable'))],
    ['the server errors', async () => Response.json({ ok: false }, { status: 500 })],
    ['the reply is not JSON', async () => new Response('Bad gateway')],
  ])('does not count an attempt when %s', async (_name, failure) => {
    const attempt = await setup()
    for (let i = 0; i < 6; i++) {
      check.mockImplementationOnce(failure)
      await attempt('owner', RIGHT).catch(() => {})
    }
    expect((await attempt('owner', RIGHT)).ok).toBe(true)
  })

  it('limits each account separately', async () => {
    const attempt = await setup()
    await guessWrong(attempt, 5)
    expect((await attempt('someone-else', RIGHT)).ok).toBe(true)
  })
})
