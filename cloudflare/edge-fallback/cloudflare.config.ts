import { bindings, defineConfig, triggers } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'portfolio-edge-fallback',
    entrypoint,
    compatibilityDate: '2026-12-01',
    // Only this hostname: other sites on the zone must not be affected.
    // Set the route to "fail open" in the dashboard after deploying.
    triggers: [triggers.fetch({ pattern: 'portfolio.aolausoro.tech/*', zone: 'aolausoro.tech' })],
    workersDev: false,
    observability: { enabled: true },
    env: {
      // Pinned so later deploys reuse the same namespace.
      FLAGS: bindings.kv({ id: '8160954124c44d44a454cbd154c31319' }),
      BYPASS_TOKEN: bindings.secret(),
    },
  },
})
