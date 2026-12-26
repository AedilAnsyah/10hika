import {card,live,skies} from '@/library'
import Image from 'next/image'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {Rows} from '../rows'

export async function Sky({slug}:{slug?:string}){
  const [list,songs]=await Promise.all([skies(),live()])
  const sky=slug?list.find(s=>s.slug===slug):list[0]
  if(!sky){
    if(slug)notFound()
    return <main><h1>Sky Explorer</h1><Link href="/discover">Browse songs →</Link></main>
  }
  const picks=songs.map(s=>card(s)).filter(s=>s.skies.includes(sky.slug))
  return <main><h1 className="page-title">Sky Explorer</h1>
    <div className="switches">{list.map(s=><Link key={s.id} href={'/sky/'+s.slug} aria-current={s.id===sky.id?'page':undefined}>{s.name}</Link>)}</div>
    <section className="spread">
      <figure><Image unoptimized priority width={1000} height={760} src={'/sky-'+sky.theme+'.jpg'} alt={sky.name}/></figure>
      <div><small lang="ja">{sky.japaneseName}</small><h2>{sky.name}</h2><p lang="id">{sky.description}</p>
        <Rows songs={picks}/></div>
    </section></main>
}
