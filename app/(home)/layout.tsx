import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Inter } from 'next/font/google'
import { Providers } from '@components/providers'
import { Navbar } from '@components/navigation/Navbar'
import '../globals.css'
import 'highlight.js/styles/github-dark.css'

import { cn } from '../../lib/utils'
import { getSiteSettings } from '@utils/getSiteSettings'

import LayoutWrapper from './layout-wrapper'

const bebas = localFont({
  src: '../../fonts/BebasNeue-Regular.ttf',
  variable: '--font-bebas',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

// Fallback for routes without their own metadata (the home page). Pages that set
// a title replace it, so no template: their titles already carry the site name.
export async function generateMetadata(): Promise<Metadata> {
  const { hero } = await getSiteSettings()

  return {
    title: `${hero.name} — ${hero.eyebrow} | aolausoro.tech`,
    description: hero.lead,
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const siteSettings = await getSiteSettings()

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          'bg-background text-foreground border-box m-0 flex flex-col scroll-smooth p-0 antialiased',
          bebas.variable,
          inter.variable,
        )}
      >
        <div className="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr_auto]">
          <Providers>
            <Navbar nav={siteSettings.nav} email={siteSettings.contact.email} />
            <LayoutWrapper>{children}</LayoutWrapper>
          </Providers>
        </div>
      </body>
    </html>
  )
}
