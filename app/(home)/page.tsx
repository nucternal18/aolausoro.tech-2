import type { Metadata } from 'next'
import React from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import HomeComponent from '@/components/home'
import { getSiteSettings } from '@utils/getSiteSettings'
import { getServerSideURL } from '@utils/getURL'
import { mergeOpenGraph } from '@utils/mergeOpenGraph'

// The homepage renders live CMS content (projects, CV, latest posts) pulled
// through Payload's local API, so it is rendered per-request rather than
// prerendered at build time. This also keeps `next build` free of any
// database dependency.
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { hero } = await getSiteSettings()

  const title = `${hero.name} | Cybersecurity and software`
  const description = hero.lead
  const openGraph = mergeOpenGraph({ title, description, url: getServerSideURL() })

  return {
    title,
    description,
    openGraph,
    twitter: { card: 'summary', title, description, images: openGraph?.images },
  }
}

export default async function Page() {
  const payload = await getPayload({ config })

  // site-settings goes through getSiteSettings(), not a direct findGlobal
  // here — the root layout fetches the same global for the nav, and without
  // React's cache() dedup the two concurrent calls raced on the underlying
  // MongoDB session (Sentry JAVASCRIPT-NEXTJS-36 / -3A).
  const [projects, cvs, posts, siteSettings, stackGroups] = await Promise.all([
    payload.find({
      collection: 'projects',
      where: { published: { equals: true } },
      limit: 50,
      sort: '-createdAt',
      depth: 1,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'cvs',
      limit: 1,
      sort: '-createdAt',
      depth: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'posts',
      limit: 3,
      sort: '-publishedAt',
      depth: 1,
      overrideAccess: false,
    }),
    getSiteSettings(),
    payload.find({
      collection: 'stack-groups',
      sort: 'createdAt',
      depth: 0,
      overrideAccess: false,
    }),
  ])

  return (
    <HomeComponent
      projects={projects.docs}
      projectsTotalDocs={projects.totalDocs}
      cv={cvs.docs[0] ?? null}
      posts={posts.docs}
      siteSettings={siteSettings}
      stackGroups={stackGroups.docs}
    />
  )
}
