'use strict';
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>[...el.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const paths={
 tracks:'M9 17V5L21 2V15M9 9L21 6M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 invite:'M2 4h20v16H2ZM2 4l10 9L22 4',
 home:'M3 11 12 3 21 11M5 10V21H19V10M10 21V14H14V21',
 photos:'M3 4H21V20H3ZM3 16L9 10 16 17 19 14 21 16M16 8a1.3 1.3 0 1 0 .1 0',
 photo:'M9 6V4a3 3 0 0 1 6 0v2M8 6H16M12 6a7.8 7.8 0 1 1-.1 0M5 13q6 4 14 0',
 gift:'M2 8H22V12H2ZM4 12V21H20V12M12 8V21M12 8Q1 7 5 3T12 8Q15 0 19 3T12 8',
 letter:'M2 5H22V19H2ZM2 5L12 13 22 5',
 ending:'M12 21C7 16 2 13 2 8Q4 0 12 6Q20 0 22 8C22 13 17 16 12 21Z',
 settings:'M3 6H10M14 6H21M3 18H6M10 18H21M3 12H14M18 12H21M10 4V8H14V4ZM14 10V14H18V10ZM6 16V20H10V16Z',
 down:'M12 3V16M6 10L12 16 18 10M4 16V21H20V16',save:'M4 13 10 19 21 6',
 upload:'M4 16V21H20V16M6 9L12 3 18 9M12 3V16'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const nav=[
 ['home','Abertura','Personalize o convite e a dedicatória no envelope.'],
 ['invite','Convite','Copie o link para abrir a árvore da Myrela.'],
 ['tracks','Músicas','Escolha as músicas de fundo e a ordem de reprodução.'],
 ['photos','Fotos','Selecione uma imagem para trocar, arrastar ou ajustar o zoom. Você pode tocar nas bolinhas da árvore para abrir a foto inteira.',12],
 ['photo','Bolinhas','Escolha a foto, a cor e a posição de cada bolinha na árvore.',10],
 ['gift','Presentes','Edite a foto, o valor em destaque e a mensagem de cada vale. A validade é a mesma para os três.',3],
 ['letter','Carta','Alterne os trechos da carta com até três fotos do álbum.'],
 ['ending','Mensagem final','Essa mensagem aparece depois de abrir todas as surpresas.'],
 ['settings','Preferências','Ajuste a música, a neve e as luzes da árvore.']
];
let cfg=null,section='home',page='home',idx=0,ball=0,picture=10,giftIdx=0,revision=0,ready=false,dirty=false,busy=false,frameReady=false,updated,hideTimer,connected=false;
const main=$('main'),area=$('#editarea'),frame=$('#demo');
const digits=n=>String(n).padStart(2,'0');
const read=p=>p.split('.').reduce((o,k)=>o[k],cfg);
function write(p,v){const parts=p.split('.'),key=parts.pop();parts.reduce((o,k)=>o[k],cfg)[key]=v}
function notify(t){const a=$('#alert');a.textContent=t;a.hidden=false;clearTimeout(hideTimer);hideTimer=setTimeout(()=>a.hidden=true,4600)}
function sync(t){
  $('#couple').textContent=cfg.from+' e '+cfg.to;
  $('#sync').textContent=t||(!connected?'Sem conexão':dirty?'Alterações pendentes':updated?'Salvo às '+new Date(updated).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Manaus'}):'Versão original');
  $('#tiny').textContent=!connected?'As edições estão disponíveis para baixar.':dirty?'A prévia mostra suas edições. Salve para atualizar a árvore.':'Somente você pode editar esta árvore.';
  $('#sync').classList.toggle('change',dirty||!connected);
  $('#save').classList.toggle('changed',dirty);
  $('#save').disabled=!ready||busy||!connected;
  $$('#getFile,#downSmall').forEach(b=>b.disabled=!ready||busy);
}
function modal(title,text,action,ok){
  const d=$('#decision');$('#askTitle').innerText=title;$('#askText').innerText=text;
  $('#confirm').innerText=action;$('#cancel').onclick=()=>d.close();
  $('#confirm').onclick=()=>{d.close();ok()};d.showModal();
}
function preview(target=page,n=idx){
  page=target;idx=n;
  $$('.choices button').forEach(b=>b.classList.toggle('active',b.dataset.scene===page));
  if(!ready||!frameReady)return;
  const safe=structuredClone(cfg);safe.to=safe.to||'…';safe.from=safe.from||'…';
  if(!safe.date||!Number.isFinite(Date.parse(safe.date)))safe.date=album.date;
  safe.ordinal=safe.ordinal||2;safe.year=safe.year||2026;safe.voucherYear=safe.voucherYear||album.voucherYear;
  safe.salutation=safe.salutation||'…';
  safe.letter=safe.letter.map(t=>t.trim()||'…');
  frame.contentWindow.postMessage({kind:'wm-preview',data:safe,page,idx},location.origin);
}
function changed(){dirty=true;sync();preview()}
function resize(){
 const box=$('.preview-box');const k=Math.min((box.clientWidth-12)/390,(box.clientHeight-12)/790,1.2);
 frame.style.transform='scale('+Math.max(.1,k)+')';
}
window.addEventListener('message',event=>{
  if(event.origin===location.origin&&event.source===frame.contentWindow&&event.data?.kind==='wm-ready'){frameReady=true;preview()}
});
new ResizeObserver(resize).observe($('.preview-box'));
function input(path,label,max=80,type='text',atts=''){
 return `<label><span>${label}</span><input type="${type}" data-field="${path}" value="${esc(read(path))}" maxlength="${max}" ${atts} required></label>`;
}
function bodyField(path,label,rows=4,max=520,required=true){
 return `<label><span>${label}<small data-limit="${path}">${read(path).length}/${max}</small></span><textarea rows="${rows}" data-field="${path}" maxlength="${max}" ${required?'required':''}>${esc(read(path))}</textarea></label>`;
}
function chooseVoucher(path){
 const options=Object.entries(voucherImages).map(([id,art])=>'<option value="'+id+'" '+(read(path)===id?'selected':'')+'>'+esc(art.label)+'</option>');
 return '<label>Foto do vale<select data-field="'+path+'">'+options.join('')+'</select></label>';
}
function choose(path,label){
 return `<label>${label}<select data-field="${path}" data-number>${cfg.photos.map((p,i)=>'<option value="'+i+'" '+(read(path)===i?'selected':'')+'>Foto '+digits(i+1)+'</option>').join('')}</select></label>`;
}
function range(path,label,min,max,step){
 return `<label><span>${label}<small data-range="${path}">${Math.round(read(path)*(max<=2?100:1))}%</small></span><input type="range" data-field="${path}" min="${min}" max="${max}" step="${step}" value="${read(path)}"></label>`;
}
function toggle(path,label){return '<label class="toggle">'+label+'<input type="checkbox" data-field="'+path+'" '+(read(path)?'checked':'')+'></label>'}
function thumbs(photos){
 return '<div class="strip '+(photos?'photos':'memory')+'">'+(photos?cfg.photos:cfg.moments).map((item,i)=>{
  const p=photos?item:cfg.photos[item.pic];
  return `<button type="button" aria-label="${photos?'Foto':'Bolinha'} ${i+1}" data-num="${digits(i+1)}" class="${i===(photos?picture:ball)?'selected':''}" data-index="${i}">${imageFrame(p,photos?'square':'round')}</button>`
 }).join('')+'</div>';
}
const shortcuts='<p class="hint">Use {para} para o nome de quem recebe, {de} para o seu nome, {data} para o dia em que se conheceram e {natal} para o número do Natal. A prévia já mostra o texto final.</p>';
const upload=(multi=false)=>`<label class="inlineUpload">${icon('upload')}${multi?'Trocar várias':'Trocar foto'}<input type="file" accept="image/*" ${multi?'multiple':''}></label>`;
const panel=content=>'<section class="panel">'+content+'</section>';
const two=(a,b)=>'<div class="two">'+a+b+'</div>';
function sectionHTML(){
 if(section==='tracks')return plusHTML(section);
 if(section==='invite')return extraHTML(section);
 let e='',p='photos.'+picture+'.',m='moments.'+ball+'.',g='gifts.'+giftIdx+'.';
 if(section==='home'){
  e=panel('<h2>De quem para quem</h2>'+two(input('from','De',22),input('to','Para',22))+
   bodyField('intro','Frase do convite',3,240)+
   two(input('ordinal','Qual Natal juntos?',3,'number','min="1" max="150"'),input('year','Ano do Natal',4,'number','min="1900" max="2200"'))+
   '<div class="noteLine" id="ordinalNote"></div>')+
   panel('<h2>Ao abrir a árvore</h2>'+input('treeIntro','Frase abaixo dos nomes',120)+shortcuts);
 }else if(section==='photos'){
  const places=[...cfg.moments.map((b,i)=>b.pic===picture?'Bolinha '+(i+1):''),cfg.galleryExtras.includes(picture)?'Galeria':'',cfg.picks.includes(picture)?'Carta':''].filter(Boolean);
  e=thumbs(true)+panel('<div class="rowTitle"><h2>Foto '+digits(picture+1)+'</h2>'+upload(true)+'</div>'+
    '<div class="photoBox"><div class="crop">'+imageFrame(cfg.photos[picture],'round')+upload()+'</div><div class="sliders">'+
     range(p+'z','Zoom',.55,2,.01)+range(p+'x','Horizontal',0,100,1)+range(p+'y','Vertical',0,100,1)+
     '<button class="actionLink" id="center">Centralizar</button></div></div>'+
     '<p class="hint">Usada em '+esc(places.join(', ')||'nenhuma surpresa')+'.</p><p class="hint">Para trocar várias, selecione os arquivos na ordem desejada. A substituição começa na foto selecionada e vai até a 12ª.</p>');
 }else if(section==='photo'){
  e=thumbs(false)+panel('<div class="rowTitle"><h2>Bolinha '+digits(ball+1)+'</h2><button class="actionLink" id="crop">Enquadrar foto</button></div>'+
   choose(m+'pic','Foto')+
   '<label>Cor da bolinha<select data-field="colors.'+ball+'">'+Object.entries({pearl:'Pérola',berry:'Vermelho listrado',pink:'Rosa',blue:'Azul'}).map(([v,t])=>'<option value="'+v+'" '+(cfg.colors[ball]===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
   '<div class="actions"><button class="subtle" id="prev" '+(!ball?'disabled':'')+'>Mover antes</button><button class="subtle" id="next" '+(ball===9?'disabled':'')+'>Mover depois</button></div>');
 }else if(section==='gift'){
  e='<div class="pills">'+['Vale vermelho','Vale azul','Vale rosa'].map((t,i)=>'<button data-index="'+i+'" class="'+(giftIdx===i?'selected':'')+'">'+t+'</button>').join('')+'</div>'+
    panel('<h2>Presente '+digits(giftIdx+1)+'</h2>'+chooseVoucher(g+'art')+input(g+'title','Título do vale',54)+bodyField(g+'highlight','Valor ou destaque (opcional)',1,48,false)+bodyField(g+'text','Mensagem',5)+shortcuts)+
    panel(input('voucherYear','Ano de validade dos três vales',4,'number','min="1900" max="2200"')+'<p class="hint">De 1º de janeiro a 31 de dezembro do ano indicado.</p>');
 }else if(section==='letter'){
  e=panel(input('date','Dia em que vocês se conheceram',10,'date','min="1900-01-01"')+input('salutation','Saudação da carta',90)+shortcuts+bodyField('letter.0','Início da carta',10,4000)+choose('picks.0','Foto em destaque'))+
    panel(bodyField('letter.1','Meio da carta',8,4000)+choose('picks.1','Foto à esquerda')+choose('picks.2','Foto à direita'))+
    panel(bodyField('letter.2','Último trecho',9,4000)+bodyField('closing','Despedida (opcional)',2,90,false)+bodyField('post','P.S. (opcional)',3,500,false));
 }else if(section==='ending'){
  e=panel(input('greeting','Saudação',65)+input('signature','Assinatura antes do nome',42)+input('finalTitle','Frase de abertura',100)+bodyField('end','Mensagem de Natal',6,600)+shortcuts);
 }else{
  e=panel('<h2>Som e movimento</h2>'+toggle('music','Começar com música')+toggle('snow','Neve caindo')+range('speed','Velocidade da neve',.5,2,.1)+toggle('lights','Luzes piscando')+
   '<p class="hint">A prévia é silenciosa. No convite, a música começa ao tocar no envelope.</p>')+
   panel('<h2>Entregar a surpresa</h2><p class="hint">Baixe uma cópia HTML com as fotos e as edições atuais, sem o painel. O arquivo abre no navegador, mesmo sem internet. Quem receber a cópia poderá ver as imagens.</p><button id="exportHere" class="primary">Baixar surpresa</button>')+
   panel('<h2>Recomeçar</h2><p class="hint">Fechar as surpresas mantém seus textos e fotos.</p><button id="resetSeen" class="subtle">Fechar surpresas neste aparelho</button><button id="restore" class="actionLink">Restaurar conteúdo original</button>');
 }
 return e;
}
function focusPhoto(){
 const i=albumOrder(cfg).indexOf(picture);
 if(i!==-1){preview('photo',i);return}
 preview('tree');
}
function render(s,scroll=true){
 section=s;const [,label,hint]=nav.find(n=>n[0]===s);
 $$('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===s);if(b.dataset.page===s)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 area.innerHTML='<h1>'+label+'</h1><p class="lede">'+hint+'</p>'+sectionHTML();
 if(scroll)main.scrollTop=0;
 if(s==='photos'){focusPhoto();cropListeners()}
 else if(s==='settings'||s==='tracks'||s==='invite')preview('tree',0);
 else preview(s,s==='photo'?ball:s==='gift'?giftIdx:0);
 if(s==='home')ordinalNote();if(s==='tracks')plusBind(s);if(s==='invite')extraBind(s);
 if(s==='settings'){
  $('#exportHere').onclick=download;
  $('#restore').onclick=()=>modal('Restaurar textos e fotos?','O painel voltará à versão original do convite. A árvore salva só muda quando você salvar novamente.','Restaurar',()=>{cfg=structuredClone(album);render('home');changed()});
  $('#resetSeen').onclick=()=>{try{localStorage.removeItem('wm-natal-v2-'+cfg.id);notify('Surpresas fechadas. Abra a árvore novamente.')}catch{notify('Não foi possível acessar o armazenamento do navegador.')}};
 }
 if($('#crop'))$('#crop').onclick=()=>{picture=cfg.moments[ball].pic;render('photos')};
 if(s==='photo'){
  const move=n=>{[cfg.moments[ball],cfg.moments[n]]=[cfg.moments[n],cfg.moments[ball]];[cfg.colors[ball],cfg.colors[n]]=[cfg.colors[n],cfg.colors[ball]];ball=n;render(s,false);changed()};
  $('#prev').onclick=()=>move(ball-1);$('#next').onclick=()=>move(ball+1);
 }
 $$('button[data-index]',area).forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.index);if(s==='photos')picture=i;if(s==='photo')ball=i;if(s==='gift')giftIdx=i;render(s,false)
 });
 if(section==='photos')$$('input[type=file]',area).forEach(b=>b.onchange=()=>receive(b.files,picture));
}
function ordinalNote(){if($('#ordinalNote'))$('#ordinalNote').textContent='A abertura mostra “nosso '+(cfg.ordinal||'…')+'º Natal juntos”.'}
function refreshCrop(){
 const p=cfg.photos[picture];
 for(const f of $$('.crop .frame,.strip .selected .frame')){
  f.style.setProperty('--px',p.x+'%');f.style.setProperty('--py',p.y+'%');f.style.setProperty('--magnify',p.z);
  f.style.setProperty('--pushx',(50-p.x)*Math.max(0,p.z-1)+'%');f.style.setProperty('--pushy',(50-p.y)*Math.max(0,p.z-1)+'%');
 }
 for(const r of $$('.sliders input')){
  const v=read(r.dataset.field);r.value=v;r.parentElement.querySelector('small').textContent=Math.round(v*(r.max==2?100:1))+'%';
 }
}
function cropListeners(){
 const target=$('.crop .frame'),p=cfg.photos[picture];let start;
 target.onpointerdown=e=>{target.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,p.x,p.y]};
 target.onpointermove=e=>{
   if(!start||!target.hasPointerCapture(e.pointerId))return;
   const clamp=x=>Math.max(0,Math.min(100,Math.round(x)));
   p.x=clamp(start[2]-(e.clientX-start[0])*100/target.clientWidth);p.y=clamp(start[3]-(e.clientY-start[1])*100/target.clientHeight);
   refreshCrop();changed();
 };
 $('#center').onclick=()=>{p.x=p.y=50;p.z=1;refreshCrop();changed()};
}
area.addEventListener('input',e=>{
 const el=e.target,path=el.dataset.field;if(!path)return;
 const v=el.type==='checkbox'?el.checked:el.hasAttribute('data-number')||['number','range'].includes(el.type)?Number(el.value):el.value;
 write(path,v);if(el.tagName==='TEXTAREA')el.parentElement.querySelector('small').innerText=v.length+'/'+el.maxLength;
 if(section==='home'){ordinalNote();page=path==='treeIntro'?'tree':'home'}
 if(section==='photos')refreshCrop(); if(section==='ending')page='ending';
 if(section==='photo'&&path.endsWith('.pic'))$('.strip .selected').innerHTML=imageFrame(cfg.photos[v],'round');
 if(section==='settings')page='tree';
 changed();
});

  function optimize(file){
    return new Promise((res,rej)=>{
      let img=new Image(),url=URL.createObjectURL(file);
      img.onload=()=>{
        URL.revokeObjectURL(url);
        try{
          const scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
          const c=document.createElement('canvas');
          c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));
          const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
          ctx.drawImage(img,0,0,c.width,c.height);
          const encoded=c.toDataURL('image/jpeg',.88);
          if(!encoded.startsWith('data:image/'))throw Error();
          res({src:encoded,horizontal:c.width>=c.height});c.width=c.height=0;
        }catch(err){rej(err)}
      };
      img.onerror=()=>{URL.revokeObjectURL(url);rej(Error('Formato indisponível'))};
      img.src=url;
    });
  }
