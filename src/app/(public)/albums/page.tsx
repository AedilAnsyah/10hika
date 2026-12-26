import {Directory} from '../directory'
export const dynamic='force-dynamic'
export const metadata={title:'Albums'}
export default async function Page(){
  return <Directory kind="albums" />
}
