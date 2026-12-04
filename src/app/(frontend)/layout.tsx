import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'
import { SiteHeader } from '@/components/site-header'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
})

export const metadata: Metadata = {
  title: {
    default: 'Bayelsa Homes',
    template: '%s | Bayelsa Homes',
  },
  description: 'Find homes and property in Bayelsa State.',
}

export const viewport: Viewport = {
  themeColor: '#0e5e3f',
  width: 'device-width',
  initialScale: 1,
}

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <SiteHeader />
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  )
}
