import {Directory} from '../directory'
export const dynamic='force-dynamic'
export const metadata={title:'Artists'}
export default async function Page(){
  return <Directory kind="artists" />
}
