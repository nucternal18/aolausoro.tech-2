import type { Access, AccessArgs, Plugin, SanitizedConfig } from 'payload'

/** Same switch the payload-totp plugin uses: off in tests, or by env for local work. */
export const forceTotpSetup =
  process.env.NODE_ENV !== 'test' && process.env.TOTP_FORCE_SETUP !== 'false'

type SessionUser = { _strategy?: string; hasTotp?: boolean | null } | null | undefined

/** True when the session has proved more than a password, or does not need to. */
export function hasSecondFactor(user: SessionUser): boolean {
  if (!user) return false
  if (user._strategy === 'totp' || user._strategy === 'api-key') return true
  return !forceTotpSetup && !user.hasTotp
}

const pendingSecondFactor = ({ req: { user } }: AccessArgs) =>
  Boolean(user) && !hasSecondFactor(user as SessionUser)

/** A pending session reads and creates only what an anonymous visitor can. */
const asAnonymous =
  (inner?: Access): Access =>
  (args) => {
    if (!pendingSecondFactor(args)) return inner ? inner(args) : Boolean(args.req.user)
    return inner ? inner({ ...args, req: { ...args.req, user: null } }) : false
  }

/** A pending session changes nothing. */
const denied =
  (inner?: Access): Access =>
  (args) => {
    if (pendingSecondFactor(args)) return false
    return inner ? inner(args) : Boolean(args.req.user)
  }

const guard = <T extends object>(access: T | undefined) => {
  const current = (access ?? {}) as Record<string, Access | undefined>
  return {
    ...access,
    create: asAnonymous(current.create),
    read: asAnonymous(current.read),
    readVersions: asAnonymous(current.readVersions),
    update: denied(current.update),
    delete: denied(current.delete),
    unlock: denied(current.unlock),
  }
}

/**
 * payload-totp only asks for the code in the admin screens. This enforces it on
 * the data itself, so a password alone is not enough through REST or GraphQL.
 * Must be the last plugin, so it wraps every collection and global.
 */
export const requireSecondFactor: Plugin = (config) => ({
  ...config,
  collections: config.collections?.map((collection) => ({
    ...collection,
    access: guard(collection.access),
  })),
  globals: config.globals?.map((global) => {
    const current = global.access ?? {}
    return {
      ...global,
      access: {
        ...current,
        read: asAnonymous(current.read as Access | undefined),
        readVersions: asAnonymous(current.readVersions as Access | undefined),
        update: denied(current.update as Access | undefined),
      },
    }
  }) as typeof config.globals,
})

/**
 * Payload adds its own collections (folders, edit locks, preferences) after the
 * plugins have run, so they are guarded once the config has been built.
 */
export const guardInternalCollections = (config: SanitizedConfig): SanitizedConfig => {
  for (const collection of config.collections) {
    if (collection.slug.startsWith('payload-')) {
      collection.access = guard(collection.access) as typeof collection.access
    }
  }
  return config
}
