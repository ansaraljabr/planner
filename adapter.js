// Supabase backend with the same calls the planner already makes
(()=>{
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY),urls={};
const ok=r=>{if(r.error)throw r.error;return r.data};
window.fileUrl=id=>urls[id]||'';
let signed;
function signIn(){return signed||=new Promise(async done=>{
  if((await sb.auth.getSession()).data.session)return done();
  const d=document.createElement('dialog');
  d.innerHTML='<form><label>Email<input type="email" required></label><label>Password<input type="password" required></label><p role="alert"></p><button class="main">Sign in</button></form>';
  document.body.append(d);d.oncancel=e=>e.preventDefault();d.showModal();
  d.firstChild.onsubmit=async e=>{e.preventDefault();const[m,p]=d.querySelectorAll('input');
    const{error}=await sb.auth.signInWithPassword({email:m.value,password:p.value});
    if(error)d.querySelector('p').textContent=error.message;else{d.remove();done()}};
})}
async function read(col){
  const rows=ok(await sb.from('docs').select('data').eq('col',col));
  const ids=rows.map(r=>r.data.file).filter(f=>f&&!urls[f]);
  if(ids.length)ok(await sb.storage.from('files').createSignedUrls(ids,604800)).forEach(u=>urls[u.path]=u.signedUrl);
  return{docs:rows.map(r=>({data:()=>r.data}))};
}
const db={collection:col=>({
  get:()=>read(col),
  onSnapshot(next,fail){const load=()=>read(col).then(next,fail);load();
    sb.channel(col).on('postgres_changes',{event:'*',schema:'public',table:'docs'},load).subscribe();},
  doc:id=>({
    set:async data=>ok(await sb.from('docs').upsert({col,id,data})),
    update:async patch=>{const r=ok(await sb.from('docs').select('data').match({col,id}).single());ok(await sb.from('docs').update({data:{...r.data,...patch}}).match({col,id}))},
    delete:async()=>ok(await sb.from('docs').delete().match({col,id}))
  })
})};
const assets={
  async upload(f){const id=crypto.randomUUID()+((f.name||'').match(/\.[a-z0-9]+$/i)?.[0]||'');ok(await sb.storage.from('files').upload(id,f,{contentType:f.type}));return{id}},
  delete:async id=>ok(await sb.storage.from('files').remove([id]))
};
const downloads={async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click()}};
// Content sent from WhatsApp, parked by sw.js until the person is signed in
async function takeShare(){
  const c=await caches.open('share'),t=await c.match('/shared-text'),f=await c.match('/shared-file');
  if(!t&&!f)return;
  view='saved';render();
  if(t)$('stext').value=await t.text();
  if(f){const b=await f.blob();pasted=new File([b],decodeURIComponent(f.headers.get('x-name')),{type:b.type})}
  $('smsg').textContent='Shared to Planner ('+(f?(pasted.type.startsWith('image/')?'Images':pasted.type.startsWith('video/')?'Videos':'Documents'):/https:\/\//.test($('stext').value)?'Links':'Text')+'). Select “Save to shared”.';
  await c.delete('/shared-text');await c.delete('/shared-file');
}
window.claude={async use(n){await signIn();
  if(n==='downloads')setTimeout(takeShare);
  return{db,assets,downloads,user:{id:async()=>(await sb.auth.getUser()).data.user.id}}[n];
}};
navigator.serviceWorker?.register('/sw.js');
})();
