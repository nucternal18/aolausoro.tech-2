import { errorPage, maintenancePage } from './pages'

export interface Env {
  /** KV namespace holding the `maintenance` flag. */
  FLAGS: {
    get(key: string, options?: { cacheTtl: number }): Promise<string | null>
  }
  /** Secret that lets the owner see the site during maintenance. */
  BYPASS_TOKEN: string
}

// Statuses meaning "the origin could not be reached or is not running". A plain
// 500 is left alone: the app renders its own error page for those.
const ORIGIN_DOWN = new Set([502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 530])

const HEALTH_PATH = '/api/health'
const RETRY_AFTER_SECONDS = '60'

export async function handle(request: Request, env: Env, fetcher: typeof fetch): Promise<Response> {
  if (new URL(request.url).pathname === HEALTH_PATH) return fetcher(request)

  const wantsHtml = request.headers.get('accept')?.includes('text/html') ?? false

  if ((await isMaintenanceOn(env)) && !hasBypass(request, env)) {
    return unavailable(wantsHtml ? maintenancePage : null)
  }

  try {
    const response = await fetcher(request)
    return wantsHtml && ORIGIN_DOWN.has(response.status) ? unavailable(errorPage) : response
  } catch (error) {
    console.error('Origin fetch failed', error)
    return unavailable(wantsHtml ? errorPage : null)
  }
}

// A KV outage must not take the site down, so a failed read means "not in maintenance".
async function isMaintenanceOn(env: Env): Promise<boolean> {
  try {
    return (await env.FLAGS.get('maintenance', { cacheTtl: 60 })) === 'on'
  } catch (error) {
    console.error('Could not read the maintenance flag', error)
    return false
  }
}

function hasBypass(request: Request, env: Env): boolean {
  if (!env.BYPASS_TOKEN) return false
  if (request.headers.get('x-maintenance-bypass') === env.BYPASS_TOKEN) return true

  const cookies = request.headers.get('cookie')?.split(';') ?? []
  return cookies.some((cookie) => cookie.trim() === `maintenance_bypass=${env.BYPASS_TOKEN}`)
}

/** A 503 with the branded page, or a small JSON body for non-browser clients. */
function unavailable(html: string | null): Response {
  return new Response(html ?? JSON.stringify({ status: 'unavailable' }), {
    status: 503,
    headers: {
      'content-type': html ? 'text/html; charset=utf-8' : 'application/json',
      'cache-control': 'no-store',
      'retry-after': RETRY_AFTER_SECONDS,
    },
  })
}
