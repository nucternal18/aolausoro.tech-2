import Link from 'next/link'
import type { SiteSetting } from '@/payload-types'
import { Github, Linkedin } from 'lucide-react'
import { FaStackOverflow } from 'react-icons/fa'

const SOCIAL_ICONS = {
  github: Github,
  linkedin: Linkedin,
  stackoverflow: FaStackOverflow,
  other: Github,
} as const

/**
 * Fully theme-reactive, same as the rest of the site — see the comment on
 * Skills for why (bg-paper/text-ink instead of the fixed static-* tokens
 * used in an earlier, corrected version).
 */
export function Footer({ siteSettings }: { siteSettings: SiteSetting }) {
  const { footer, nav, contact } = siteSettings
  const year = new Date().getFullYear()

  return (
    <footer className="border-edge bg-paper border-t-2">
      <div className="border-b border-[color:var(--rule)]">
        <div className="mx-auto grid max-w-[90rem] grid-cols-1 md:grid-cols-4 md:px-(--gutter)">
          <div className="border-[color:var(--rule)] px-(--gutter) py-8 md:col-span-2 md:border-r md:pr-7 md:pl-0">
            <p className="label-mono text-accent-hot mb-2.5">AOLAUSORO.TECH</p>
            <p className="text-ink max-w-[420px] text-[15px] leading-[1.6]">{footer.bio}</p>
            <a
              href={`mailto:${contact.email}`}
              className="bg-accent-hot text-on-accent border-edge mt-4 inline-flex items-center gap-[9px] border-2 px-[17px] py-[13px] font-mono text-xs tracking-[0.1em]"
            >
              {footer.buttonLabel}
            </a>
          </div>

          <nav className="border-[color:var(--rule)] px-(--gutter) py-8 md:border-r md:px-6">
            <p className="label-mono text-ink-3 mb-3.5">PAGES</p>
            <div className="flex flex-col gap-[9px]">
              {nav.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-accent-hot text-ink font-mono text-[13px]"
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/admin" className="hover:text-accent-hot text-ink font-mono text-[13px]">
                ADMIN
              </Link>
            </div>
          </nav>

          <div className="px-(--gutter) py-8 md:px-6">
            <p className="label-mono text-ink-3 mb-3.5">ELSEWHERE</p>
            <div className="flex flex-col gap-[9px]">
              {contact.socialLinks.map((social) => {
                const Icon = SOCIAL_ICONS[social.platform]
                return (
                  <a
                    key={social.url}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-accent-hot text-ink flex min-h-[44px] items-center gap-[9px] font-mono text-[13px]"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {social.label}
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden border-b border-[color:var(--rule)]">
        <div className="page-shell">
          <p className="text-outline font-display py-2 text-[clamp(2.5rem,15vw,8.25rem)] leading-none tracking-[0.01em] whitespace-nowrap">
            AOLAUSORO.TECH
          </p>
        </div>
      </div>

      <div className="page-shell flex flex-wrap items-center justify-between gap-3 py-3.5">
        <p className="text-ink-3 font-mono text-[11px] tracking-[0.08em]">
          © {year} ADEWOYIN OLADIPUPO-USORO
        </p>
        <p className="text-ink-3 font-mono text-[11px] tracking-[0.08em]">{footer.colophon}</p>
      </div>
    </footer>
  )
}
