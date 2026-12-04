'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react'
import type { Media } from '@/payload-types'
import { Button } from '@/components/ui/button'

type PhotoWithUrl = Media & { url: string }

export function PropertyGallery({
  images,
  title,
}: {
  images: Media[]
  title: string
}) {
  const photos = images.filter((i): i is PhotoWithUrl => Boolean(i.url))
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start' })
  const [index, setIndex] = useState(0)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  useEffect(() => {
    if (!emblaApi) return

    const update = () => {
      setIndex(emblaApi.selectedScrollSnap())
      setCanPrev(emblaApi.canScrollPrev())
      setCanNext(emblaApi.canScrollNext())
    }

    update()
    emblaApi.on('select', update).on('reInit', update)

    return () => {
      emblaApi.off('select', update).off('reInit', update)
    }
  }, [emblaApi])

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl bg-muted text-sm text-muted-foreground">
        <ImageOff className="size-6" />
        No photos
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-muted">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {photos.map((photo, i) => (
            <div
              key={photo.id}
              className="relative min-w-0 flex-[0_0_100%] aspect-[4/3] sm:aspect-[16/9]"
            >
              <Image
                src={photo.url}
                alt={photo.alt ?? title}
                fill
                priority={i === 0}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {photos.length > 1 && (
        <>
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-1/2 left-3 -translate-y-1/2 bg-card/90 shadow-md backdrop-blur hover:bg-card"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            aria-label="Previous photo"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-1/2 right-3 -translate-y-1/2 bg-card/90 shadow-md backdrop-blur hover:bg-card"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            aria-label="Next photo"
          >
            <ChevronRight />
          </Button>
          <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
            {index + 1} / {photos.length}
          </span>
        </>
      )}
    </div>
  )
}
