import Link from 'next/link'
import {card,live,skies} from '@/library'
import {Filters} from './filters'

export const dynamic='force-dynamic'
export const metadata={title:'Discover'}
export default async function Discover(){
  const [songs,sky]=await Promise.all([live(),skies()])
  return <main><div className="browse"><h1 className="page-title">Discover</h1>
    <div className="credits"><Link href="/artists">Artists ↗</Link><Link href="/albums">Albums ↗</Link></div></div>
    <Filters songs={songs.map(s=>card(s))} skies={sky.map(s=>[s.slug,s.name])}/></main>
}

