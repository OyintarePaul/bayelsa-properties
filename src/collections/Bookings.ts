import type { Access, CollectionConfig, PayloadRequest, Where} from 'payload'

const isAdmin = ({ req }: { req: PayloadRequest }): boolean =>
  req.user?.role === 'admin'

// Visitors see their own bookings. Owners see bookings on their listings. Admins see all.
const readOwnOrAdmin: Access = ({ req }) => {
  if (req.user?.role === 'admin') return true
  if (req.user) {
    const mine: Where = {
      or: [
        { user: { equals: req.user.id } },
        { owner: { equals: req.user.id } },
      ],
    }
    return mine
  }
  return false
}

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    useAsTitle: 'slotDate',
    defaultColumns: ['property', 'slotDate', 'slotTime', 'status', 'fee'],
  },
  access: {
    read: readOwnOrAdmin,
    // Created only by server actions, which check the request first
    create: () => false,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'property',
      type: 'relationship',
      relationTo: 'properties',
      required: true,
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      label: 'Visitor',
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: { description: 'Owner of the listing, set automatically' },
    },
    {
      name: 'slotDate',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'slotTime',
      type: 'select',
      required: true,
      options: [
        { label: '10:00 AM', value: '10:00' },
        { label: '12:00 PM', value: '12:00' },
        { label: '2:00 PM', value: '14:00' },
      ],
    },
    {
      name: 'fee',
      type: 'number',
      required: true,
      admin: { description: 'Amount in Naira at the time of booking' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending_payment',
      options: [
        { label: 'Awaiting payment', value: 'pending_payment' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'paymentReference',
      type: 'text',
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'paidAt',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'visitorName',
      type: 'text',
      admin: { readOnly: true, description: 'Copied from the visitor account' },
    },
    {
      name: 'visitorPhone',
      type: 'text',
      admin: { readOnly: true, description: 'Copied from the visitor account' },
    },
  ],
}
