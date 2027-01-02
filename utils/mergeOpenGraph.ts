import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

export const SITE_NAME = 'aolausoro.tech'
export const DEFAULT_OG_IMAGE = '/android-chrome-512x512.png'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: 'Cybersecurity and software.',
  images: [
    {
      url: `${getServerSideURL()}${DEFAULT_OG_IMAGE}`,
      width: 512,
      height: 512,
      alt: `${SITE_NAME} logo`,
    },
  ],
  siteName: SITE_NAME,
  title: SITE_NAME,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
