import Image from 'next/image'
import type { Media } from '@/payload-types'

type PhotoWithUrl = Media & { url: string }

export function PropertyGallery({
  images,
  title,
}: {
  images: Media[]
  title: string
}) {
  const photos = images.filter((i): i is PhotoWithUrl => Boolean(i.url))
  const [main, ...rest] = photos

  if (!main) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
        No photos
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted sm:aspect-[16/9]">
        <Image
          src={main.url}
          alt={main.alt ?? title}
          fill
          priority
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover"
        />
      </div>

      {rest.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {rest.map((img) => (
            <div
              key={img.id}
              className="relative aspect-square overflow-hidden rounded-lg bg-muted"
            >
              <Image
                src={img.url}
                alt={img.alt ?? title}
                fill
                sizes="(min-width: 640px) 20vw, 33vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
