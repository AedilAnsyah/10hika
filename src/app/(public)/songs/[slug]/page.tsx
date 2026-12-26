import {notFound} from 'next/navigation'
import {card,live} from '@/library'
import {Detail} from '../../detail'

export const dynamic='force-dynamic'
export default async function SongPage({params}:{params:Promise<{slug:string}>}) {
  const [song]=await live((await params).slug)
  if(!song) notFound()
  return <Detail song={card(song)}/>
}
