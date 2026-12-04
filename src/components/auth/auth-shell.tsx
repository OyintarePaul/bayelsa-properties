import Image from 'next/image'
import Link from 'next/link'
import { Logo } from '@/components/brand/logo'

export function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string
  description: string
  footer: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <main className="grid min-h-[calc(100svh-4rem)] lg:h-[calc(100svh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <Image
          src="/images/house-duplex.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/60 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-12 pb-16 text-white">
          <p className="max-w-md text-4xl leading-tight font-extrabold tracking-tight">
            Homes, land and shops across Bayelsa
          </p>
          <p className="mt-4 max-w-md text-white/85">
            Reviewed listings, direct contact with owners, and inspection visits.
          </p>
        </div>
      </div>

      <div className="flex flex-col overflow-y-auto px-4 py-8 sm:px-10">
        <Link
          href="/"
          aria-label="Bayelsa Homes home"
          className="hidden w-fit lg:inline-flex"
        >
          <Logo />
        </Link>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md space-y-8">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
              <p className="mt-2 text-muted-foreground">{description}</p>
            </div>

            {children}

            <p className="text-center text-sm text-muted-foreground">{footer}</p>
          </div>
        </div>
      </div>
    </main>
  )
}
