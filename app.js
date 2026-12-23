'use strict'
const $=s=>document.querySelector(s), msg=t=>$('#message').textContent=t
const library=[], footer=$('footer')
let db,tab=0,current,player,url,request=0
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
function filtered(){return library.filter(i=>(tab===0||(tab===1?i.liked:i.video))&&i.name.toLowerCase().includes($('#search').value.toLowerCase()))}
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
 $('#total').textContent=library.length+' · '+(library.reduce((n,i)=>n+i.size,0)/1e6).toFixed(1)+' MB'
 if(current)heart($('#like'),current)
 if(!items.length)list.append(el('p',library.length?'Keine Treffer.':'Importiere Musik oder Videos für die Offline-Wiedergabe.'))
 for(const i of items){
 const row=el('div','','row'),img=el('img'),song=button('','Abspielen '+i.name,()=>play(i))
 img.src='record.webp';img.alt=''
 song.className='song'+(current===i?' active':'')
 song.append(el('span',i.name),el('small',(i.video?'Video':'Audio')+' · '+(i.size/1e6).toFixed(1)+' MB'))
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
async function play(i){
 if(!i)return
 stopPlayer()
 const turn=request,blob=await read('media',i.id)
 if(turn!==request||!blob)return
 current=i
 player=$(i.video?'video':'audio')
 document.body.classList.toggle('film',i.video)
 footer.hidden=false;player.hidden=false
 $('#title').textContent=i.name
 player.src=url=URL.createObjectURL(blob)
 player.onended=()=>step(1,true)
 if('mediaSession' in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:i.name,artwork:[{src:'icon.png',sizes:'512x512',type:'image/png'}]})
 player.play().catch(()=>{if(turn===request)msg('Bitte Play drücken oder das Dateiformat prüfen.')})
 render()
}
function step(d,auto=false){
 let items=filtered()
 if(!items.includes(current))items=library
 const n=items.indexOf(current)+d
 if(!auto||n<items.length)play(items[(n+items.length)%items.length])
}
async function save(blob,name){
 if(!blob.size||blob.size>256*1024*1024)throw Error('Bitte Dateien bis 256 MB verwenden.')
 const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('')
 if(library.some(i=>i.id===id))throw Error('Schon gespeichert.')
 const probe=el('video'),src=URL.createObjectURL(blob)
 try{
 await new Promise((ok,fail)=>{
 const reject=()=>fail(Error('Keine abspielbare Mediendatei.'))
 const timer=setTimeout(reject,15000)
 probe.onloadedmetadata=()=>{clearTimeout(timer);Number.isFinite(probe.duration)&&probe.duration>0?ok():reject()}
 probe.onerror=()=>{clearTimeout(timer);reject()}
 probe.preload='metadata';probe.src=src
 })
 const item={id,name,size:blob.size,video:probe.videoWidth>0||blob.type.startsWith('video/'),liked:false,time:Date.now()}
 await commit(item,blob)
 library.unshift(item);render()
 } finally{URL.revokeObjectURL(src)}
}
async function run(tasks){
 if(!db)return msg('Lokaler Speicher noch nicht bereit.')
 const controls=[$('#pick'),$('#download button')]
 controls.forEach(e=>e.disabled=true)
 let n=0,error=''
 for(const task of tasks){
 msg('Speichern … '+(n+1)+' / '+tasks.length)
 try{await task();n++}catch(e){error=e.name==='QuotaExceededError'?'Zu wenig Speicher.':e.message}
 }
 msg(n+' gespeichert. '+(tasks.length-n? (tasks.length-n)+' übersprungen. '+error:''))
 controls.forEach(e=>e.disabled=false)
}
$('#pick').onclick=()=>$('#files').click()
$('#files').onchange=e=>{run([...e.target.files].map(f=>()=>save(f,f.name)));e.target.value=''}
$('#download').onsubmit=e=>{
 e.preventDefault()
 const link=$('#link').value
 run([async()=>{
 const u=new URL(link)
 if(u.protocol!=='https:'||u.username||u.password)throw Error('Direkten HTTPS-Link verwenden.')
 const r=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{throw Error('Anbieter blockiert den Zugriff oder ist offline. Alternativ Datei importieren.')})
 if(!r.ok||/html|mpegurl/i.test(r.headers.get('content-type')||''))throw Error('Direkte Mediendatei erforderlich.')
 if(+r.headers.get('content-length')>256*1024*1024)throw Error('Maximal 256 MB.')
 await save(await r.blob(),decodeURIComponent(u.pathname.split('/').pop()||'Medium'))
 $('#link').value=''
 }])
}
$('#install').onclick=()=>$('#help').showModal()
$('#search').oninput=render
$('#close').onclick=()=>{stopPlayer();render()}
$('#prev').onclick=()=>step(-1)
$('#next').onclick=()=>step(1)
$('#like').onclick=()=>like(current)
document.querySelectorAll('nav button').forEach((b,i,all)=>b.onclick=()=>{
 tab=i;all.forEach(x=>x.setAttribute('aria-pressed',String(b===x)));render()
})
if('mediaSession' in navigator)for(const [name,d] of [['nexttrack',1],['previoustrack',-1]]){
 try{navigator.mediaSession.setActionHandler(name,()=>step(d))}catch{}
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>msg('Offline-Start derzeit nicht verfügbar.'))
