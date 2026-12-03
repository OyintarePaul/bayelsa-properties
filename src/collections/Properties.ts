import type { Access, CollectionConfig, FieldAccess, Where } from 'payload'

const adminOnly: FieldAccess = ({ req }) => req.user?.role === 'admin'

const approvedOnly: Where = { status: { equals: 'approved' } }

const approvedOrOwn = (userId: number | string): Where => ({
  or: [
    { status: { equals: 'approved' } },
    { owner: { equals: userId } },
  ],
})

// Public: approved only. Logged in: approved + own. Admin: everything.
const canRead: Access = ({ req }) => {
  if (req.user?.role === 'admin') return true
  if (req.user) return approvedOrOwn(req.user.id)
  return approvedOnly
}

// Owner can edit or delete their own listing. Admin can edit any.
const ownOrAdmin: Access = ({ req }) => {
  if (req.user?.role === 'admin') return true
  if (req.user) return { owner: { equals: req.user.id } }
  return false
}


export const Properties: CollectionConfig = {
  slug: 'properties',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'lga', 'listingType', 'price', 'status'],
  },
  access: {
    read: canRead,
    // Only owners and admins can create listings
    create: ({ req }) => req.user?.role === 'owner' || req.user?.role === 'admin',
    update: ownOrAdmin,
    delete: ownOrAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (!req.user) return data
        const isAdmin = req.user.role === 'admin'

        if (operation === 'create') {
          if (isAdmin) {
            // Admin-created listings default to the admin as owner unless set
            if (!data.owner) data.owner = req.user.id
            return data
          }
          // Everyone else: always owner = self, always pending
          data.owner = req.user.id
          data.status = 'pending'
          return data
        }

        // Owner edits (including resubmitting a rejected listing) go back to pending
        if (operation === 'update' && !isAdmin) {
          data.status = 'pending'
        }

        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Land', value: 'land' },
        { label: 'House', value: 'house' },
        { label: 'Apartment', value: 'apartment' },
        { label: 'Commercial', value: 'commercial' },
      ],
    },
    {
      name: 'listingType',
      type: 'select',
      required: true,
      options: [
        { label: 'For sale', value: 'sale' },
        { label: 'For rent', value: 'rent' },
      ],
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 0,
      admin: { description: 'Amount in Naira, e.g. 25000000' },
    },
    {
      name: 'lga',
      type: 'select',
      required: true,
      label: 'Local Government Area',
      options: [
        { label: 'Brass', value: 'brass' },
        { label: 'Ekeremor', value: 'ekeremor' },
        { label: 'Kolokuma/Opokuma', value: 'kolokuma-opokuma' },
        { label: 'Nembe', value: 'nembe' },
        { label: 'Ogbia', value: 'ogbia' },
        { label: 'Sagbama', value: 'sagbama' },
        { label: 'Southern Ijaw', value: 'southern-ijaw' },
        { label: 'Yenagoa', value: 'yenagoa' },
      ],
    },
    { name: 'address', type: 'text', required: true },
    { name: 'landmark', type: 'text' },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      minRows: 1,
      maxRows: 10,
    },
    { name: 'whatsapp', type: 'text', required: true },
    { name: 'phone', type: 'text' },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      admin: { description: 'Set automatically on create' },
      access: {
        create: adminOnly,
        update: adminOnly,
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      access: {
        create: adminOnly,
        update: adminOnly,
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'rejectionReason',
      type: 'textarea',
      access: {
        create: adminOnly,
        update: adminOnly,
      },
    },
    {
      name: 'isSample',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Seed data. Safe to delete.',
      },
      access: {
        create: adminOnly,
        update: adminOnly,
      },
    },
  ],
}
