'use strict';
const $ = (q,root=document)=>root.querySelector(q);
const $$ = (q,root=document)=>Array.from(root.querySelectorAll(q));
const esc = x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scene=$('#scene'), overlay=$('#overlay'), content=$('#content'), scrollBox=$('#scroll');
const mobileMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const starArt='<div class="star decor" aria-hidden="true"><i></i><span></span></div>';
const copy=x=>JSON.parse(JSON.stringify(x));
const preview=window.parent!==window&&new URLSearchParams(location.search).has('previa')&&!window.NATAL;
let cfg=window.NATAL||{music:true,speed:1,snow:true};
const shot=(n,shape='round',label='')=>imageFrame(cfg.photos[n],shape,label);
const word=s=>personal(s,cfg);
const readLocal=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}};
const writeLocal=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const key=()=> 'wm-natal-v2-'+(cfg.id||'amostra');
let seen=new Set(),music=readLocal('som-natal',cfg.music),started=false,finished=false,ready=false;
let serial=0,toastTimer,autoplay,activeIndex=0,lastFocus,activeView='',startTouch;
function toast(t){let el=$('#toast');el.innerText=t;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3200)}
const after=(ms,cb)=>{const id=serial;setTimeout(()=>{if(id===serial)cb()},mobileMotion.matches?0:ms)};
function sound(on){
  music=on;wmMusic.setEnabled(on);let b=$('#sound');
  b.setAttribute('aria-pressed',String(on));b.title=on?'Desligar a música':'Ligar a música';b.setAttribute('aria-label',b.title);
}
sound(music);
$('#sound').onclick=()=>{sound(!music);writeLocal('som-natal-'+cfg.id,music);if(music)chimes.play('star')};
const coords=[
  [50,22.5,'pearl'],[42,36.1,'berry'],[59,36.7,'pink'],[50,51.5,'pearl'],
  [32.1,65.8,'berry'],[68.6,66.5,'blue'],[20.3,78,'pearl'],[40.5,79.7,'berry'],[60.5,79,'pink'],[79.1,78,'pearl']
];
function fit(el,w){
  el.style.fontSize='';
  let size=parseFloat(getComputedStyle(el).fontSize);
  for(let i=0;i<4;i++){
    const width=w||el.clientWidth;
    const real=el.scrollWidth;
    if(real<=width+1 || width===0)break;
    size=Math.max(12,size*width/real*.96);
    el.style.fontSize=size+'px';
  }
}
function fitNames(){if(!started)fit($('h1'));fit($('#pair'));fit($('#pending'))}
function prepare(){
  $('#to').innerText=cfg.from;$('#from').innerText=cfg.to;
  scene.classList.toggle('quiet',!cfg.lights);
  scene.classList.toggle('nosnow',!cfg.snow);
  $('#greeting').innerText=word(cfg.greeting);$('#count').innerText=cfg.ordinal+'º Natal';
  $('#signed').innerText=cfg.signature+', '+cfg.from;
  $('#pair').innerText=cfg.from+' e '+cfg.to;
  document.title=cfg.from+' e '+cfg.to+' • Nosso Natal';
  $('#baubles').innerHTML=coords.map(([x,y,color],i)=>`<button class="orn ${cfg.colors[i]||color}" style="left:${x}%;top:${y}%;--delay:${2.05+i*.075}s" aria-label="Foto ${i+1}" data-n="${i}"><span class="ball">${shot(cfg.moments[i].pic)}</span></button>`).join('');
  $('#presents').innerHTML=cfg.gifts.map((g,i)=>`<button class="box" style="--delay:${2.58+i*.14}s" aria-label="Presente ${i+1}" data-g="${i}">${gift3D(i)}</button>`).join('');
  $$('.orn').forEach((b,i)=>b.onclick=()=>memory(i));
  $$('.box').forEach((b,i)=>b.onclick=()=>gift(i));
  let sparks='';
  // Linhas de luz acompanham os ramos e os cordões de pérolas.
  for(let [y,r,n] of [[21,9,5],[29.8,14.2,7],[41.3,20,10],[50.5,25.2,13],[61.6,31,14],[72.3,36,17],[82,42.4,19]]){
    for(let i=0;i<n;i++){
      const t=i/(n-1),x=50+r*(2*t-1),h=y+2.85*Math.sin(t*Math.PI)+.85*Math.sin(t*Math.PI*6);
      sparks+='<b style="left:'+x+'%;top:'+h+'%;--t:'+(Math.random()*1.62+.68)+'s;--d:-'+(Math.random()*4)+'s"></b>';
    }
  }
  $('.lights').innerHTML=sparks;
  progress();pineStart();requestAnimationFrame(fitNames);
}
function progress(){
  pineProgress(seen.size);
  $$('.orn').forEach((b,i)=>{b.classList.toggle('seen',seen.has(i));b.setAttribute('aria-label','Foto '+(i+1)+(seen.has(i)?', já vista':''))});
  $$('.box').forEach((b,i)=>b.classList.toggle('opened',seen.has(10+i)));
  let n=14-seen.size;
  $('#pending').innerText=finished?'É noite de Natal na nossa árvore':n===14?word(cfg.treeIntro):n===1?(seen.has(13)?'Falta só uma surpresa para você':'Falta a carta escondida na estrela') : n===0?'Você descobriu todas as surpresas!':'Ainda tem '+n+' surpresas esperando por você';
  fit($('#pending'));
}
function mark(i){if(preview)return;seen.add(i);writeLocal(key(),[...seen]);progress()}
function begin(){
  if(started)return;
  started=true;wmMusic.start({...cfg,music});
  const a=$('#enter').getBoundingClientRect(),b=$('#topper').getBoundingClientRect();
  scene.style.setProperty('--shift',b.y-a.y+(b.height-a.height)/2+'px');
  scene.style.setProperty('--shrink',b.width/a.width);
  scene.classList.add('begun');$('#cover').inert=true;
  after(1880,()=>{$('#cover').hidden=true;$('#sound').hidden=false;$('#outside').inert=false;ready=true});
  if(seen.size===14)after(1830,()=>celebrate(false));
}
function resetTree(clear){
  serial++;if(clear){seen.clear();writeLocal(key(),[])}
  started=ready=finished=false;scene.classList.remove('begun','complete');
  $('#outside').inert=true;$('#cover').hidden=false;$('#cover').inert=false;
  $('#revisit').hidden=true;$('#sound').hidden=true;chimes.setEnabled(false);
  prepare();fitNames();
}
$('#enter').onclick=()=>{sound(music);begin()};
$('#topper').onclick=letter;
$('#revisit').onclick=()=>finishCard();
function show(kind,label,html,origin){
  clearTimeout(autoplay);serial++;activeView=kind;
  if(!overlay.open)lastFocus=document.activeElement;
  overlay.className=kind;overlay.setAttribute('aria-label',label);
  $('#fullview')?.remove();scrollBox.inert=false;$('#close').hidden=kind==='final';content.innerHTML=html;scrollBox.scrollTop=0;
  if(origin){const r=origin.getBoundingClientRect();$('#outside').style.setProperty('--origin',(r.left+r.width/2)+'px '+(r.top+r.height/2)+'px')}
  scene.classList.toggle('zoom',!!origin);scene.classList.toggle('under',kind==='letter');
  if(preview){overlay.setAttribute('open','');return}
  if(!overlay.open)overlay.showModal();
  const focus=$('[data-autofocus]',content)||$('#close');focus.focus({preventScroll:true});
}
function closeOverlay(){
  $('#fullview')?.remove();scrollBox.inert=false;
  serial++;activeView='';clearTimeout(autoplay);scene.classList.remove('zoom','under');
  if(preview)overlay.removeAttribute('open');else overlay.close();content.innerHTML='';if(!preview&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  chimes.play('close');
  if(!finished&&seen.size===14&&started)celebrate(true);
}
$('#close').onclick=closeOverlay;overlay.oncancel=e=>{e.preventDefault();if($('#fullview'))$('#fullview').click();else closeOverlay()};
scrollBox.addEventListener('click',e=>{if((e.target===scrollBox||e.target===content)&&activeView!=='final')closeOverlay()});

function photoOrder(){return albumOrder(cfg)}
function memory(index){
  const pics=photoOrder(), total=pics.length;
  const i=activeIndex=(index+total)%total;
  const pic=pics[i];
  const label='Foto '+(i+1)+' de '+total;
  const prevFocus=document.activeElement?.classList.contains('prev')?'.prev':document.activeElement?.classList.contains('nextBtn')?'.nextBtn':null;
  show('memory',label,
    '<img class="keepsake" alt="'+label+'" draggable="false" src="'+esc(localSrc(cfg.photos[pic].src))+'">'+
    '<nav class="pager" aria-label="Fotos">'+
    '<button class="circle prev" aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button>'+
    '<span class="dots" aria-hidden="true">'+pics.map((_,j)=>'<i'+(j===i?' class="here"':'')+'></i>').join('')+'</span>'+
    '<button class="circle nextBtn" aria-label="Próxima foto"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button></nav>');
  $('.prev').onclick=()=>memory(i-1);$('.nextBtn').onclick=()=>memory(i+1);
  if(prevFocus&&!preview)$(prevFocus).focus({preventScroll:true});
  if(i<cfg.moments.length)mark(i);
  if(!preview)wmMusic.bell(i%10);
}
function photoButton(pic,shape){
  return '<button class="view-photo" aria-label="Ampliar foto">'+shot(pic,shape)+'</button>';
}
content.addEventListener('click',e=>{
  const source=e.target.closest('.view-photo');if(!source)return;
  const view=document.createElement('button');
  view.id='fullview';view.setAttribute('aria-label','Fechar foto');
  const image=source.querySelector('img.voucher-art, img.focus');
  view.innerHTML='<img alt=""><span aria-hidden="true">×</span>';
  const full=view.querySelector('img');
  full.src=image.currentSrc||image.src;
  full.alt=image.alt||'Foto ampliada';
  overlay.append(view);scrollBox.inert=true;$('#close').hidden=true;
  view.onclick=()=>{view.remove();scrollBox.inert=false;$('#close').hidden=false;source.focus({preventScroll:true})};
  view.focus({preventScroll:true});
});
overlay.addEventListener('keydown',e=>{
  if(!$('#fullview')&&activeView==='memory'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();memory(activeIndex+(e.key==='ArrowLeft'?-1:1))}
});
overlay.addEventListener('touchstart',e=>{startTouch=$('#fullview')||e.touches.length!==1?null:e.touches[0]},{passive:true});
overlay.addEventListener('touchend',e=>{
  if($('#fullview')||activeView!=='memory'||!startTouch)return;
  const dx=e.changedTouches[0].clientX-startTouch.clientX,dy=e.changedTouches[0].clientY-startTouch.clientY;
  if(Math.abs(dx)>51&&Math.abs(dx)>Math.abs(dy)*1.6)memory(activeIndex+(dx<0?1:-1));
  startTouch=null;
},{passive:true});
const signature=()=>(cfg.signature[0]||"").toUpperCase()+cfg.signature.slice(1);
const seal='<span class="seal" aria-hidden="true">★</span>';
const holly='<div class="holly" aria-hidden="true"></div>';
const dateLine=()=>'<div class="date">Natal de '+esc(cfg.year)+'</div>';

function gift(i){
  let g=cfg.gifts[i],b=$('[data-g="'+i+'"]');
  show('gift','Presente '+(i+1),`
    <div class="giftstage">
      <div class="openbox">${gift3D(i)}</div>
      <button class="envelope" aria-label="Abrir o envelope">
        <span class="backflap"></span>
        <span class="peek">Vale-presente</span>
        <span class="frontflap"></span>
        <span class="bigflap">${seal}</span>
        <span class="recipient">Para ${esc(cfg.to)}</span>
      </button>
    </div>`,b);
  chimes.play('gift');if(!preview)celebrationFX('gift');
  const reveal=()=>{
    if(activeView!=='gift')return;
    serial++;activeView='giftCard';
    const year=esc(cfg.voucherYear);
    const card=`<article class="paper voucher voucher-${i}" aria-labelledby="voucher-title">
        <div class="smallType">✦ &nbsp; Natal de ${esc(cfg.year)} &nbsp; ✦</div>
        <h3 id="voucher-title">${esc(g.title)}</h3>
        ${voucherButton(g)}
        ${g.highlight?'<strong class="benefit">'+esc(g.highlight)+'</strong>':''}
        <p>${esc(word(g.text))}</p>
        <div class="lines"><span><small>Para</small> ${esc(cfg.to)}</span><span><small>De</small> ${esc(cfg.from)}</span></div>
        <footer><span>Válido de <time datetime="${year}-01-01">01/01/${year}</time> a <time datetime="${year}-12-31">31/12/${year}</time></span></footer>
      </article>`;
    overlay.setAttribute('aria-label',g.title);
    $('.giftstage').classList.add('unwrapped');$('.envelope').disabled=true;
    content.insertAdjacentHTML('beforeend',card);scrollBox.scrollTop=0;mark(10+i);chimes.play('letter');
  };
  $('.envelope').onclick=reveal;
  if(preview)reveal();else autoplay=setTimeout(reveal,mobileMotion.matches?0:2700);
}
function letter(){
  const print=i=>'<figure>'+photoButton(i,'paperpic')+'</figure>';
  const paragraphs=t=>word(t).split(/\n+/).filter(s=>s.trim()).map(s=>'<p>'+esc(s)+'</p>').join('');
  show('letter','Carta de Natal',`<article class="paper long">
    ${holly}${dateLine()}
    <div class="salute">${esc(word(cfg.salutation??(cfg.to+",")))}</div>
    <section class="initial">${paragraphs(cfg.letter[0])}</section>
    ${print(cfg.picks[0])}
    <section>${paragraphs(cfg.letter[1])}</section>
    <div class="duo">${print(cfg.picks[1])}${print(cfg.picks[2])}</div>
    <section>${paragraphs(cfg.letter[2])}</section>
    <div class="divide">★</div>${cfg.closing?'<i>'+esc(cfg.closing)+'</i>':''}
    <div class="signature">${esc(cfg.from)} ♡ ${seal}</div>
    ${cfg.post?'<div class="ps">'+esc(word(cfg.post))+'</div>':''}
    </article>
    <button class="pill saveLetter">Guardar a carta</button>`);
  if(!preview&&!mobileMotion.matches){
    const intro=$('.initial p');const letters=[...intro.textContent];let n=1;
    const visible=document.createTextNode(letters[0]),hidden=document.createElement('span');
    hidden.style.opacity='0'; hidden.textContent=letters.slice(1).join('');
    intro.replaceChildren(visible,hidden);
    const begin=performance.now();
    function write(now){
      if(activeView!=='letter')return;
      n=scrollBox.scrollTop>12?letters.length:Math.min(letters.length,1+Math.floor(Math.max(0,now-begin-310)/Math.min(15,1700/letters.length)));
      visible.data=letters.slice(0,n).join('');hidden.textContent=letters.slice(n).join('');
      if(n<letters.length)requestAnimationFrame(write);
    }
    requestAnimationFrame(write);
  }
  mark(13);chimes.play('letter');$('.saveLetter').onclick=closeOverlay;
}
function celebrate(play){
  finished=true;scene.classList.add('complete');progress();$('#revisit').hidden=false;
  if(play){
    chimes.play('finish');celebrationFX('fireworks');
    after(3300,()=>{if(!overlay.open)finishCard()});
  }
}
function finishCard(){
  show('final','Feliz Natal',`<article class="paper last">
    <div class="wreath">${starArt}</div>
    <i>${esc(word(cfg.finalTitle))}</i>
    <h2>${esc(word(cfg.greeting))}</h2><p>${esc(word(cfg.end))}</p>
    <i>${esc(signature())}, ${esc(cfg.from)}</i></article>
    <button class="pill back" data-autofocus>Voltar para a árvore</button>
    <button class="restart">Recomeçar a surpresa</button>`);
  $('.back').onclick=closeOverlay;$('.restart').onclick=()=>{closeOverlay();wmMusic.stop();resetTree(true);universe.intro()};
}
let confetti=-10000;
function weather(){
  const canvas=$('#flurries'),ctx=canvas.getContext('2d');if(!ctx)return;
  let width,height,flakes=[],timer=0;
  function size(){
    const dpr=Math.min(2,devicePixelRatio||1);
    width=scene.clientWidth;height=scene.clientHeight;
    canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    flakes=Array.from({length:Math.min(355,Math.round(width*height/3100))},(_,i)=>({
      x:Math.random()*width,y:Math.random()*height,r:.35+Math.random()**2*2.6,
      phase:Math.random()*9,s:.15+Math.random()*.64,glint:i%9===0,slow:i%3===0
    }));
    fitNames();if(mobileMotion.matches)paint(1,true);
  }
  function paint(time,once=false){
    if(!once)requestAnimationFrame(paint);
    if(!once&&(mobileMotion.matches||document.hidden||time-timer<32))return;
    const dt=Math.min((time-timer)/1000,.09);timer=time;ctx.clearRect(0,0,width,height);
    for(let f of flakes){
      if(!cfg.snow)break;if(!f.glint||started)f.y=(f.y+dt*cfg.speed*(f.s*23+f.r*5.6))%height;
      const x=f.x+Math.sin(f.phase+time*.00042)*15,y=f.y;
      ctx.fillStyle='rgba(255,254,245,'+Math.min(.95,f.s+Math.sin(f.phase+time*.0018)*.14)+')';
      ctx.beginPath();
      if(f.glint&&!started){
        const a=f.r*1.8+1.2;
        for(let j=0;j<8;j++){const size=j%2?.16*a:a;ctx.lineTo(x+Math.cos(Math.PI*j/4)*size,y+Math.sin(Math.PI*j/4)*size)}
      }else{ctx.arc(x,y,f.r*(started?.8:1),0,2*Math.PI)}
      ctx.fill();
      if(f.r>2.3){ctx.globalAlpha=.12;ctx.beginPath();ctx.arc(x,y,f.r*1.9,0,2*Math.PI);ctx.fill();ctx.globalAlpha=1}
    }
    const t=time-confetti;
    if(t>=0&&t<5000)for(let i=0;i<78;i++){
      const x=width*((i*.615)%1)+Math.cos(i+t*.002)*26,y=(height+220)*(t/3800)-i%6*68;
      ctx.save();ctx.translate(x,y);ctx.rotate(i+t*.0014);ctx.fillStyle=i%4===1?'#d25151':'#ffd876';
      ctx.font=(11+i%8)+'px serif';ctx.fillText(i%4===1?'♥':'★',0,0);ctx.restore();
    }
  }
  window.addEventListener('resize',size);size();requestAnimationFrame(paint);
}

function initialize(data,page='home',index=0){
  universe.clear();universe.setup();
  if(overlay.open)closeOverlay();
  const fresh=cfg.id!==data.id;
  cfg=data;
  if(!preview)seen=new Set(readLocal(key(),[]));else seen=new Set();
  if(fresh||!started||preview)sound(!preview&&readLocal('som-natal-'+cfg.id,cfg.music));
  if(!preview){prepare();universe.intro()}
  else{
    scene.classList.add('instantly');resetTree(false);
    if(page==='home')universe.intro();else{
      started=ready=true;scene.classList.add('begun');$('#cover').hidden=true;$('#outside').inert=false;
      $('#sound').hidden=true;
      if(page==='photo')memory(index);
      if(page==='gift')gift(index);
      if(page==='letter')letter();
      if(page==='ending'){celebrate(false);finishCard()}
    }
  }
  scene.removeAttribute('data-wait');fitNames();document.fonts.ready.then(fitNames);
}
weather();
if(preview){
  document.body.classList.add('preview-mode');
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||e.source!==parent||e.data?.kind!=='wm-preview')return;
    const {data,page,idx}=e.data,prevScroll=scrollBox.scrollTop,prevView=activeView;
    initialize(data,page,idx);
    if(activeView&&activeView===prevView)scrollBox.scrollTop=prevScroll;
  });
  parent.postMessage({kind:'wm-ready'},location.origin);
}else if(window.NATAL)initialize(window.NATAL);
else{
  let current=0;
  async function loadCard(){
    try{
      const r=await readTree();
      if(!started||scene.hasAttribute('data-wait')){current=r.revision;initialize(r.data)}
      else if(current!==r.revision)toast('Há uma nova versão. Recarregue para abrir.');
    }catch(err){
      if(!scene.hasAttribute('data-wait'))return;
      const gate=$('#gate');
      gate.hidden=false;gate.querySelector('p').innerText=err.message==='convite'?'Para abrir a surpresa, use o convite completo ou o QR Code.':'Não foi possível abrir a surpresa. Confira sua conexão.';
      const btn=document.createElement('button');btn.className='pill';btn.innerText='Tentar novamente';btn.onclick=()=>location.reload();
      if(err.message!=='convite')gate.append(btn);
    }
  }
  loadCard();window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  window.addEventListener('storage',e=>{if(e.key==='wm-updated')loadCard()});
}
