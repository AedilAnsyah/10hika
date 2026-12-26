import {card,live} from '@/library'
import Link from 'next/link'
import Image from 'next/image'
import {notFound} from 'next/navigation'
import {Rows} from './rows'

export async function Directory({kind,slug}:{kind:'artists'|'albums',slug?:string}){
  const songs=await live()
  const artists=kind==='artists'
  const label=artists?'Artists':'Albums'
  const entries=new Map<string,{name:string,sub:string,bio?:string|null,tracks:ReturnType<typeof card>[]}>()
  for(const song of songs){
    const s=card(song)
    const refs=artists?song.artists.flatMap(a=>typeof a==='object'?[{slug:a.slug,name:a.romaji||a.name,
      sub:a.romaji&&a.romaji!==a.name?a.name:'Artist',bio:a.bio}]:[]):
      song.album && typeof song.album==='object'?[{slug:song.album.slug,name:song.album.title,
        sub:[s.artists,song.album.releaseDate?.slice(0,4)].filter(Boolean).join(' · ')}]:[]
    for(const ref of refs){
      if(!entries.has(ref.slug))entries.set(ref.slug,{...ref,tracks:[]})
      entries.get(ref.slug)!.tracks.push(s)
    }
  }
  if(!slug)return <main><h1 className="page-title">{label}</h1>
    <div className="directory">{Array.from(entries).map(([key,item])=><Link key={key} href={'/'+kind+'/'+key}>
      <div className="thumb"><Image unoptimized src={item.tracks[0].scene} width={700} height={400} alt=""/></div>
      <small>{item.sub}</small><h2>{item.name}</h2>{item.tracks.length} {item.tracks.length===1?'song':'songs'}
    </Link>)}</div>{!entries.size&&<Link href="/discover">Browse songs →</Link>}</main>
  const entry=entries.get(slug)
  if(!entry)notFound()
  const other=new Map<string,string>()
  for(const s of entry.tracks){
    if(artists&&s.albumSlug&&s.album)other.set('/albums/'+s.albumSlug,s.album)
    if(!artists)for(const a of s.profiles)other.set('/artists/'+a.slug,a.name)
  }
  return <main><Link className="back" href={'/'+kind}>← {label}</Link>
    <section className="spread">
      <figure><Image priority unoptimized src={entry.tracks[0].scene} width={900} height={650} alt=""/></figure>
      <div><small>{entry.sub}</small><h1>{entry.name}</h1>
        {entry.bio&&<p>{entry.bio}</p>}
        <div className="credits">{Array.from(other).map(([href,name])=><Link key={href} href={href}>{name} ↗</Link>)}</div>
        <Rows songs={entry.tracks}/></div>
    </section></main>
}
