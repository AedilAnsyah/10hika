import {getPayload} from 'payload'
import config from '@payload-config'
import type {Song} from './payload-types'
import {canonical} from './catalog'

export const database = () => getPayload({config})

// Studio REST is private. Public reads select the live table only, never versions.
export async function live(slug?:string) {
  const db = await database()
  return (await db.find({collection:'songs',draft:false,depth:1,
    where:{_status:{equals:'published'},...(slug ? {slug:{equals:slug}} : {})},
    sort:'-updatedAt',pagination:false,
  })).docs
}

export function card(song:Song,preview=false) {
  const sky = song.skies?.find(s=>typeof s==='object' && s.active)
  const cover = typeof song.cover==='object' ? song.cover : null
  return {
    slug:song.slug, title:song.title || 'Untitled', romaji:song.romaji,
    artists:song.artists?.map(a=>typeof a==='object'?a.romaji || a.name:'').join(', '),
    profiles:song.artists?.flatMap(a=>typeof a==='object'?[{slug:a.slug,name:a.romaji||a.name,original:a.name}]:[]) || [],
    albumSlug:typeof song.album==='object'?song.album?.slug:null,
    mood:song.mood,genre:song.genre,
    skies:song.skies?.flatMap(s=>typeof s==='object'&&s.active?[s.slug]:[]) || [],
    album:typeof song.album==='object' ? song.album?.title : null,
    sky:typeof sky==='object' ? sky.name : '', order:typeof sky==='object'?sky.sortOrder:99,
    scene:'/sky-'+(typeof sky==='object'?sky.theme:'blue-sky')+'.jpg',
    artwork:cover?.filename ? (preview?'/api/media/file/'+encodeURIComponent(cover.filename):'/art/'+song.slug) : null,
    alt:cover?.alt,credit:cover?.credit,
    note:song.recommendation, url:canonical(song.url || ''),
  }
}
export type Card = ReturnType<typeof card>

export async function skies(){
  const db=await database()
  return (await db.find({collection:'sky-collections',overrideAccess:false,depth:0,sort:'sortOrder',pagination:false})).docs
}
export async function letters(slug?:string){
  const db=await database()
  return (await db.find({collection:'journal',draft:false,depth:1,sort:'-createdAt',pagination:false,
    where:{_status:{equals:'published'},...(slug?{slug:{equals:slug}}:{})}})).docs
}
