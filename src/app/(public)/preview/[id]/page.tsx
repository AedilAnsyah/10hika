import {headers} from 'next/headers'
import {notFound} from 'next/navigation'
import {card,database} from '@/library'
import {Detail} from '../../detail'

export default async function Preview({params}:{params:Promise<{id:string}>}) {
  const db=await database()
  const {user}=await db.auth({headers:await headers()})
  const {id}=await params
  if(user?.role!=='owner' || !/^\d+$/.test(id)) notFound()
  const song=await db.findByID({collection:'songs',id,user,overrideAccess:false,draft:true,depth:1,disableErrors:true})
  if(!song) notFound()
  return <Detail song={card(song,true)} preview={song.id}/>
}