function lock(state,t){busy=state;area.inert=state;$('nav').inert=state;sync(t)}
async function receive(files,start){
 if(!files.length||busy)return;
 const batch=Array.from(files).slice(0,12-start);
 const replace=async()=>{
  lock(true,'Preparando as fotos…');let failed=0;
  for(let i=0;i<batch.length;i++){
   try{const img=await optimize(batch[i]);Object.assign(cfg.photos[start+i],{...img,x:50,y:50,z:1})}catch{failed++}
  }
  lock(false);render('photos',false);changed();
  notify(failed?'Algumas fotos não abriram. Tente JPG, PNG ou WebP.':'Foto'+(batch.length===1?' preparada':'s preparadas')+'. Confira a prévia antes de salvar.');
 };
 if(files.length>1)modal('Trocar '+batch.length+' fotos?','A troca vai da foto '+digits(start+1)+' até a '+digits(start+batch.length)+'. As demais ficam como estão.','Trocar',replace);
 else replace();
}
function validate(){if(!plusValidate())return false;
 const groups={intro:'home',from:'home',to:'home',greeting:'ending',signature:'ending',ordinal:'home',year:'home',voucherYear:'gift',treeIntro:'home',date:'letter',salutation:'letter',finalTitle:'ending',end:'ending'};
 const fields=Object.entries(groups).map(([path,s])=>[path,s,0]);
 cfg.gifts.forEach((g,i)=>{for(const key of ['title','text'])fields.push(['gifts.'+i+'.'+key,'gift',i])});
 cfg.letter.forEach((t,i)=>fields.push(['letter.'+i,'letter',i]));
 for(const [k,s,i] of fields){
  const value=read(k);
  if(!String(value??'').trim()||(k==='year'||k==='voucherYear')&&(!Number.isInteger(value)||value<1900||value>2200)||k==='ordinal'&&(!Number.isInteger(value)||value<1||value>150)||k==='date'&&(value<'1900-01-01'||new Date(value+'T00:00:00')>new Date())){
   if(s==='photo')ball=i;if(s==='gift')giftIdx=i;if(s==='photos')picture=i;
   render(s);const el=$('[data-field="'+k+'"]');el?.focus();el?.reportValidity();notify('Confira o campo destacado antes de continuar.');return false;
  }
 }
 return true;
}
async function save(){
 if(busy||!connected||!validate())return;
 if(!dirty&&revision>0){notify('Todas as alterações já estão salvas.');return}
 lock(true,'Salvando…');
 try{
  const data=structuredClone(cfg);data.id=crypto.randomUUID();
  await uploadFiles(data);
  const req=await fetch('/api/admin/arvore',{method:'PUT',headers:{'content-type':'application/json','x-natal':'painel'},body:JSON.stringify({revision,data})});
  const result=await req.json();
  if(!req.ok)throw Error(result.error||'Não foi possível salvar a árvore.');
  cfg=result.data;revision=result.revision;updated=result.updated;dirty=false;
  try{localStorage.setItem('wm-updated',cfg.id)}catch{}
  render(section,false);notify('Árvore salva. Você já pode abrir a surpresa.');
 }catch(e){notify(e.message||'Confira a conexão e tente novamente.')}
 finally{lock(false)}
}
async function download(){
 if(busy||!validate())return;
 lock(true,'Preparando arquivo…');
 try{
  const data=structuredClone(cfg);data.id=crypto.randomUUID();
  const html=await portable(data),file=new Blob([html],{type:'text/html;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(file);a.download='Nosso-Natal-'+cfg.year+'.html';
  const d=$('#export');
  a.className='primary';a.target='_blank';a.rel='noopener';a.innerText='Salvar arquivo HTML';
  d.querySelector('.actions').append(a);
  d.onclose=()=>{a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
  d.querySelector('button').onclick=()=>d.close();
  d.showModal();a.focus();
 }catch{notify('Falha ao preparar a cópia. Confira a conexão e tente novamente.')}
 finally{lock(false)}
}
function initMenu(){
 $('nav').innerHTML=nav.map(([k,t,d,n])=>'<button data-page="'+k+'">'+icon(k)+t+(n?'<span class="sum">'+n+'</span>':'')+'</button>').join('');
 $$('nav button').forEach(b=>b.onclick=()=>{render(b.dataset.page);b.scrollIntoView({block:'nearest',inline:'nearest'})});
 $('.choices').innerHTML=[['home','Capa'],['tree','Árvore'],['photo','Foto'],['gift','Presente'],['letter','Carta'],['ending','Final']].map(([k,v])=>'<button data-scene="'+k+'">'+v+'</button>').join('');
 $$('.choices button').forEach(b=>b.onclick=()=>{const s=b.dataset.scene;preview(s,s==='gift'?giftIdx:s==='photo'?ball:0)});
 $('#save').innerHTML=icon('save')+'Salvar alterações';$('#save').onclick=save;
 $('#getFile').innerHTML=icon('down')+'Baixar surpresa';
 $('#getFile').onclick=$('#downSmall').onclick=download;
 $('#preview-toggle').onclick=$('#showSmall').onclick=()=>{$('#live').classList.add('open');resize();preview()};
 $('#closeLive').onclick=()=>$('#live').classList.remove('open');
 $('#replay').onclick=()=>{frameReady=false;frame.src='/cartao.html?previa=1&v=wm12'};
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape')$('#live').classList.remove('open');
   if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();save()}
 });
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
}
(async()=>{
 try{
  const result=await readPanel();cfg=result.data;revision=result.revision;updated=result.updated;connected=true;
 }catch{area.innerHTML='<h1>Área privada</h1><p class="lede">Acesse com a conta que criou a árvore.</p><a class="primary" target="_top" href="/admin">Voltar ao acesso</a>';$('#sync').textContent='Indisponível';return}
 for(const visit of $$('#visit,#visitSmall'))visit.href=guestURL;
 ready=true;initMenu();sync();render('home');frame.src='/cartao.html?previa=1&v=wm12';resize();
})();
