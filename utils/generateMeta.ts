import type { Metadata } from 'next'

import type { Media, Post, Config } from '../payload-types'

import { DEFAULT_OG_IMAGE, SITE_NAME, mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const uploaded =
    image && typeof image === 'object' && 'url' in image
      ? image.sizes?.og?.url || image.url
      : undefined
  const path = uploaded || DEFAULT_OG_IMAGE

  // Media on the CDN already has an absolute URL; local paths need the origin.
  return path.startsWith('http') ? path : getServerSideURL() + path
}

export const generateMeta = async (args: { doc: Partial<Post> | null }): Promise<Metadata> => {
  const { doc } = args

  const ogImage = getImageURL(doc?.meta?.image)

  const suffix = ` | ${SITE_NAME}`
  const metaTitle = doc?.meta?.title
  const title = !metaTitle ? SITE_NAME : metaTitle.endsWith(suffix) ? metaTitle : metaTitle + suffix

  return {
    description: doc?.meta?.description,
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : undefined,
      title,
      url: Array.isArray(doc?.slug) ? doc?.slug.join('/') : '/',
    }),
    title,
  }
}
