import type {Card} from '@/library'
import Link from 'next/link'
import Image from 'next/image'

export function Grid({songs}:{songs:Card[]}){
  return <div className="grid">{songs.map(s=><Link key={s.slug} href={'/songs/'+s.slug}>
    <div className="thumb"><Image src={s.artwork || s.scene} unoptimized alt={s.alt || ''} width={480} height={360}/></div>
    <small>{s.sky}</small><strong lang="ja">{s.title}</strong>{s.artists}
  </Link>)}</div>
}
