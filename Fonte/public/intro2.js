(() => {
  window.winterIntro=function(cfg,onOpen,onSound) {
    const r=document.createElement('section');
    const s=document.querySelector('#scene'),inert=s?.inert;
    const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const P=Math.PI, R=Math.random;
    r.id="winter-invitation";
    r.setAttribute('aria-label','Convite de Natal');
    r.innerHTML=`
      <canvas class="wi-hills" aria-hidden="true"></canvas>
      <div class="wi-page"><div class="wi-inside">
        <div class="wi-const" aria-hidden="true"></div>
        <p class="wi-mark"></p>
        <h2 class="wi-head"><span></span></h2>
        <p class="wi-quote"></p>
        <button type="button" class="wi-invite" aria-label="Abrir o envelope de Natal">
          <span class="wi-letter" aria-hidden="true">
            <span class="wi-pocket"></span><span class="wi-flap"></span>
            <span class="wi-autograph"></span>
            <span class="wi-stamp">
              <svg viewBox="0 0 100 96"><path fill="#ffe1a5" d="M50 2 60 36 93 31 67 54 77 87 50 67 23 87 33 54 7 31 40 36Z"/>
                <path fill="#ce8544" d="m50 2 10 34-10 17 43-22-26 23-17-1 27 34-27-20V53L23 87l10-33 17-1L7 31l33 5 10 17Z"/></svg>
            </span>
          </span><span class="wi-help">Toque no selo para abrir</span>
        </button>
      </div></div>
      <canvas class="wi-dust" aria-hidden="true"></canvas>
      <button type="button" class="wi-skip">Pular <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m2 3 5 5-5 5m6-10 5 5-5 5"/></svg></button>
      <canvas class="wi-fog" aria-hidden="true"></canvas>`;
    const q=x=>r.querySelector('.wi-'+x);
    q('head').firstChild.textContent=cfg.to;
    q('mark').textContent='Nosso '+cfg.ordinal+'º Natal juntos';
    q('quote').textContent=personal(cfg.intro||'{para}, entre tantas coisas que eu poderia te dar, resolvi guardar um pedacinho de nós aqui.',cfg);
    q('autograph').textContent=cfg.from+'  ♡  '+cfg.to;
    r.setAttribute('aria-description',personal(cfg.greeting,cfg)+' • '+cfg.signature+', '+cfg.from);
    document.body.append(r);
    if(s)s.inert=true;
    const page=q('page'),dust=q('dust'),fog=q('fog'),hills=q('hills');
    let width,height,flakes,letters,stars,raf,tid,start=performance.now(),last=0,going=false,dead=false,unlock=false;
    const hand={x:0,y:0,when:-2000};
    function dispose(){
      if(dead)return;
      dead=true;clearTimeout(tid);cancelAnimationFrame(raf);window.removeEventListener('resize',layout);
      if(s&&!unlock)s.inert=inert;
      r.remove();
    }
    function reveal(fast){
      if(going||dead)return;
      going=true;
      try{onSound?.()}catch(e){console.warn(e)}
      const finish=()=>{
        unlock=true;if(s)s.inert=inert;
        if(fast)dispose();else tid=setTimeout(dispose,960);
        onOpen();
      };
      if(fast)return finish();
      r.classList.add('wi-going');
      tid=setTimeout(finish,940);
    }
    q('invite').onclick=()=>reveal(reduce);
    q('skip').onclick=()=>reveal(true);
    r.onkeydown=e=>{if(e.key==='Escape')reveal(true)};
    r.onpointermove=e=>Object.assign(hand,{x:e.clientX,y:e.clientY,when:performance.now()});
    r.onpointerdown=r.onpointermove;
    const ctx=dust.getContext('2d');
    if(!ctx)return dispose;
    function setup(can,ratio){
      can.width=width*ratio;can.height=height*ratio;
      const g=can.getContext('2d');g.scale(ratio,ratio);return g;
    }
    function puff(g,x,y,r,rgb){
      const gradient=g.createRadialGradient(x,y,0,x,y,r);
      gradient.addColorStop(0,'rgba('+rgb+',.89)');
      gradient.addColorStop(1,'rgba('+rgb+',0)');
      g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2);
    }
    function layout(){
      if(going||dead)return;
      width=r.clientWidth;height=r.clientHeight;
      const scale=Math.min(2,devicePixelRatio||1);
      setup(dust,scale);
      const g=setup(hills,scale);
      for(let i=0;i<90;i++)puff(g,R()*width,(.87+R()*.24)*height,height*(.025+R()*.13),'91,113,160');
      for(let row=0;row<3;row++){
        const base=(.9+row*.055)*height;
        g.fillStyle=['#263a5e','#192c4d','#0d1934'][row];
        for(let x=0;x<width+42;x+=4+R()*7){
          const t=Math.abs(x/width-.5)*2;
          let y=base-(t*t*.104+.018*Math.sin(8*t+row*2))*height;
          const h=height*(.018+R()*.105)*(t+.13);
          g.fillRect(x,y,15,height-y);
          for(let j=0;j<7;j++){
            g.beginPath();const v=y-h+j*h/8,a=h*(.039+.022*j);
            g.moveTo(x,v);g.lineTo(x-a,v+h*.33);g.lineTo(x+a,v+h*.33);g.fill();
          }
        }
      }
      const f=setup(fog,.5);
      for(let i=0;i<110;i++)puff(f,R()*width,R()*height,height*(.13+R()*.28),['235,241,255','249,247,241','190,210,235'][i%3]);
      const title=q('head'),sign=q('autograph');
      for(let el of [title,sign]){
        el.style.fontSize='';
        const size=parseFloat(getComputedStyle(el).fontSize);
        const w=el===title?el.firstChild.getBoundingClientRect().width:el.scrollWidth;
        if(w>el.clientWidth)el.style.fontSize=size*el.clientWidth*.94/w+'px';
      }
      const txt=title.firstChild,b=txt.getBoundingClientRect();
      const mask=document.createElement('canvas');
      mask.width=Math.ceil(b.width);mask.height=Math.ceil(b.height);
      if(!mask.width||!mask.height)return;
      const m=mask.getContext('2d');
      m.font=getComputedStyle(txt).fontSize+' Natal, Georgia, serif';m.textAlign='center';m.textBaseline='middle';
      m.fillText(cfg.to,b.width/2,b.height/2,b.width);
      const bits=m.getImageData(0,0,mask.width,mask.height).data;
      letters=[];
      for(let y=0;y<b.height;y+=2)for(let x=0;x<b.width;x+=2)if(bits[(y*mask.width+x)*4+3]>135&&R()<.28)letters.push([x,y,R()*180-90,R()*120-60,R()]);
      const array=n=>Array.from({length:n},()=>({x:R()*width,y:R()*height,r:.4+R()*1.3,t:R()*7}));
      stars=array(Math.min(320,Math.max(70,width*height/4300)));
      flakes=array(cfg.snow===false?0:Math.min(205,width*height/4000));
      if(reduce)paint(start+3400);
    }
    function point(x,y,size,alpha=1,cross=false){
      ctx.globalAlpha=alpha;
      ctx.fillRect(x-size/2,y-size/2,size,size);
      if(cross){
        ctx.globalAlpha*=.6;ctx.fillRect(x-3*size,y-.4,6*size,.8);ctx.fillRect(x-.4,y-3*size,.8,6*size);
      }
    }
    function paint(n){
      if(dead||!r.isConnected)return;
      if(!reduce)raf=requestAnimationFrame(paint);
      if(n-last<32||!stars||document.hidden)return;
      const dt=Math.min(.065,(n-last)/1000);last=n;
      const time=n*.001,t=(n-start)*.001;
      ctx.clearRect(0,0,width,height);
      ctx.fillStyle='#fff';
      for(const p of stars)point(p.x,p.y,p.r,.45+.32*Math.sin(p.t+time),p.r>1.61);
      for(const p of flakes){
        let x=p.x+Math.sin(time+p.t)*13;
        const dx=x-hand.x,dy=p.y-hand.y,d=Math.hypot(dx,dy);
        if(n-hand.when<670&&d<115){
          const speed=dt*4*(1-d/115);p.x+=dx*speed;p.y+=dy*speed;
        }
        p.y=(height+p.y+dt*(14+p.r*17))%height;p.x=(width+p.x)%width;
        ctx.globalAlpha=.3+.28*p.r;ctx.beginPath();ctx.arc(x,p.y,p.r,0,2*P);ctx.fill();
      }
      const a=q('const').getBoundingClientRect(),b=q('head').firstChild.getBoundingClientRect();
      const loc=(x,y)=>[a.left+a.width*x,a.top+a.height*y];
      ctx.fillStyle='#ffe39b';ctx.strokeStyle='#fad08c';ctx.lineWidth=.8;
      for(const path of [[[0,.07],[.08,.95],[.18,.24],[.26,.88],[.34,0]],[[.66,1],[.71,.05],[.82,.8],[.93,.02],[1,.93]]]){
        ctx.globalAlpha=.56;ctx.beginPath();
        for(const xy of path)ctx.lineTo(...loc(...xy));
        ctx.stroke();for(const xy of path)point(...loc(...xy),2.4,.94,true);
      }
      for(let i=0;i<50;i++){
        const z=i/25*P;
        point(...loc(.5+.072*Math.sin(z)**3,.48-.022*(13*Math.cos(z)-5*Math.cos(z*2)-2*Math.cos(z*3)-Math.cos(z*4))),1.8,.7+.3*Math.sin(z*2+time*2),i%14===0);
      }
      const f=Math.max(0,1-t)**3;
      for(const [x,y,dx,dy,k] of letters){
        if(k<.9&&t>1.25)continue;
        const pulse=.5+.5*Math.sin(k*110+time*1.75);
        point(b.left+x+dx*f,b.top+y+dy*f,.52+1.3*k,(k<.9?Math.max(0,1-t*.8):.95)*pulse,k>.97);
      }
      ctx.globalAlpha=1;
    }
    window.addEventListener('resize',layout);layout();document.fonts?.ready.then(layout);
    if(!reduce)raf=requestAnimationFrame(paint);
    return dispose;
  };
})();
