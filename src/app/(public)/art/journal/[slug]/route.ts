import {storedImage} from '@/collections'
import {database} from '@/library'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {letters} from '@/library'

export async function GET(_:Request,{params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params
  const cover=(await letters(slug))[0]?.cover
  if (cover && typeof cover==='object' && cover.rights!=='unknown' && cover.filename && /^[a-f0-9-]+\.webp$/.test(cover.filename)) {
    if(process.env.VERCEL || process.env.HOSTED_CMS) return storedImage(await database(),cover.filename)
    const file=await readFile(path.resolve(process.env.MEDIA_DIR || '.local/media',cover.filename)).catch(()=>null)
    if(file) return new Response(new Uint8Array(file),{headers:{'Content-Type':'image/webp','Cache-Control':'no-store'}})
  }
  return new Response(null,{status:404})
}



