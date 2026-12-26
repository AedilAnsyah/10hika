import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'

// Bootstrap a temporary Owner only on the disposable CI service.
assert.equal(process.env.GITHUB_ACTIONS, 'true')
assert.equal(process.env.DATABASE_URI, 'postgresql://tenhika:ci-only@127.0.0.1:55432/tenhika')
const base = 'http://127.0.0.1:3000'
assert.equal(process.env.NEXT_PUBLIC_SITE_URL, base)
let server
try {
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '3000'], { stdio: 'inherit' })
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(base)).ok) break } catch {}
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  const studio = await fetch(base + '/studio', { redirect: 'manual' })
  assert.match(studio.headers.get('location') ?? await studio.text(), /create-first-user/)
  const email = 'owner@example.test'
  const loginPassword = randomBytes(24).toString('base64url')
  const post = (path, data) => fetch(base + '/api/' + path, {
    method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: JSON.stringify(data),
  })
  const first = await post('users/first-register', { email, password: loginPassword, displayName: 'Test Owner' })
  assert.ok(first.ok, 'Owner bootstrap: ' + first.status)
  const login = await post('users/login', { email, password: loginPassword })
  assert.ok(login.ok, 'Owner login: ' + login.status)
  const cookie = login.headers.get('set-cookie')?.split(';')[0]
  assert.ok(cookie)
  const sessionHeaders = { cookie, 'sec-fetch-site': 'same-origin' }
  const authed = await fetch(base + '/studio', { headers: sessionHeaders })
  assert.ok(authed.ok && authed.url.endsWith('/studio') && !(await authed.text()).includes('NEXT_REDIRECT;replace;/studio/login'))
  const anonymous = await fetch(base + '/studio', { redirect: 'manual' })
  assert.match(anonymous.headers.get('location') ?? await anonymous.text(), /\/studio\/login/)
  const read = await fetch(base + '/api/sky-collections?limit=10')
  assert.equal((await read.json()).totalDocs, 5)
  for (const endpoint of ['users', 'media']) {
    const denied = await fetch(base + '/api/' + endpoint)
    assert.ok([401, 403].includes(denied.status), endpoint + ': ' + denied.status)
  }
  const form = new FormData()
  form.set('_payload', JSON.stringify({ alt: 'Test sky', rights: 'owned', rightsNote: 'Local integration test' }))
  form.set('file', new Blob([await readFile('public/sky-blue-sky.jpg')], { type: 'image/jpeg' }), 'test.jpg')
  const uploaded = await fetch(base + '/api/media', { method: 'POST', headers: { cookie, origin: base }, body: form })
  assert.ok(uploaded.ok, 'Owner upload: ' + uploaded.status)
  const { doc } = await uploaded.json()
  assert.match(doc.filename, /\.webp$/)
  const privateFile = new URL(doc.url, base)
  const ownerFile = await fetch(privateFile, { headers: { cookie, origin: base } })
  assert.equal(ownerFile.status, 200)
  assert.equal(ownerFile.headers.get('content-type'), 'image/webp')
  assert.ok([401, 403, 404].includes((await fetch(privateFile)).status))
  console.log('Fresh migration, seed, first Owner, login, anonymous access and private WebP upload checks passed.')
  const send = async (path,data,method='POST')=>{
    const res=await fetch(base+'/api/'+path,{method,headers:{cookie,origin:base,'content-type':'application/json'},body:JSON.stringify(data)})
    console.log(method,path,res.status); const json=await res.json()
    if(!res.ok) throw Error(JSON.stringify(json))
    return json.doc
  }
  const artist=await send('artists',{name:'Test',slug:'test'})
  const partial=await send('songs?draft=true',{title:'Partial',_status:'draft'})
  const publish=await fetch(base+'/api/songs/'+partial.id,{method:'PATCH',headers:{cookie,origin:base,'content-type':'application/json'},body:JSON.stringify({_status:'published'})})
  assert.ok(!publish.ok)
  const data={title:'TestLive',artists:[artist.id],skies:[1],cover:doc.id,url:'https://youtu.be/DdF-u3fe5pg',slug:'test',recommendation:'hello',_status:'published'}
  const song=await send('songs',data)
  const journal=await send('journal?draft=true',{title:'Private letter',slug:'my-letter',_status:'draft'})
  const desk=await (await fetch(base+'/studio',{headers:sessionHeaders})).text()
  assert.ok(desk.includes('Tambah lagu') && desk.includes('Private letter'),'Dashboard and recent draft')
  const url=base+'/preview/journal/'+journal.id
  assert.equal((await fetch(url)).status,404)
  assert.equal((await fetch(base+'/journal/my-letter')).status,404)
  const draft=await fetch(url,{headers:sessionHeaders})
  assert.ok((await draft.text()).includes('Private letter'),'Owner preview')
  await send('journal/'+journal.id,{_status:'published',author:'Tester',cover:doc.id,excerpt:'Opening',relatedSongs:[song.id],body:[{kind:'quote',text:'My quotation'}]},'PATCH')
  const letter=await (await fetch(base+'/journal/my-letter')).text()
  assert.ok(letter.includes('My quotation') && letter.includes('/songs/test'),'Published letter with song')
  assert.equal((await fetch(base+'/art/journal/my-letter')).status,200)
  assert.equal((await fetch(base+'/artists/test')).status,200)
  const page=()=>fetch(base+'/songs/test')
  assert.match(await (await page()).text(),/TestLive/)
  assert.equal((await fetch(base+'/art/test')).status,200)
  await send('songs/'+song.id+'?draft=true',{title:'ChangedDraft',_status:'draft'},'PATCH')
  assert.match(await (await page()).text(),/TestLive/)
  const preview=await fetch(base+'/preview/'+song.id,{headers:sessionHeaders})
  assert.match(preview.headers.get('cache-control'),/no-store/)
  assert.match(await preview.text(),/ChangedDraft/)
  assert.equal((await fetch(base+'/preview/'+song.id)).status,404)
  await send('songs/'+song.id,{_status:'published',title:'ChangedDraft'},'PATCH')
  assert.match(await (await page()).text(),/ChangedDraft/)
  await send('songs/'+song.id,{_status:'draft'},'PATCH')
  assert.equal((await page()).status,404)
  assert.equal((await fetch(base+'/art/test')).status,404)
  assert.ok(!(await (await fetch(base+'/journal/my-letter')).text()).includes('/songs/test'))
  assert.equal((await fetch(base+'/artists/test')).status,404)
  await send('journal/'+journal.id,{_status:'draft'},'PATCH')
  assert.equal((await fetch(base+'/journal/my-letter')).status,404)
  assert.equal((await fetch(base+'/art/journal/my-letter')).status,404)
  console.log('Studio, Journal and public relations passed')
  console.log('Song lifecycle passed')
} finally {
  server?.kill()
}

