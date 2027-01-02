import type { CollectionConfig } from 'payload'
import { authenticatedAndAdmin } from '@access/authenticated'

const Users: CollectionConfig<'users'> = {
  slug: 'users',
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8h admin session
    maxLoginAttempts: 5,
    lockTime: 1000 * 60 * 10, // 10m
    // Also applies to the two-factor cookie. Off in development, which runs over plain HTTP.
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'isAdmin', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.isAdmin) return true
      return { id: { equals: user?.id } }
    },
    create: authenticatedAndAdmin,
    update: ({ req: { user } }) => {
      if (user?.isAdmin) return true
      return { id: { equals: user?.id } }
    },
    delete: authenticatedAndAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'image',
      type: 'text',
    },
    {
      name: 'isAdmin',
      type: 'checkbox',
      defaultValue: false,
      // Users may edit their own record, so the role needs its own rule.
      access: {
        create: ({ req: { user } }) => Boolean(user?.isAdmin),
        update: ({ req: { user } }) => Boolean(user?.isAdmin),
      },
    },
  ],
  timestamps: true,
}

export default Users
