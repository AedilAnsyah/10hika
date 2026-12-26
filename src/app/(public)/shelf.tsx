'use client'
import {Grid} from './grid'
import {useState} from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type {Card} from '@/library'

export function Theme() {
  return <button className="theme" aria-label="Switch color theme" onClick={()=>{
    const root=document.documentElement
    const dark=getComputedStyle(root).colorScheme==='dark'
    root.dataset.theme=dark?'light':'dark'
    try {localStorage.setItem('10hika-theme',root.dataset.theme)} catch {}
  }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/></svg></button>
}

export function Shelf({songs}:{songs:Card[]}) {
  const [index,setIndex]=useState(Math.max(0,songs.findIndex(s=>s.order===2)))
  const [query,setQuery]=useState('')
  const song=songs[index] || songs[0]
  const results=songs.filter(s=>[s.title,s.romaji,s.artists,s.sky,s.album].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <section className="hero">
      <Image key={song.scene} src={song.scene} alt="" fill priority unoptimized/>
      <div className="copy">
        <small>Japanese music journal</small>
        <h1>Every sky has<br/><em>a song.</em></h1>
      </div>
      <div className="controls">
        <Link aria-live="polite" href={'/songs/'+song.slug}><small>{song.sky}</small>
          <strong>{song.title} · {song.artists} ↗</strong>
        </Link>
        <button aria-label="Previous song" onClick={()=>setIndex((index+songs.length-1)%songs.length)}>←</button>
        <button aria-label="Next song" onClick={()=>setIndex((index+1)%songs.length)}>→</button>
      </div>
    </section>
    <section id="songs">
      <div className="heading"><h2><Link href="/discover">Discover ↗</Link></h2>
        <input type="search" aria-label="Search songs" placeholder="Title, artist or sky" value={query} onChange={e=>setQuery(e.target.value)}/>
      </div>
      <Grid songs={results}/>
      {!results.length && <p>No songs found. <button onClick={()=>setQuery('')}>Clear search</button></p>}
    </section>
  </>
}

