'use client'
import {useSearchParams} from 'next/navigation'
import type {Card} from '@/library'
import {Grid} from '../grid'

const normalize=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').trim()
export function Filters({songs,skies}:{songs:Card[],skies:string[][]}){
  const params=useSearchParams()
  const value=(k:string)=>params.get(k)||''
  function change(key:string,val:string){
    const next=new URLSearchParams(params.toString())
    if(key!=='page')next.delete('page')
    if(val)next.set(key,val)
    else next.delete(key)
    const url='/discover'+(next.size?'?'+next:'')
    if(key==='q'&&value('q'))window.history.replaceState(null,'',url)
    else window.history.pushState(null,'',url)
  }
  const results=songs.filter(s=>
    (!value('sky')||s.skies.includes(value('sky'))) &&
    (!value('mood')||s.mood===value('mood')) &&
    (!value('genre')||s.genre===value('genre')) &&
    normalize([s.title,s.romaji,s.artists,...s.profiles.map(a=>a.original),s.album].join(' ')).includes(normalize(value('q'))))
  const pages=Math.ceil(results.length/15)
  const page=Math.max(1,Math.min(pages,parseInt(value('page'),10)||1))
  const tags=(key:'genre'|'mood')=>Array.from(new Set(songs.flatMap(s=>s[key]?[s[key]]:[]))).sort().map(t=>[t,t])
  const select=(key:string,label:string,list:string[][])=><select aria-label={key} value={value(key)} onChange={e=>change(key,e.target.value)}>
    <option value="">{label}</option>{list.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
  return <>
    <div role="search" className="tools">
      <input type="search" aria-label="Search songs" placeholder="Title, romaji, or artist" value={value('q')} onChange={e=>change('q',e.target.value)}/>
      {select('sky','All skies',skies)}{select('mood','All moods',tags('mood'))}{select('genre','All genres',tags('genre'))}
      <button onClick={()=>window.history.pushState(null,'','/discover')}>Clear filters</button>
    </div>
    <p aria-live="polite">{results.length?results.length+(results.length===1?' song':' songs'):'No matches. Try removing a filter.'}</p>
    <Grid songs={results.slice((page-1)*15,page*15)}/>
    {pages>1&&<div className="pagination"><button disabled={page===1} onClick={()=>change('page',String(page-1))}>Previous</button>
      {page} / {pages}<button disabled={page===pages} onClick={()=>change('page',String(page+1))}>Next</button></div>}
  </>
}
