import Image from 'next/image'
import Link from 'next/link'
import type {Card} from '@/library'

export function Rows({songs}:{songs:Card[]}){
  return songs.length?songs.map(s=><Link className="row" key={s.slug} href={'/songs/'+s.slug}>
    <Image unoptimized src={s.artwork||s.scene} width={90} height={90} alt={s.alt||''}/>
    <div><strong>{s.title}</strong>{s.artists}</div><small>{s.sky}</small> →</Link>):
    <p>No songs here yet. <Link className="textlink" href="/discover">Browse all songs →</Link></p>
}
