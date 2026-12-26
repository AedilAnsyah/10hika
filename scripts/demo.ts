import { getPayload } from 'payload'
import config from '../src/payload.config'

if (process.env.NODE_ENV === 'production' || !['localhost','127.0.0.1'].includes(new URL(process.env.DATABASE_URI!).hostname)) throw Error('Local demo only')
const db = await getPayload({ config })
const tracks = [
  ['dance-hall','ダンスホール','Dance Hall','dawn','x2rvSf0STBM','The kettle has just clicked off. I put this on while I wait for the tea to steep and end up dancing in socks on the kitchen tiles.'],
  ['ao-to-natsu','青と夏','Ao to Natsu','blue-sky','m34DPnRUfMU','I keep this one for the first properly hot afternoon of the year. It brings back the thrill of leaving school with a whole summer in front of me.'],
  ['lady','LADY','Lady','golden-hour','DdF-u3fe5pg','There’s a longer way home that runs beside the river. When the light hits the water sideways, I take that turn and put LADY on.'],
  ['chikyugi','地球儀','Chikyūgi','twilight','flz-1Z5gClI','I like to listen just as the windows across the street start lighting up. The piano leaves enough room to hear the last few birds outside.'],
  ['tsuki-wo-miteita','月を見ていた','Tsuki wo Miteita','midnight','1kUZ0LoUELI','On the last train, the dark glass turns into a mirror. This is the song I want in my headphones for those few stops before home.'],
]
try {
  const bySlug = (slug:string) => ({ slug:{ equals:slug } })
  async function artist(slug:string,name:string,romaji:string) {
    return (await db.find({collection:'artists',where:bySlug(slug)})).docs[0] ??
      await db.create({collection:'artists',data:{slug,name,romaji}})
  }
  const kenshi = await artist('kenshi-yonezu','米津玄師','Kenshi Yonezu')
  const mrs = await artist('mrs-green-apple','Mrs. GREEN APPLE','Mrs. GREEN APPLE')
  const album = (await db.find({collection:'albums',where:bySlug('lost-corner')})).docs[0] ??
    await db.create({collection:'albums',data:{slug:'lost-corner',title:'LOST CORNER',artists:[kenshi.id],releaseDate:'2024-08-21'}})
  for (const [i,[slug,title,romaji,theme,video,recommendation]] of tracks.entries()) {
    if ((await db.count({collection:'songs',where:bySlug(slug)})).totalDocs) continue
    const sky = (await db.find({collection:'sky-collections',where:bySlug(theme)})).docs[0]
    if (!sky) throw Error('Run npm run db:seed first')
    await db.create({collection:'songs',draft:false,data:{slug,title,romaji,recommendation,skies:[sky.id],
      artists:[i<2?mrs.id:kenshi.id],album:i<2?null:album.id,url:'https://www.youtube.com/watch?v='+video,_status:'published'}})
  }
  const tags = [['Playful','Pop'],['Bright','Rock'],['Warm','Pop'],['Reflective','Ballad'],['Reflective','Rock']]
  for(const [i,[slug,,, ,video,recommendation]] of tracks.entries()){
    const song=(await db.find({collection:'songs',where:bySlug(slug),draft:true,depth:0})).docs[0]
    if(song?._status==='published' && !song.mood && !song.genre && song.recommendation===recommendation && song.url.endsWith(video)){
      await db.update({collection:'songs',id:song.id,data:{mood:tags[i][0],genre:tags[i][1]}})
    }
  }
  const letters = [
    ['last-train','Last train, window seat','tsuki-wo-miteita','The seat across from me is empty. In the window, someone wearing my coat is looking straight back.',
    'I used to measure the ride home in stops. These days I measure it in songs. There’s time for one between the bridge and the river bend, two if the train waits at the crossing.',
    'Some nights I leave my headphones on after the music ends.',
    'Tonight I noticed the woman two seats down tapping a rhythm on the handle of her umbrella. For a few seconds, we were keeping the same time.'],
    ['summer-in-blue','A summer in blue','ao-to-natsu','I found an old ticket in a paperback. The print had faded, but I knew exactly where we went.',
    'We took the slow train to the beach because the express didn’t stop near the little shop that sold lemon ice. You bought two spoons and we shared the cup on the platform.',
    'I remember the blue of the plastic spoon better than the blue of the sea.',
    'When I hear the guitars in Ao to Natsu I can feel that train pulling in again. I put the ticket back between the same two pages.'],
    ['long-way-home','The long way home','lady','There are two turns I can take after work. One saves me twelve minutes. The other follows the water.',
    'Today I took the river path. Near the first bridge, a man in a white shirt was carefully balancing a birthday cake on his bicycle. We walked together for half a song.',
    'At the crossing, he turned left. I stayed by the river.',
    'I played LADY again before I reached the next bridge. By then every kitchen window on the opposite bank had turned gold.'],
  ]
  for (const [slug,title,track,excerpt,first,quote,last] of letters) {
    if ((await db.count({collection:'journal',where:bySlug(slug)})).totalDocs) continue
    const song=(await db.find({collection:'songs',where:bySlug(track)})).docs[0]
    if(!song || song._status!=='published') continue
    await db.create({collection:'journal',draft:false,data:{slug,title,excerpt,author:'10hika',_status:'published',
      relatedSongs:[song.id],body:[{kind:'paragraph',text:first},{kind:'quote',text:quote},{kind:'paragraph',text:last}]}})
  }
  console.log('Demo ready')
} finally { await db.destroy() }
