'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {Theme} from './shelf'

export function Header(){
  const path=usePathname()
  return <header><Link href="/" aria-label="10hika">10<i>hika</i></Link>
    <nav>{[['/','Home'],['/discover','Discover'],['/sky','Sky Explorer'],['/journal','Journal']].map(([url,name])=>
      <Link key={url} href={url} aria-current={path===url||path.startsWith(url+'/')?'page':undefined}>{name}</Link>)}</nav>
    <Theme/></header>
}
