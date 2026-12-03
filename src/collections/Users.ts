import type { Access, CollectionConfig, FieldAccess, PayloadRequest } from 'payload'

const isAdmin = ({ req }: { req: PayloadRequest }): boolean =>
  req.user?.role === 'admin'

const adminOnly: FieldAccess = ({ req }) => req.user?.role === 'admin'

const ownOrAdmin: Access = ({ req }) => {
  if (req.user?.role === 'admin') return true
  if (req.user) return { id: { equals: req.user.id } }
  return false
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  access: {
    // Only admins can log into /admin
    admin: isAdmin,
    // Anyone can sign up
    create: () => true,
    read: ownOrAdmin,
    update: ownOrAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation !== 'create') return data
        if (req.user?.role === 'admin') return data
        // Public signup may only choose user or owner, never admin
        if (data.role !== 'owner') data.role = 'user'
        return data
      },
    ],
  },
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'phone', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'user',
      options: [
        { label: 'User', value: 'user' },
        { label: 'Owner', value: 'owner' },
        { label: 'Admin', value: 'admin' },
      ],
      access: {
        update: adminOnly,
      },
    },
  ],
}
