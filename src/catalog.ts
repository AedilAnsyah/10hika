import { APIError, type CollectionConfig, type Field, type PayloadRequest } from 'payload'

const access = ({ req }: { req: PayloadRequest }) => req.user?.role === 'owner'
const privateAccess = { read: access, update: access, create: access, delete: access, readVersions: access }
const slug: Field = {
  admin:{ description:'Alamat halaman, misalnya ao-to-natsu.' },
  name: 'slug', type: 'text', required: true, unique: true,
  validate: (v: string | null | undefined) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v ?? '') || 'Gunakan huruf kecil ASCII, angka dan tanda hubung.',
}
const romaji: Field = { name: 'romaji', type: 'text' }
const artists: Field = { name: 'artists', label:'Artis', type: 'relationship', relationTo: 'artists', required: true, hasMany: true }
const title: Field = { name: 'title', label:'Judul', type: 'text', required: true }
const releaseDate: Field = { name: 'releaseDate', label:'Tanggal rilis', type: 'date' }

export function canonical(value: string) {
  try {
    const u = new URL(value)
    if (u.protocol !== 'https:' || u.port || u.username || u.password) return null
    const video = u.hostname === 'youtu.be' ? u.pathname.slice(1) :
      ['youtube.com','www.youtube.com','music.youtube.com'].includes(u.hostname) && u.pathname === '/watch' ? u.searchParams.get('v') : null
    if (video && /^[\w-]{11}$/.test(video)) return 'https://www.youtube.com/watch?v=' + video
    if (u.hostname === 'open.spotify.com' && /^\/track\/[a-zA-Z0-9]{22}$/.test(u.pathname)) return u.origin + u.pathname
  } catch {}
  return null
}

export async function protectRelation(req: PayloadRequest, field: string, id: number | string) {
  const { totalDocs } = await req.payload.findVersions({
    collection: 'songs', req, depth: 0, limit: 1, where: { ['version.' + field]: { equals: id } },
  })
  if (field === 'cover' && (await req.payload.findVersions({
    collection:'journal', req, depth:0,limit:1,where:{'version.cover':{equals:id}}
  })).totalDocs) throw new APIError('Sampul masih digunakan dalam versi artikel.',409)
  if (totalDocs) throw new APIError('Masih digunakan dalam versi lagu yang tersimpan.', 409)
}

export const Artists: CollectionConfig = {
  slug: 'artists', labels:{singular:'Artis',plural:'Artis'}, access: privateAccess, admin: {group:'Pustaka', listSearchableFields:['name','romaji'], useAsTitle: 'name' },
  fields: [{ name: 'name', label:'Nama', type: 'text', required: true }, romaji, slug, { name: 'bio', type: 'textarea' }],
  hooks: { beforeDelete: [async ({req,id}) => {
    await protectRelation(req,'artists',id)
    if ((await req.payload.count({collection:'albums',req,where:{artists:{equals:id}}})).totalDocs)
      throw new APIError('Artis masih digunakan oleh album.',409)
  }] },
}

export const Albums: CollectionConfig = {
  slug: 'albums', labels:{singular:'Album',plural:'Album'}, access: privateAccess, admin: {group:'Pustaka', useAsTitle: 'title' },
  fields: [title, romaji, slug, artists, releaseDate],
  hooks: { beforeDelete: [({req,id}) => protectRelation(req,'album',id)] },
}

import type { CollectionBeforeChangeHook } from 'payload'
const checkPublication: CollectionBeforeChangeHook = async ({req,data,originalDoc}) => {
  if (originalDoc?._status === 'published' && data.slug !== undefined && data.slug !== originalDoc.slug)
    throw new APIError('Slug yang sudah dipublikasikan tidak dapat diubah.',400)
  const cover = data.cover === undefined ? originalDoc?.cover : data.cover
  if (data._status === 'published' && cover) {
    const media = await req.payload.findByID({req,collection:'media',id:typeof cover==='object'?cover.id:cover,depth:0})
    if (media.rights === 'unknown' || !media.rightsNote?.trim()) throw new APIError('Periksa hak penggunaan gambar sebelum publikasi.',400)
  }
  return data
}

export const Journal: CollectionConfig = {
  slug:'journal',labels:{singular:'Artikel',plural:'Jurnal'},access:privateAccess,
  admin:{group:'Editorial',useAsTitle:'title',defaultColumns:['title','author','_status','updatedAt'],
    preview:doc=>doc.id?'/preview/journal/'+doc.id:null},
  versions:{drafts:{autosave:{interval:2000}},maxPerDoc:50},
  hooks:{beforeChange:[checkPublication]},
  fields:[
    {...title,label:'Judul'},slug,
    {name:'excerpt',label:'Pengantar',type:'textarea',required:true,maxLength:350},
    {name:'body',label:'Isi tulisan',type:'array',required:true,minRows:1,
      labels:{singular:'Bagian',plural:'Bagian'},fields:[
        {name:'kind',label:'Format',type:'select',defaultValue:'paragraph',required:true,options:[
          {label:'Paragraf',value:'paragraph'},{label:'Subjudul',value:'heading'},{label:'Kutipan',value:'quote'}]},
        {name:'text',label:'Teks',type:'textarea',required:true},
      ]},
    {name:'author',label:'Nama pena',type:'text',required:true,defaultValue:'10hika',admin:{position:'sidebar'}},
    {name:'relatedSongs',label:'Lagu terkait',type:'relationship',relationTo:'songs',hasMany:true,admin:{position:'sidebar'}},
    {name:'cover',label:'Sampul',type:'upload',relationTo:'media',admin:{position:'sidebar',description:'Kosongkan untuk memakai langit lagu pertama.'}},
  ],
}

export const Songs: CollectionConfig = {
  slug: 'songs', labels:{singular:'Lagu',plural:'Lagu'}, access: privateAccess,
  admin: { group:'Editorial', listSearchableFields:['title','romaji'],
    useAsTitle: 'title', defaultColumns: ['title','artists','_status','updatedAt'],
    preview: doc => doc.id ? '/preview/' + doc.id : null,
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 50 },
  fields: [
    { name:'url', label:'URL lagu (YouTube atau Spotify)', type:'text', required:true, unique:true,
      validate:(v: string | null | undefined) => !!canonical(v ?? '') || 'Gunakan URL HTTPS video YouTube atau track Spotify.' },
    title, romaji, slug, artists,
    { name:'album', type:'relationship', relationTo:'albums' }, releaseDate,
    { name:'skies', label:'Suasana langit', type:'relationship', relationTo:'sky-collections', hasMany:true, required:true, filterOptions:{active:{equals:true}} },
    { name:'mood', type:'text', admin:{position:'sidebar',description:'Contoh: Warm, Bright, Quiet'} },
    { name:'genre', type:'text', admin:{position:'sidebar',description:'Contoh: J-pop, Rock'} },
    { name:'recommendation', label:'Catatan personal', type:'textarea', required:true },
    { name:'cover', label:'Sampul', type:'upload', relationTo:'media',admin:{position:'sidebar',description:'Opsional. Tanpa sampul, ilustrasi langit akan ditampilkan.'} },
  ],
  hooks: {
    beforeValidate:[({data}) => {
      if (data?.url) data.url = canonical(data.url) ?? data.url
      if (data && !data.slug && data.romaji) data.slug = data.romaji.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
      return data
    }],
    beforeChange:[checkPublication],
  },
}

