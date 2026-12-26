import {Sky} from '../view'
export const dynamic='force-dynamic'
export const metadata={title:'Sky Explorer'}
export default async function Page({params}:{params:Promise<{slug:string}>}){return <Sky slug={(await params).slug}/>}
