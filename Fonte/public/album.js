'use strict';
const imageFrame=(p,aspect='round',label='',prefix='')=>{
  const x=Number(p.x),y=Number(p.y),z=Number(p.z);
  const src=esc(localSrc(p.src));
  return '<span class="frame '+aspect+' '+prefix+(p.horizontal?' horizontal':' vertical')+'" style="--px:'+x+'%;--py:'+y+'%;--magnify:'+z+';--pushx:'+((50-x)*Math.max(0,z-1))+'%;--pushy:'+((50-y)*Math.max(0,z-1))+'%">'+
   '<img class="haze" aria-hidden="true" alt="" src="'+src+'"><img class="focus" alt="'+esc(label)+'" src="'+src+'"></span>';
};
const longDate=date=>new Date(date+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});
function personal(text,c){return text.replaceAll('{data}',longDate(c.date)).replaceAll('{natal}',c.ordinal+'º Natal').replaceAll('{para}',c.to).replaceAll('{de}',c.from)}

const voucherImages={
  moda:{src:'assets/vale-moda.webp',label:'Sacola de compras, blusa e bolsa'},
  lanche:{src:'assets/vale-lanche.webp',label:'Hambúrguer com batatas fritas'},
  salao:{src:'assets/vale-salao.webp',label:'Salão de beleza'}
};
function voucherButton(g){
  const art=voucherImages[g.art];
  return '<button class="view-photo" aria-label="Ampliar foto do vale"><span class="frame wide"><img class="voucher-art" src="'+esc(g.imageSrc||art.src)+'" alt="'+esc(art.label)+'"></span></button>';
}
function albumOrder(config){
  const pics=config.moments.map(m=>m.pic);
  for(const n of [...config.galleryExtras,...config.picks])if(!pics.includes(n))pics.push(n);
  return pics;
}

// Fragmento do convite fica no navegador. Somente chamadas à API do próprio site recebem a chave.
const linkHash=(()=>{try{return window.parent.location.hash.slice(1)||location.hash.slice(1)}catch{return location.hash.slice(1)}})();
const viaLink=/^(?:[a-f0-9]{48})$/.test(linkHash);
const readHeaders=()=>viaLink?{'x-convite':linkHash}:{};
const mediaCache=new Map();
const localSrc=src=>mediaCache.get(src)||src.replace(/^assets\/(wm\d+)\.webp$/,'/api/foto/$1');
const introSong='assets/noite-v6.bin';
async function prepareSong(invite){
 if(mediaCache.has(introSong))return;
 const resp=await fetch(introSong,{signal:AbortSignal.timeout?.(30000)});
 if(!resp.ok)throw Error('Áudio indisponível');
 const raw=await resp.arrayBuffer(), bytes=new TextEncoder();
 const seed=await crypto.subtle.importKey('raw',bytes.encode(invite),'HKDF',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:bytes.encode('natal-wm-audio-v1'),info:bytes.encode('convite')},seed,{name:'AES-GCM',length:256},false,['decrypt']);
 const audio=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},key,raw.slice(12));
 mediaCache.set(introSong,URL.createObjectURL(new Blob([audio],{type:'audio/mpeg'})));
}
// Convites já carregados podem receber os dados anteriores durante a atualização.
function prepareVouchers(config){
  const treePics=new Set(config.moments.map(m=>m.pic));
  config.galleryExtras??=config.gifts.map(g=>g.pic).filter(n=>Number.isInteger(n)&&!treePics.has(n));
  const themes=['moda','lanche','salao'];
  config.gifts=config.gifts.map(({title,highlight,text,art},i)=>({
    title,highlight:highlight??'',text,art:themes.includes(art)?art:themes[i]
  }));
}
async function readTree(){
  if(!viaLink)throw Error('convite');
  const res=await fetch('/api/arvore?v=wm12',{cache:'no-store',headers:readHeaders()});
  if(!res.ok)throw Error(res.status===403?'convite':'tente');
  const saved=await res.json();
  const needsSong=saved.data.playlist.some(t=>t.url===introSong);
  const background=needsSong?prepareSong(linkHash).catch(()=>{}):Promise.resolve();
  const tree=saved.data;
  prepareVouchers(tree);
  const media=tree.photos.filter(o=>o.src);
  const queue=[...new Set(media.map(o=>o.src).concat(tree.playlist.map(t=>t.url)).filter(s=>s&&s!==introSong&&!s.startsWith('https:')))];
  const preload=async()=>{while(queue.length){
    const src=queue.shift();if(mediaCache.has(src))continue;
    const get=async()=>{const response=await fetch(localSrc(src),{headers:readHeaders(),cache:'no-store'});if(!response.ok)throw Error('tente');return URL.createObjectURL(await response.blob())};
    const object=await get().catch(get);
    mediaCache.set(src,object);
  }};
  const ready=Promise.all(Array.from({length:5},preload));
  const wire=()=>{for(const file of media)file.src=localSrc(file.src);
    tree.playlist.forEach(t=>t.url=localSrc(t.url));
  };
  await Promise.all([ready,background]);wire();
  return saved;
}
