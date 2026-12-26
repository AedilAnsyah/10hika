import type {ReactNode} from 'react'
import Link from 'next/link'
import {Header} from './nav'
import './site.css'
import './pages.css'

export const metadata={title:{default:'10hika',template:'%s · 10hika'},description:'An independent Japanese music journal.',robots:{index:false,follow:false}}

export default function PublicLayout({children}:{children:ReactNode}){
  return <html lang="en" suppressHydrationWarning><body>
    <script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=localStorage.getItem('10hika-theme')||''}catch{}"}}/>
    <Header/>{children}
    <footer><span>10hika · Japanese music journal</span><Link href="/artists">Artists</Link><Link href="/albums">Albums</Link></footer>
  </body></html>
}
