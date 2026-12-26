import Link from 'next/link'
import type {Payload} from 'payload'
import type {User} from './payload-types'

export function Logo(){
  return <div className="studio-brand">10<i>hika</i> <span>Studio</span></div>
}
export function Icon(){return <span className="mini-brand">10<i>h</i></span>}
export function StudioLink(){return <Link className="visit" href="/" target="_blank">Lihat situs ↗</Link>}

export async function Desk({payload,user}:{payload:Payload,user:User}){
  if(user?.role!=='owner')return null
  async function drafts(collection:'songs'|'journal'){
    const {docs}=await payload.find({collection,user,overrideAccess:false,depth:0,draft:true,
      where:{_status:{equals:'draft'}},limit:4,sort:'-updatedAt'})
    return docs.map(d=>({href:'/studio/collections/'+collection+'/'+d.id,title:d.title||'Tanpa judul',
      label:collection==='songs'?'Lagu':'Jurnal',date:d.updatedAt}))
  }
  const items=(await Promise.all([drafts('songs'),drafts('journal')])).flat()
    .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4)
  return <section className="desk">
    <div className="welcome">
      <Logo/>
      <h1>Halo, {user.displayName}.</h1>
      <div className="actions">
        <Link href="/studio/collections/songs/create">＋ Tambah lagu</Link>
        <Link href="/studio/collections/journal/create">＋ Tulis artikel</Link>
        <Link href="/studio/collections/media/create">Unggah gambar ↗</Link>
      </div>
    </div>
    {items.length>0 && <div className="drafts"><h2>Lanjutkan draf</h2>
      {items.map(item=><Link href={item.href} key={item.href}><span>{item.label}</span><b>{item.title}</b>
        <time>{new Date(item.date).toLocaleDateString('id-ID',{day:'numeric',month:'short',timeZone:'Asia/Jakarta'})}</time> →</Link>)}
    </div>}
  </section>
}
