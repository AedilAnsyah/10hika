import {Directory} from '../../directory'
export const dynamic='force-dynamic'
export const metadata={title:'Albums'}
export default async function Page({params}:{params:Promise<{slug:string}>}){
  return <Directory kind="albums" slug={(await params).slug}/>
}
