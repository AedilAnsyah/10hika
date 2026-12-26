import {card,live} from '@/library'
import {Shelf} from './shelf'

export const dynamic='force-dynamic'
export default async function Home() {
  const songs=(await live()).map(song=>card(song)).sort((a,b)=>a.order-b.order)
  return <main>{songs.length?<Shelf songs={songs}/>:<h1>Our first song is on its way.</h1>}</main>
}
