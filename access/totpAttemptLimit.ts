import type { Endpoint, Plugin } from 'payload'

const MAX_ATTEMPTS = 5
const LOCK_MS = 2 * 60 * 1000
const LIMITED_PATHS = ['/verify-totp', '/remove-totp']

/**
 * payload-totp accepts any number of code guesses. After five wrong ones an
 * account waits two minutes. Counts live in memory: the site runs as a single
 * container, and only a restart or deploy clears them.
 *
 * Must come after payload-totp, which adds the endpoints wrapped here.
 */
export const limitTotpAttempts: Plugin = (config) => {
  const attempts = new Map<string, { count: number; lockedUntil: number }>()

  const limit = (endpoint: Endpoint): Endpoint => ({
    ...endpoint,
    handler: async (req) => {
      if (!req.user) return endpoint.handler(req)

      const key = String(req.user.id)
      let entry = attempts.get(key)
      if (entry?.lockedUntil && Date.now() >= entry.lockedUntil) entry = undefined

      if (entry?.lockedUntil) {
        return Response.json(
          { ok: false, message: 'Too many attempts. Try again in 2 minutes.' },
          { status: 429 },
        )
      }

      // Counted before the code is checked, so parallel requests cannot slip past.
      const count = (entry?.count ?? 0) + 1
      attempts.set(key, { count, lockedUntil: count >= MAX_ATTEMPTS ? Date.now() + LOCK_MS : 0 })

      // A failure on our side says nothing about the code, so it is not held against them.
      const refund = () => {
        const current = attempts.get(key)
        if (current) attempts.set(key, { count: current.count - 1, lockedUntil: 0 })
      }

      let response: Response
      try {
        response = await endpoint.handler(req)
      } catch (err) {
        refund()
        throw err
      }

      const result = await response
        .clone()
        .json()
        .catch(() => null)
      if (result?.ok) attempts.delete(key)
      else if (!result || response.status >= 500) refund()
      return response
    },
  })

  return {
    ...config,
    endpoints: config.endpoints?.map((endpoint) =>
      LIMITED_PATHS.includes(endpoint.path) ? limit(endpoint) : endpoint,
    ),
  }
}
