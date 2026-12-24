self.addEventListener('fetch',e=>{
  if(e.request.method!=='POST'||new URL(e.request.url).pathname!=='/share')return;
  e.respondWith((async()=>{
    const d=await e.request.formData(),c=await caches.open('share');
    await c.delete('/shared-text');await c.delete('/shared-file');
    const text=[d.get('text'),d.get('url')].filter(Boolean).join('\n'),f=d.get('files');
    if(text)await c.put('/shared-text',new Response(text));
    if(f&&f.size)await c.put('/shared-file',new Response(f,{headers:{'content-type':f.type,'x-name':encodeURIComponent(f.name)}}));
    return Response.redirect('/',303);
  })());
});
