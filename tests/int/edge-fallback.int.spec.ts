import { describe, expect, it, vi } from 'vitest'
import { handle, type Env } from '../../cloudflare/edge-fallback/src/handler'
import { errorPage, maintenancePage } from '../../cloudflare/edge-fallback/src/pages'

const URL_BASE = 'https://portfolio.aolausoro.tech'

function makeEnv(maintenance: string | null = null): Env {
  return {
    FLAGS: { get: vi.fn().mockResolvedValue(maintenance) },
    BYPASS_TOKEN: 'let-me-in',
  }
}

function page(path = '/', headers: Record<string, string> = {}): Request {
  return new Request(`${URL_BASE}${path}`, { headers: { accept: 'text/html', ...headers } })
}

const originReturns = (status: number, body = 'from origin') =>
  vi.fn<typeof fetch>().mockImplementation(async () => new Response(body, { status }))

const originThrows = () => vi.fn<typeof fetch>().mockRejectedValue(new Error('unreachable'))

describe('edge fallback: origin errors', () => {
  it.each([502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 530])(
    'replaces a %i with the branded page for a browser',
    async (status) => {
      const res = await handle(page(), makeEnv(), originReturns(status))

      expect(res.status).toBe(503)
      expect(res.headers.get('content-type')).toContain('text/html')
      expect(res.headers.get('retry-after')).toBe('60')
      expect(res.headers.get('cache-control')).toBe('no-store')
      expect(await res.text()).toBe(errorPage)
    },
  )

  it.each([200, 301, 404, 500])('passes a %i through untouched', async (status) => {
    const origin = originReturns(status)

    const res = await handle(page(), makeEnv(), origin)

    expect(origin).toHaveBeenCalledOnce()
    expect(res.status).toBe(status)
    expect(await res.text()).toBe('from origin')
  })

  it('shows the branded page when the origin fetch throws', async () => {
    const res = await handle(page(), makeEnv(), originThrows())

    expect(res.status).toBe(503)
    expect(await res.text()).toBe(errorPage)
  })

  it('leaves a non-HTML error response as the origin sent it', async () => {
    const request = new Request(`${URL_BASE}/api/posts`, {
      headers: { accept: 'application/json' },
    })

    const res = await handle(request, makeEnv(), originReturns(502))

    expect(res.status).toBe(502)
    expect(await res.text()).toBe('from origin')
  })

  it('answers a non-HTML request with JSON when the origin fetch throws', async () => {
    const request = new Request(`${URL_BASE}/api/posts`, {
      headers: { accept: 'application/json' },
    })

    const res = await handle(request, makeEnv(), originThrows())

    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({ status: 'unavailable' })
  })
})

describe('edge fallback: maintenance mode', () => {
  it('shows the maintenance page without calling the origin', async () => {
    const origin = originReturns(200)

    const res = await handle(page(), makeEnv('on'), origin)

    expect(res.status).toBe(503)
    expect(await res.text()).toBe(maintenancePage)
    expect(origin).not.toHaveBeenCalled()
  })

  it('reads the flag with a 60 second edge cache', async () => {
    const env = makeEnv()

    await handle(page(), env, originReturns(200))

    expect(env.FLAGS.get).toHaveBeenCalledWith('maintenance', { cacheTtl: 60 })
  })

  it('always passes the health check through', async () => {
    const origin = originReturns(200, 'healthy')

    const res = await handle(page('/api/health'), makeEnv('on'), origin)

    expect(origin).toHaveBeenCalledOnce()
    expect(await res.text()).toBe('healthy')
  })

  it.each([
    ['header', { 'x-maintenance-bypass': 'let-me-in' }],
    ['cookie', { cookie: 'a=1; maintenance_bypass=let-me-in' }],
  ])('lets the owner through with the bypass %s', async (_kind, headers) => {
    const origin = originReturns(200)

    const res = await handle(page('/', headers), makeEnv('on'), origin)

    expect(origin).toHaveBeenCalledOnce()
    expect(await res.text()).toBe('from origin')
  })

  it('rejects a wrong bypass token', async () => {
    const request = page('/', { 'x-maintenance-bypass': 'nope' })

    const res = await handle(request, makeEnv('on'), originReturns(200))

    expect(res.status).toBe(503)
  })

  it('has no bypass when the secret is unset', async () => {
    const env: Env = { ...makeEnv('on'), BYPASS_TOKEN: '' }

    const res = await handle(page('/', { 'x-maintenance-bypass': '' }), env, originReturns(200))

    expect(res.status).toBe(503)
  })

  it('serves the site and logs when the flag cannot be read', async () => {
    const env = makeEnv()
    env.FLAGS.get = vi.fn().mockRejectedValue(new Error('kv down'))
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    const res = await handle(page(), env, originReturns(200))

    expect(res.status).toBe(200)
    expect(log).toHaveBeenCalled()
    log.mockRestore()
  })
})
