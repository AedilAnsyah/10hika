import Link from 'next/link'
import Image from 'next/image'
import type {Card} from '@/library'

export function Detail({song,preview}:{song:Card,preview?:number}) {
  return <main>
    <Link className="back" href={preview ? '/studio/collections/songs/'+preview : '/discover'}>← {preview?'Draft preview · Back to Studio':'All songs'}</Link>
    <article>
      <figure>
        <Image unoptimized priority width={800} height={800} src={song.artwork || song.scene} alt={song.alt || ''}/>
        {song.credit && <figcaption>{song.credit}</figcaption>}
      </figure>
      <div>
        <small>{song.skies[0] && <Link href={'/sky/'+song.skies[0]}>{song.sky} ↗</Link>}</small>
        <h1 lang="ja">{song.title}</h1>
        {song.romaji && song.romaji.toLowerCase()!==song.title.toLowerCase() && <em>{song.romaji}</em>}
        <p className="credits">{song.profiles.map(a=><Link key={a.slug} href={'/artists/'+a.slug}>{a.name}</Link>)}
          {song.albumSlug && <Link href={'/albums/'+song.albumSlug}>{song.album}</Link>}</p>
        <p className="note">{song.note}</p>
        {song.url && <a className="cta" href={song.url} target="_blank" rel="noopener noreferrer">Open on {song.url.includes('spotify.com')?'Spotify':'YouTube'} ↗</a>}
      </div>
    </article>
  </main>
}
