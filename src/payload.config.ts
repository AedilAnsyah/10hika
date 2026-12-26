import { id } from '@payloadcms/translations/languages/id'
import { Artists, Albums, Songs, Journal } from './catalog'
import path from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { Media, Skies, Users } from './collections'
import { supabaseCA } from './supabase-ca'

const database = process.env.DATABASE_URI
const secret = process.env.PAYLOAD_SECRET
if (!database || !/^postgres(?:ql)?:\/\//.test(database)) throw new Error('Set DATABASE_URI to a PostgreSQL connection URL.')
if (!secret || secret.length < 32) throw new Error('Set PAYLOAD_SECRET to a random secret of at least 32 characters.')

const endpoint = new URL(database)
const supabase = endpoint.hostname.endsWith('.pooler.supabase.com') || endpoint.hostname.endsWith('.supabase.co')
// pg parses URI SSL options after pool options, which would discard the trusted CA.
if (supabase) {
  for (const key of ['ssl','sslmode','sslrootcert','sslkey','sslcert']) endpoint.searchParams.delete(key)
}

export default buildConfig({
  secret,
  serverURL: process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined),
  routes: { admin: '/studio' },
  i18n:{supportedLanguages:{id},fallbackLanguage:'id'},
  admin: {
    components:{
      graphics:{Logo:'/src/Studio#Logo',Icon:'/src/Studio#Icon'},
      beforeDashboard:['/src/Studio#Desk'],
      afterNavLinks:['/src/Studio#StudioLink'],
    },
    user: Users.slug,
    meta: { titleSuffix: ' · 10hika Studio' },
    importMap: { importMapFile: path.resolve('src/app/(payload)/studio/importMap.js') },
  },
  db: postgresAdapter({
    schemaName:process.env.CMS_SCHEMA || undefined,
    pool: {
      connectionString: endpoint.href,
      ...(supabase ? {ssl:{ca:supabaseCA,rejectUnauthorized:true}} : {}),
      max:process.env.VERCEL ? 3 : 10, connectionTimeoutMillis:10000,
    },
    push: false,
    migrationDir: path.resolve('src/migrations'),
  }),
  graphQL: { disable: true },
  upload: { limits: { files: 1, fileSize: 5 * 1024 * 1024 }, requestSizeLimit: 5 * 1024 * 1024 + 256 * 1024 },
  editor: lexicalEditor(),
  collections: [Users, Songs, Journal, Artists, Albums, Skies, Media],
  sharp,
  typescript: { outputFile: path.resolve('src/payload-types.ts') },
})

