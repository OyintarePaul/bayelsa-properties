'use client'

import { useRouter } from 'next/navigation'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { FileText, ImagePlus, MapPin, Phone, X } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createListing,
  updateListing,
  uploadPhoto,
} from '@/app/(frontend)/dashboard/actions'
import { resizeImage } from '@/lib/image-resize'
import { MAX_PHOTOS, validateListing } from '@/lib/listing-validation'
import { LGA_OPTIONS, LISTING_TYPE_OPTIONS, TYPE_OPTIONS } from '@/lib/property-options'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

const selectClass =
  'h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm shadow-xs outline-none transition-colors focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30'

const textareaClass =
  'min-h-32 w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30'

type Fields = Record<string, string>
type FieldEl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const EMPTY_FIELDS: Fields = {
  title: '',
  description: '',
  type: '',
  listingType: 'sale',
  price: '',
  lga: '',
  address: '',
  landmark: '',
  whatsapp: '',
  phone: '',
}

type ExistingPhoto = { id: number; url: string; alt: string }
type NewPhoto = { key: string; file: File; preview: string }

export type ListingFormInitial = {
  fields: Fields
  photos: ExistingPhoto[]
}

type Props = {
  mode: 'create' | 'edit'
  listingId?: number
  initial?: ListingFormInitial
  isAdmin: boolean
}

