'use strict'
const $=s=>document.querySelector(s), msg=t=>$('#message').textContent=t
const library=[], footer=$('footer')
let db,tab=0,current,player,url,request=0,album='',page='',queue=[]
const artwork=i=>i.art?'data:image/jpeg;base64,'+i.art:'record.webp'
const title=i=>i.track||i.name
const albumName=i=>i.album||'Ohne Album'
function route(){
 page=['musikplayer','verlauf'].includes(location.hash.slice(1))?location.hash.slice(1):'downloads'
 document.querySelectorAll('#menu a').forEach(a=>a.classList.toggle('selected',a.hash==='#'+page))
 $('#hero').hidden=page!=='downloads'
 $('#albums').hidden=page!=='musikplayer'
 $('#add').hidden=page!=='musikplayer'
 $('#heading').textContent=({musikplayer:'Meine Musik',verlauf:'Verlauf',downloads:'Meine Downloads'})[page]
 tab=0;album='';$('#search').value=''
 render()
 window.scrollTo(0,0)
}
function stage(){
 const i=current||filtered()[0]||library[0]
 $('#stage').hidden=page!=='musikplayer'||!i
 if(!i||page!=='musikplayer')return
 $('#backdrop').src=$('#cover').src=artwork(i)
 $('#now').textContent=title(i);$('#artist').textContent=i.artist||albumName(i)
 $('#bigPlay').textContent=player&&!player.paused?'Ⅱ':'▶'
}
const open=indexedDB.open('md-web-library',1)
open.onupgradeneeded=()=>['songs','media'].forEach(k=>open.result.createObjectStore(k))
open.onerror=()=>msg('Lokaler Speicher ist nicht verfügbar.')
open.onsuccess=async()=>{
 db=open.result
 library.push(...(await read('songs')).sort((a,b)=>b.time-a.time))
 render()
}
function read(store,id){
 return new Promise((ok,fail)=>{
 const s=db.transaction(store).objectStore(store),r=id?s.get(id):s.getAll()
 r.onsuccess=()=>ok(r.result)
 r.onerror=()=>fail(r.error)
 })
}
function commit(item,blob,remove=false){
 return new Promise((ok,fail)=>{
 const tx=db.transaction(['songs','media'],'readwrite')
 tx.oncomplete=ok
 tx.onabort=()=>fail(tx.error)
 const s=tx.objectStore('songs'),m=tx.objectStore('media')
 if(remove){s.delete(item.id);m.delete(item.id)}
 else if(blob){s.add(item,item.id);m.add(blob,item.id)}
 else s.put(item,item.id)
 })
}
function filtered(){
 const query=$('#search').value.toLowerCase()
 return library.filter(i=>(tab===0||(tab===1?i.liked:tab===2?i.video:!album||albumName(i)===album))&&[i.name,i.track,i.album,i.artist].some(s=>s&&s.toLowerCase().includes(query)))
}
function el(tag,text,cls){
 const e=document.createElement(tag)
 e.textContent=text||''
 e.className=cls||''
 return e
}
function button(label,title,fn){
 const b=el('button',label)
 b.setAttribute('aria-label',title)
 b.onclick=fn
 return b
}
async function like(item){
 if(!item)return
 item.liked=!item.liked
 try{await commit(item)}catch{item.liked=!item.liked;msg('Speichern fehlgeschlagen.')}
 render()
}
function heart(b,i){
 b.textContent=i.liked?'♥':'♡'
 b.classList.toggle('liked',i.liked)
 b.setAttribute('aria-pressed',String(i.liked))
}
function render(){
 const list=$('#list'),items=filtered()
 list.replaceChildren()
 stage()
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)))
 $('#total').textContent=library.length+' · '+(library.reduce((n,i)=>n+i.size,0)/1e6).toFixed(1)+' MB'
 if(current)heart($('#like'),current)
 if(!items.length)list.append(el('p',library.length?'Keine Treffer.':'Importiere Musik oder Videos für die Offline-Wiedergabe.'))
 if(tab===3){
 if(!album){
 const albums=new Map()
 for(const i of items)albums.set(albumName(i),(albums.get(albumName(i))||0)+1)
 for(const [name,n] of albums){
 const b=button(name+' · '+n+'  ›',name,()=>{album=name;render()})
 b.className='group';list.append(b)
 }
 return
 }
 list.append(button('‹ Alle Alben','Alle Alben',()=>{album='';render()}))
 }
 for(const i of items){
 const row=el('div','','row'),img=el('img'),song=button('','Abspielen '+i.name,()=>play(i))
 img.src=artwork(i);img.alt='';img.loading='lazy';img.onclick=()=>play(i)
 song.className='song'+(current===i?' active':'')
 song.append(el('span',title(i)),el('small',(page==='verlauf'?new Date(i.time).toLocaleDateString('de-DE'):i.artist||(i.video?'Video':'Audio'))+' · '+(i.size/1e6).toFixed(1)+' MB'))
 const fav=button('','Favorit',()=>like(i));heart(fav,i)
 row.append(img,song,fav,button('↓','Kopie speichern',async()=>{
 const a=el('a');a.download=i.name;a.href=URL.createObjectURL(await read('media',i.id))
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }),button('×','Löschen',async()=>{
 if(!confirm('Lokale Kopie von „'+i.name+'“ löschen?'))return
 await commit(i,null,true)
 if(i===current)stopPlayer()
 library.splice(library.indexOf(i),1);render()
 }))
 list.append(row)
 }
}
function stopPlayer(){
 request++
 if(player){player.pause();player.removeAttribute('src');player.load();player.hidden=true}
 if(url)URL.revokeObjectURL(url)
 footer.hidden=true;current=null;player=null;document.body.classList.remove('film')
}
async function play(i,keep=false){
 if(!keep)queue=filtered().map(x=>x.id)
 if(!i)return
 stopPlayer()
 const turn=request,blob=await read('media',i.id)
 if(turn!==request||!blob)return
 current=i
 player=$(i.video?'video':'audio')
 document.body.classList.toggle('film',i.video)
 footer.hidden=false;player.hidden=false
 $('#title').textContent=title(i)
 player.onplay=stage;player.onpause=stage
 player.src=url=URL.createObjectURL(blob)
 player.onended=()=>step(1,true)
 if('mediaSession' in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:i.name,artwork:[{src:'icon.png',sizes:'512x512',type:'image/png'}]})
 player.play().catch(()=>{if(turn===request)msg('Bitte Play drücken oder das Dateiformat prüfen.')})
 render()
}
function step(d,auto=false){
 const ids=new Set(queue)
 let items=library.filter(i=>ids.has(i.id))
 if(!items.includes(current))items=library
 const n=items.indexOf(current)+d
 if(!auto||n<items.length)play(items[(n+items.length)%items.length],true)
}
async function save(blob,name,videoId){
 if(!blob.size||blob.size>256*1024*1024)throw Error('Bitte Dateien bis 256 MB verwenden.')
 const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('')
 if(library.some(i=>i.id===id))throw Error('Schon gespeichert.')
 const probe=el(blob.type.startsWith('audio/')?'audio':'video'),src=URL.createObjectURL(blob)
 try{
 await new Promise((ok,fail)=>{
 const reject=()=>fail(Error('Keine abspielbare Mediendatei.'))
 const timer=setTimeout(reject,15000)
 probe.onloadedmetadata=()=>{clearTimeout(timer);Number.isFinite(probe.duration)&&probe.duration>0?ok():reject()}
 probe.onerror=()=>{clearTimeout(timer);reject()}
 probe.preload='metadata';probe.src=src
 })
 const item={id,name,videoId,size:blob.size,video:probe.videoWidth>0||blob.type.startsWith('video/'),liked:false,time:Date.now()}
 try{Object.assign(item,readTags(new Uint8Array(await blob.slice(0,1048576).arrayBuffer()),blob.size))}catch{}
 await commit(item,blob.slice(0,blob.size,blob.type))
 library.unshift(item);render()
 } finally{URL.revokeObjectURL(src)}
}
async function run(tasks){
 if(!db)return msg('Lokaler Speicher noch nicht bereit.')
 if($('#link').disabled)return
 const controls=[$('#pick'),$('#add'),$('#save'),$('#link'),$('#clear')]
 controls.forEach(e=>e.disabled=true)
 let n=0,error=''
 for(const task of tasks){
 msg('Speichern … '+(n+1)+' / '+tasks.length)
 try{await task();n++}catch(e){error=e.name==='QuotaExceededError'?'Zu wenig Speicher.':e.message}
 }
 msg(tasks.length===1&&error?error:n+' gespeichert. '+(tasks.length-n? (tasks.length-n)+' übersprungen. '+error:''))
 controls.forEach(e=>e.disabled=false)
 detect()
}
$('#title').onclick=()=>{location.hash='musikplayer'}
$('#coverPlay').onclick=()=>{
 if(!current)return play(filtered()[0]||library[0])
 if(player.paused)player.play().catch(()=>msg('Bitte Play unten drücken.'))
 else player.pause()
}
$('#add').onclick=$('#pick').onclick=()=>$('#files').click()
$('#files').onchange=e=>{run([...e.target.files].map(f=>()=>save(f,f.name)));e.target.value=''}
function sourceLink(value){
 const raw=value.trim().match(/https?:\/\/[^\s<>"\u200b]+/i)?.[0]||value.trim()
 const input=raw.replace(/[.,!;،。)]+$/u,'')
 let u
 try{u=new URL(/^https?:\/\//i.test(input)?input:'https://'+input)}catch{return null}
 if(u.username||u.password||u.port||!['http:','https:'].includes(u.protocol))return null
 const h=u.hostname.toLowerCase(),short=h==='youtu.be'||h==='www.youtu.be'
 if(!short&&!['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(h))return null
 u.protocol='https:'
 const parts=u.pathname.split('/').filter(Boolean)
 const v=short?parts[0]:['shorts','live','embed','v'].includes(parts[0])?parts[1]:u.searchParams.get('v')
 return {id:/^[\w-]{11}$/.test(v||'')?v:null}
}
async function loadAudio(id){
 if(library.some(i=>i.videoId===id))throw Error('Schon gespeichert.')
 msg('Ton wird geprüft …')
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),60000)
 try{
   const r=await fetch('https://media-downloader-audio-756.vercel.app/api/audio',{
     method:'POST',body:id,credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal
   })
   if(!r.ok){
     const reason=await r.text()
     if(reason==='blocked')throw Error('YouTube blockiert den Download über den Server.')
     if(reason==='busy')throw Error('Dienst ausgelastet. Bitte später erneut versuchen.')
     if(reason==='size')throw Error('Die Audiodatei ist zu groß oder ungeeignet.')
     if(r.status===422)throw Error('Für diesen Titel ist kein verfügbarer M4A-Ton abrufbar.')
     throw Error('Der Audiodienst konnte die Datei nicht laden.')
   }
   const expected=Number(r.headers.get('X-Size'))
   if(!Number.isSafeInteger(expected)||expected<=0||expected>24*1024*1024||!r.headers.get('Content-Type')?.startsWith('audio/mp4'))throw Error('Ungültige Audioantwort.')
   msg('Audio wird geladen …')
   const blob=await r.blob()
   if(blob.size!==expected)throw Error('Download unterbrochen. Bitte erneut versuchen.')
   const name=decodeURIComponent(r.headers.get('X-Track')||id).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_')
   await save(blob,name+'.m4a',id)
 }catch(e){
   if(e.name==='AbortError'||e.name==='TypeError')throw Error('Audiodienst nicht erreichbar. Bitte erneut versuchen.')
   throw e
 }finally{clearTimeout(timer)}
}
function detect(){
 const input=$('#link').value
 const source=sourceLink(input)
 $('#clear').hidden=!input
 $('#save').disabled=$('#link').disabled||!!(source&&!source.id)
 $('#save').textContent=source?'↓ Musik laden':'↓ Herunterladen'
 $('#hint').textContent=!source?'Nur eigene oder freigegebene Medien.':source.id?'YouTube · M4A über Vercel · derzeit häufig blockiert':'Nur einzelne YouTube-Titel verfügbar.'
}
$('#link').oninput=()=>{msg('');detect()}
$('#clear').onclick=()=>{$('#link').value='';detect();msg('');$('#link').focus()}
$('#download').onsubmit=e=>{
 e.preventDefault()
 detect()
 const link=$('#link').value.trim()
 const source=sourceLink(link)
 if(source){
   if(source.id)run([async()=>{await loadAudio(source.id);$('#link').value=''}])
   return
 }
 run([async()=>{
 let u;try{u=new URL(link)}catch{throw Error('Bitte einen vollständigen HTTPS-Link eingeben.')}
 if(u.protocol!=='https:'||u.username||u.password)throw Error('Direkten HTTPS-Link verwenden.')
 const r=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{throw Error('Anbieter blockiert den Zugriff oder ist offline. Alternativ Datei importieren.')})
 if(!r.ok||/html|mpegurl/i.test(r.headers.get('content-type')||''))throw Error('Direkte Mediendatei erforderlich.')
 if(+r.headers.get('content-length')>256*1024*1024)throw Error('Maximal 256 MB.')
 await save(await r.blob(),decodeURIComponent(u.pathname.split('/').pop()||'Medium'))
 $('#link').value='';detect()
 }])
}
$('#install').onclick=()=>$('#help').showModal()
$('#search').oninput=render
$('#close').onclick=()=>{stopPlayer();render()}
$('#prev').onclick=()=>step(-1)
$('#next').onclick=()=>step(1)
$('#like').onclick=()=>like(current)
document.querySelectorAll('nav button').forEach((b,i,all)=>b.onclick=()=>{
 album='';tab=i;all.forEach(x=>x.setAttribute('aria-pressed',String(b===x)));render()
})
if('mediaSession' in navigator)for(const [name,d] of [['nexttrack',1],['previoustrack',-1]]){
 try{navigator.mediaSession.setActionHandler(name,()=>step(d))}catch{}
}
window.addEventListener('hashchange',route)
window.addEventListener('pageshow',detect)
route()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>msg('Offline-Start derzeit nicht verfügbar.'))


const syn = (a) => a.reduce((s, v) => 128 * s + v, 0);
function readTags(a, size) {
  const t = {};
  if (a.length < 10 || a[0] !== 73 || a[1] !== 68 || a[2] !== 51 || ![3, 4].includes(a[3])) return t;
  const end = 10 + syn(a.subarray(6, 10));
  let p = 10;
  while (p + 10 <= Math.min(a.length, end)) {
    const id = String.fromCharCode(...a.subarray(p, p + 4));
    const len = a[3] === 4 ? syn(a.subarray(p + 4, p + 8)) : new DataView(a.buffer, a.byteOffset + p + 4).getUint32(0);
    p += 10;
    if (!len || p + len > Math.min(a.length, end)) break;
    const f = a.subarray(p, p + len);
    const key = { TIT2: "track", TALB: "album", TPE1: "artist", TCON: "genre", TDRC: "year" }[id];
    if (key && f[0] < 4) t[key] = new TextDecoder(["latin1", "utf-16", "utf-16be", "utf-8"][f[0]]).decode(f.subarray(1)).replaceAll("\0", " ").trim().slice(0, 500);
    if (id === "APIC") {
      const start = f.findIndex((v, i) => v === 255 && f[i + 1] === 216 && f[i + 2] === 255);
      if (start >= 0 && len < 512e3) {
        let binary = "";
        for (let i = start; i < f.length; i += 8192) binary += String.fromCharCode(...f.subarray(i, i + 8192));
        t.art = btoa(binary);
      }
    }
    p += len;
  }
  const b = a.subarray(end);
  if (b.length >= 4 && b[0] === 255 && (b[1] & 254) === 250) {
    t.sampleRate = [44100, 48e3, 32e3][b[2] >> 2 & 3];
    t.bitrate = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][b[2] >> 4];
    if (t.bitrate) t.duration = Math.round((size - end) * 8 / (1e3 * t.bitrate));
  }
  return t;
}
