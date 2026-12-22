let album,guestURL;
async function readPanel(){
 const response=await fetch('/api/admin/arvore?v=wm12',{cache:'no-store'});
 if(!response.ok)throw Error();
 const saved=await response.json();
 if(!saved.admin||!saved.invite)throw Error();
 guestURL=location.origin+'/#'+saved.invite;
 album=saved.base;
 for(const config of [album,saved.data])prepareVouchers(config);
 if([album,saved.data].some(d=>d.playlist.some(t=>t.url===introSong)))await prepareSong(saved.invite).catch(()=>{});
 return saved;
}

function extraHTML(key){
 return panel('<h2>Convite da árvore</h2><p class="hint">O link e o QR Code dão acesso às fotos e às mensagens sem login. Compartilhe só com quem deve ver a surpresa. A versão aberta pelo convite sempre mostra o último conteúdo salvo.</p><div class="exTools"><button class="primary" id="copyInvite">Copiar convite</button><a class="subtle" id="guest" target="_blank" rel="noreferrer">Ver como visitante</a></div><input id="rawURL" readonly hidden aria-label="Convite">');
}
function extraBind(key){
 $('#guest').href=guestURL;
 $('#copyInvite').onclick=async()=>{
   try{await navigator.clipboard.writeText(guestURL);notify('Link do convite copiado.')}
   catch{const f=$('#rawURL');f.value=guestURL;f.hidden=false;f.select();notify('Copie o link selecionado.')}
 };
}
async function uploadFiles(data){
 async function file(value,kind){
  if(!value?.startsWith('data:'))return value;
  const path='/api/'+kind+'/'+crypto.randomUUID(),blob=await (await fetch(value)).blob();
  const result=await fetch(path,{method:'PUT',headers:{'content-type':blob.type,'x-natal':'painel'},body:blob});
  if(!result.ok)throw Error('Não foi possível enviar o arquivo. Confira o tamanho e o formato.');
  return path;
 }
 for(const p of data.photos)p.src=await file(p.src,'foto');
 for(const track of data.playlist)track.url=await file(track.url,'som');

}
async function portable(config){
 async function resource(name,binary=false){
   if(name.startsWith('data:'))return name;
   const response=await fetch(name);if(!response.ok)throw Error(name);
   if(!binary)return response.text();
   const blob=await response.blob();
   return new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=bad;reader.readAsDataURL(blob)});
 }
 let html=await resource('cartao.html?v=wm12');
 const files=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m=>m[1]);
 let css=(await Promise.all(files.map(n=>resource(n)))).join('\n');
 const paths=[...new Set([...css.matchAll(/url\(["']?(assets\/[^"')]+)["']?\)/g)].map(m=>m[1]).concat('assets/estrela.webp'))];
 for(const path of paths){const data=await resource(path,true);css=css.split(path).join(data);html=html.split(path).join(data)}
 const used=new Set(albumOrder(config));
 const keys='id to from date ordinal year greeting signature treeIntro salutation closing finalTitle end post intro music snow lights speed colors galleryExtras gifts voucherYear letter picks playlist'.split(' ');
 const moments=config.moments.map(({pic})=>({pic}));
 const photos=config.photos.map(({x,y,z,horizontal,src},i)=>({x,y,z,horizontal,src:used.has(i)?src:''}));
 config={...Object.fromEntries(keys.map(k=>[k,config[k]])),moments,photos};
 config.gifts=await Promise.all(config.gifts.map(async g=>({...g,imageSrc:await resource(voucherImages[g.art].src,true)})));
 for(const p of photos)if(p.src)p.src=await resource(localSrc(p.src),true);
 config.playlist=config.playlist.filter(t=>!t.url.startsWith('https:')).map(({url,bpm})=>({url,bpm}));
 for(const song of config.playlist){
   if(song.url===introSong&&!mediaCache.has(introSong))await prepareSong(guestURL.split('#')[1]);
   song.url=await resource(localSrc(song.url),true);
 }
 const cfgText=JSON.stringify(config).replaceAll('<','\\u003c');
 const js=['window.NATAL='+cfgText+';'];
 for(const m of html.matchAll(/<script src="([^"]+)"><\/script>/g)){
  let s=await resource(m[1]);
  const name=m[1].split('?')[0];
  if(name==='app.js')s=s.slice(0,s.indexOf("if(preview){\n  document.body.classList.add"))+'initialize(window.NATAL);';
  if(name==='album.js')s=s.slice(0,s.indexOf('// Fragmento'))+'const localSrc=s=>s,viaLink=false;';
  js.push(s.replaceAll('</script','<\\/script'));
 }
 const licenses=await Promise.all(['assets/lora.txt','assets/fraunces.txt','assets/caveat.txt'].map(name=>resource(name)));
 html=html.replace(/<link rel="stylesheet" href="[^"]+">/g,'').replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace(/<script src="music\.js[^"]*">[\s\S]*?<script src="app\.js[^"]*"><\/script>/,()=>js.map(x=>'<script>'+x+'<\/script>').join('\n')+'<!-- '+licenses.join('\n')+' -->');
 return html;
}