export function ListingForm({ mode, listingId, initial, isAdmin }: Props) {
  const router = useRouter()
  const [fields, setFields] = useState<Fields>(initial?.fields ?? EMPTY_FIELDS)
  const [existing, setExisting] = useState<ExistingPhoto[]>(initial?.photos ?? [])
  const [added, setAdded] = useState<NewPhoto[]>([])
  const [error, setError] = useState<string | null>(null)
  const [stage, setStage] = useState<string | null>(null)

  const busy = stage !== null
  const total = existing.length + added.length

  function setField(name: string) {
    return (e: ChangeEvent<FieldEl>) => setFields((f) => ({ ...f, [name]: e.target.value }))
  }

  function addFiles(files: FileList | null) {
    if (!files) return
    const room = MAX_PHOTOS - total
    const next: NewPhoto[] = []
    let problem: string | null = null

    for (const file of Array.from(files)) {
      if (next.length >= room) {
        problem = `You can add up to ${MAX_PHOTOS} photos.`
        break
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        problem = 'Photos must be JPG, PNG or WebP.'
        continue
      }
      if (file.size > MAX_BYTES) {
        problem = `${file.name} is larger than 5 MB.`
        continue
      }
      next.push({
        key: Math.random().toString(36).slice(2),
        file,
        preview: URL.createObjectURL(file),
      })
    }

    if (next.length) setAdded((a) => [...a, ...next])
    setError(problem)
  }

  function removeNew(key: string) {
    const gone = added.find((p) => p.key === key)
    if (gone) URL.revokeObjectURL(gone.preview)
    setAdded(added.filter((p) => p.key !== key))
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    setError(null)

    const check = validateListing(fields, total)
    if (!check.ok) {
      setError(check.error)
      return
    }

    try {
      const newIds: number[] = []
      for (let i = 0; i < added.length; i++) {
        setStage(`Preparing photo ${i + 1} of ${added.length}...`)
        const resized = await resizeImage(added[i].file)
        setStage(`Uploading photo ${i + 1} of ${added.length}...`)
        const fd = new FormData()
        fd.append('file', resized)
        const res = await uploadPhoto(fd)
        if (!res.ok) throw new Error(res.error)
        newIds.push(res.id)
      }

      setStage('Saving listing...')
      const imageIds = [...existing.map((p) => p.id), ...newIds]
      const res =
        mode === 'create'
          ? await createListing(fields, imageIds)
          : await updateListing(listingId as number, fields, imageIds)
      if (!res.ok) throw new Error(res.error)

      const saved =
        mode === 'create' ? 'pending' : isAdmin ? 'updated' : 'resubmitted'
      router.push(`/dashboard?saved=${saved}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setStage(null)
    }
  }

  const submitLabel =
    mode === 'create'
      ? 'Submit for approval'
      : isAdmin
        ? 'Save changes'
        : 'Save and resubmit'

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Section
        icon={<FileText className="size-5" />}
        title="Basic details"
        description="What is it, and how much is it?"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={fields.title}
              onChange={setField('title')}
              placeholder="e.g. 3-Bedroom Flat with Boys' Quarters"
              maxLength={120}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Property type</Label>
            <select id="type" value={fields.type} onChange={setField('type')} className={selectClass} required>
              <option value="" disabled>Choose a type</option>
              {TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="listingType">For sale or rent</Label>
            <select
              id="listingType"
              value={fields.listingType}
              onChange={setField('listingType')}
              className={selectClass}
              required
            >
              {LISTING_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price (Naira)</Label>
            <Input
              id="price"
              inputMode="numeric"
              value={fields.price}
              onChange={setField('price')}
              placeholder="e.g. 25000000"
              required
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              value={fields.description}
              onChange={setField('description')}
              className={textareaClass}
              required
            />
          </div>
        </div>
      </Section>

      <Section
        icon={<MapPin className="size-5" />}
        title="Location"
        description="Help buyers find the property."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="lga">Local government area</Label>
            <select id="lga" value={fields.lga} onChange={setField('lga')} className={selectClass} required>
              <option value="" disabled>Choose an area</option>
              {LGA_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" value={fields.address} onChange={setField('address')} required />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="landmark">Landmark (optional)</Label>
            <Input
              id="landmark"
              value={fields.landmark}
              onChange={setField('landmark')}
              placeholder="e.g. Near the community primary school"
            />
          </div>
        </div>
      </Section>

      <Section
        icon={<Phone className="size-5" />}
        title="Contact"
        description="Where interested buyers can reach you."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp number</Label>
            <Input
              id="whatsapp"
              type="tel"
              value={fields.whatsapp}
              onChange={setField('whatsapp')}
              placeholder="e.g. 08030000001"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input id="phone" type="tel" value={fields.phone} onChange={setField('phone')} />
          </div>
        </div>
      </Section>

      <Section
        icon={<ImagePlus className="size-5" />}
        title="Photos"
        description={`${total} of ${MAX_PHOTOS} added. The first photo is the cover.`}
      >
        <div>
          <input
            id="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            disabled={total >= MAX_PHOTOS || busy}
            onChange={(e) => {
              addFiles(e.target.files)
              e.target.value = ''
            }}
          />
          <Button
            variant="outline"
            render={<label htmlFor="photos" />}
            className={total >= MAX_PHOTOS || busy ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
          >
            <ImagePlus />
            Add photos
          </Button>
        </div>

        {total > 0 && (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {existing.map((p, i) => (
              <PhotoTile
                key={`e-${p.id}`}
                src={p.url}
                alt={p.alt}
                cover={i === 0}
                onRemove={() => setExisting(existing.filter((x) => x.id !== p.id))}
              />
            ))}
            {added.map((p, i) => (
              <PhotoTile
                key={p.key}
                src={p.preview}
                alt={p.file.name}
                cover={existing.length === 0 && i === 0}
                onRemove={() => removeNew(p.key)}
              />
            ))}
          </div>
        )}
      </Section>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {mode === 'edit' && !isAdmin
            ? 'Saving changes hides this listing until an admin approves it again.'
            : ''}
        </p>
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={busy}>
          {stage ?? submitLabel}
        </Button>
      </div>
    </form>
  )
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            {icon}
          </span>
          <div>
            <h2 className="font-bold">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        {children}
      </CardContent>
    </Card>
  )
}

function PhotoTile({
  src,
  alt,
  cover,
  onRemove,
}: {
  src: string
  alt: string
  cover: boolean
  onRemove: () => void
}) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="size-full object-cover" />
      {cover && (
        <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
          Cover
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${alt}`}
        className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-card/90 shadow-sm transition-colors hover:bg-card"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
