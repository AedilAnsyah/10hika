import config from '@payload-config'
import { generatePageMetadata, RootPage } from '@payloadcms/next/views'
import { importMap } from '../importMap.js'

type Props = Pick<Parameters<typeof RootPage>[0], 'params' | 'searchParams'>

export function generateMetadata({ params, searchParams }: Props) {
  return generatePageMetadata({ config, params, searchParams })
}

export default function StudioPage({ params, searchParams }: Props) {
  return RootPage({ config, params, searchParams, importMap })
}
