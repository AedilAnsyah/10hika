import {notFound} from 'next/navigation'
import {letters} from '@/library'
import {Letter} from '../letter'
export const dynamic='force-dynamic'
export default async function Article({params}:{params:Promise<{slug:string}>}){
  const [entry]=await letters((await params).slug)
  if(!entry)notFound()
  return <Letter entry={entry}/>
}
