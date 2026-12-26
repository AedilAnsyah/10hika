import {letters,live} from '@/library'
import Link from 'next/link'
import Image from 'next/image'
import {Byline,photo} from './letter'

export const metadata={title:'Journal'}
export default async function JournalPage({searchParams}:{searchParams:Promise<{letter?:string}>}){
  const [list,songs,{letter}]=await Promise.all([letters(),live(),searchParams])
  const idx=Math.max(0,list.findIndex(e=>e.slug===letter))
  const entry=list[idx]
  if(!entry)return <main><h1>Journal</h1><p>Our first letter is on its way.</p><Link href="/discover">Browse songs →</Link></main>
  const art=photo(entry,songs)
  return <main>
    <div className="browse"><h1 className="page-title">Journal</h1>
      {list.length>1&&<div className="switches">{[-1,1].map(step=><Link scroll={false} aria-label={step===1?'Next letter':'Previous letter'}
        key={step} href={'/journal?letter='+list[(idx+step+list.length)%list.length].slug}>{step===1?'Next →':'← Previous'}</Link>)}</div>}</div>
    <section className="spread" aria-live="polite">
      <figure><Image priority unoptimized src={art.src} alt={art.alt} width={950} height={700}/>{art.credit&&<figcaption>{art.credit}</figcaption>}</figure>
      <div><Byline entry={entry}/><h2><Link href={'/journal/'+entry.slug}>{entry.title}</Link></h2>
        <p>{entry.excerpt}</p><Link className="cta" href={'/journal/'+entry.slug}>Read letter →</Link></div>
    </section>
    {list.length>1&&<><div className="heading"><h2>More letters</h2></div>
      {list.filter(e=>e.id!==entry.id).map(e=><Link key={e.id} href={'/journal/'+e.slug} className="row">
        <Image unoptimized src={photo(e,songs).src} width={80} height={80} alt=""/>
        <div><Byline entry={e}/><strong>{e.title}</strong></div>→</Link>)}</>}
  </main>
}
