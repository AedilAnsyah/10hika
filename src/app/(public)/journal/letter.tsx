import Image from 'next/image'
import Link from 'next/link'
import type {Journal,Song} from '@/payload-types'
import {card,live} from '@/library'
import {Rows} from '../rows'

export function picks(entry:Journal,songs:Song[]){
  const ids=entry.relatedSongs?.map(s=>typeof s==='number'?s:s.id)||[]
  return ids.flatMap(id=>{
    const song=songs.find(s=>s.id===id)
    return song?[card(song)]:[]
  })
}
export function photo(entry:Journal,songs:Song[],preview=false){
  const cover=typeof entry.cover==='object'?entry.cover:null
  if(cover?.filename)return {src:preview?'/api/media/file/'+encodeURIComponent(cover.filename):'/art/journal/'+entry.slug,alt:cover.alt,credit:cover.credit}
  return {src:picks(entry,songs)[0]?.scene||'/sky-train.jpg',alt:'',credit:null}
}
export function Byline({entry}:{entry:Journal}){
  return <small className="eyebrow">{entry.author} · {new Date(entry.createdAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Jakarta'})}</small>
}
export async function Letter({entry,preview=false}:{entry:Journal,preview?:boolean}){
  const songs=await live()
  const related=picks(entry,songs)
  const art=photo(entry,songs,preview)
  return <main><article className="letter">
    <Link className="back" href={preview?'/studio/collections/journal/'+entry.id:'/journal'}>← {preview?'Draft preview · Back to Studio':'Journal'}</Link>
    <div><Byline entry={entry}/></div>
    <h1>{entry.title||'Untitled'}</h1>
    <p className="intro">{entry.excerpt}</p>
    <figure><Image priority unoptimized src={art.src} alt={art.alt} width={1000} height={550}/>{art.credit&&<figcaption>{art.credit}</figcaption>}</figure>
    <div className="prose">{entry.body?.map((block,i)=>{
      const Tag=block.kind==='heading'?'h2':block.kind==='quote'?'blockquote':'p'
      return <Tag key={block.id||i}>{block.text}</Tag>
    })}</div>
    {!!related.length&&<><small>Listen with this letter</small><Rows songs={related}/></>}
  </article></main>
}
