import { protectRelation } from './catalog'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { APIError, type Access, type CollectionConfig, type PayloadRequest } from 'payload'
import sharp from 'sharp'

const owner: Access = ({ req }) => req.user?.collection === 'users' && req.user.role === 'owner'
const ownerAccess = { read: owner, create: owner, update: owner, delete: owner }
const hosted = Boolean(process.env.VERCEL || process.env.HOSTED_CMS)

export const Users: CollectionConfig = {
  slug: 'users',
  hooks: {
    beforeValidate: [({data,req,operation})=>{
      if (hosted && operation==='create' && !req.user &&
          (!process.env.OWNER_SETUP_CODE || typeof data?.setupCode!=='string' ||
           data.setupCode.trim()!==process.env.OWNER_SETUP_CODE))
        throw new APIError('Kode aktivasi Owner tidak valid.',403)
      if(data) delete data.setupCode
      return data
    }],
  },
  auth: { maxLoginAttempts: 5, lockTime: 600_000, tokenExpiration: 7200 },
  admin: { group:'Pengaturan',useAsTitle: 'displayName' },
  access: { ...ownerAccess, admin: ({ req }) => req.user?.collection === 'users' && req.user.role === 'owner' },
  fields: [
    { name: 'displayName', label: 'Nama', type: 'text', required: true },
    { name: 'setupCode', label:'Kode aktivasi Owner pertama',type:'text', virtual:true,
      admin:{
        hidden:!hosted, readOnly:false, autoComplete:'off',
        placeholder:'Tempel kode aktivasi',
        description:'Wajib untuk akun pertama. Gunakan kode aktivasi yang diberikan saat penyiapan Studio.',
        condition:(_data,_sibling,{user})=>!user,
      } },
    { name: 'role', type: 'select', required: true, defaultValue: 'owner', options: ['owner'], admin: { readOnly: true } },
  ],
}

export const Skies: CollectionConfig = {
  slug: 'sky-collections',
  hooks: {
    beforeDelete: [({req,id}) => protectRelation(req,'skies',id)],
    beforeChange: [async ({req,data,originalDoc}) => {
      if (originalDoc?.active && data.active === false) await protectRelation(req,'skies',originalDoc.id)
      return data
    }],
  },
  labels: { singular: 'Suasana langit', plural: 'Suasana langit' },
  admin: { group:'Pustaka',useAsTitle: 'name', defaultColumns: ['name', 'slug', 'active', 'sortOrder'] },
  access: { ...ownerAccess, read: ({ req }) => req.user?.collection === 'users' && req.user.role === 'owner' ? true : { active: { equals: true } } },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', unique: true, required: true, validate: (value: string | null | undefined) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value ?? '') || 'Gunakan slug huruf kecil ASCII.' },
    { name: 'japaneseName', type: 'text' },
    { name: 'description', type: 'textarea', required: true },
    { name: 'theme', type: 'select', required: true, options: ['dawn', 'blue-sky', 'golden-hour', 'twilight', 'midnight'] },
    { name: 'sortOrder', type: 'number', required: true, defaultValue: 0, min: 0 },
    { name: 'active', type: 'checkbox', required: true, defaultValue: true },
  ],
}

const rasterFormats = ['jpeg', 'png', 'webp']
const uploadLimit = (hosted ? 4 : 5) * 1024 * 1024

export async function storedImage(payload:PayloadRequest['payload'],filename:string) {
  const [media]=(await payload.find({collection:'media',where:{filename:{equals:filename}},limit:1,depth:0,showHiddenFields:true})).docs
  if(!media?.webp) return new Response(null,{status:404})
  return new Response(new Uint8Array(Buffer.from(media.webp,'base64')),{
    headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
  })
}

export const Media: CollectionConfig = {
  slug: 'media',admin:{group:'Pustaka'},
  access: ownerAccess,
  upload: {
    disableLocalStorage:hosted,
    handlers:hosted ? [(req,{params})=>storedImage(req.payload,params.filename)] : [],
    staticDir: path.resolve(process.env.MEDIA_DIR || '.local/media'),
    mimeTypes: rasterFormats.map(format => 'image/' + format),
    pasteURL: false,
  },
  hooks: {
    beforeDelete: [({req,id}) => protectRelation(req,'cover',id)],
    beforeChange: [async ({req,data,originalDoc}) => {
      if (originalDoc?.id && (req.file || data.rights === 'unknown')) await protectRelation(req,'cover',originalDoc.id)
      delete data.webp
      if(hosted && req.file) data.webp=req.file.data.toString('base64')
      return data
    }],
    beforeOperation: [async ({ operation, req }) => {
      if ((operation !== 'create' && operation !== 'update') || !req.file) return
      const file = req.file
      try {
        if (file.data.length > uploadLimit) throw new Error('Upload exceeds limit')
        const image = sharp(file.data, { limitInputPixels: 20_000_000 })
        const { format, pages } = await image.metadata()
        if (!format || !rasterFormats.includes(format) || (pages ?? 1) > 1) throw new Error('Unsupported image')
        const data = await image.rotate().webp({ quality: 92 }).toBuffer()
        if(data.length>uploadLimit) throw new Error('WebP exceeds limit')
        file.data = data
        file.size = data.length
        file.name = randomUUID() + '.webp'
        file.mimetype = 'image/webp'
      } catch {
        throw new APIError('Unggah JPEG, PNG atau WebP statis maksimal '+(hosted?4:5)+' MiB dan 20 megapiksel.', 400)
      }
    }],
  },
  fields: [
    { name: 'alt', type: 'text', required: true },
    { name: 'webp', type:'textarea',maxLength:5600000,hidden:true },
    { name: 'credit', type: 'text' },
    { name: 'rights', type: 'select', required: true, defaultValue: 'unknown', options: ['owned', 'licensed', 'provider-permitted', 'public-domain', 'unknown'] },
    { name: 'rightsNote', label: 'Catatan hak penggunaan', type: 'textarea', required: true },
  ],
}



