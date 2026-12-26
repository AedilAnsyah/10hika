import {Directory} from '../../directory'
export const dynamic='force-dynamic'
export const metadata={title:'Artists'}
export default async function Page({params}:{params:Promise<{slug:string}>}){
  return <Directory kind="artists" slug={(await params).slug}/>
}
