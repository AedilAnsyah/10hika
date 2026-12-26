import {notFound} from 'next/navigation'
import {headers} from 'next/headers'
import {database} from '@/library'
import {Letter} from '../../../journal/letter'

export default async function Preview({params}:{params:Promise<{id:string}>}){
  const db=await database()
  const {user}=await db.auth({headers:await headers()})
  const {id}=await params
  if(user?.role!=='owner'||!/^\d+$/.test(id))notFound()
  const entry=await db.findByID({collection:'journal',id,user,overrideAccess:false,depth:1,draft:true,disableErrors:true})
  if(!entry)notFound()
  return <Letter entry={entry} preview/>
}
