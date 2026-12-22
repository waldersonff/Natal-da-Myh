/* As caixas e os efeitos da árvore. */
(() => {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  let ribbonNo = 0;

  // Uma face por plano. A tampa e o laço se desprendem juntos.
  const walls = ['front','right','back','left'].map(w =>
    '<span class="gf-wall gf-' + w + '"><i></i></span>').join('');
  function bow(paper) {
    const uid = 'laco' + ++ribbonNo;
    const c = paper===1
      ? ['#590e2d','#a50f38','#e83959','#ff9b97','#fff0cf']
      : ['#82461f','#b47b38','#edbd68','#fff0b4','#fffef3'];
    function metal(n,order,x,y) {
      return '<linearGradient id="'+uid+n+'" x2="'+x+'" y2="'+y+'">'+
        [...order].map((k,i)=>'<stop offset="'+i/(order.length-1)+'" stop-color="'+c[k]+'"/>').join('')+'</linearGradient>';
    }
    const g = n => 'fill="url(#'+uid+n+')"';
    const loop = `<path ${g('A')} d="M0 32C-17 8-30-2-40 5C-48 11-49 25-44 31C-38 39-8 35 0 32Z"/>
      <path ${g('B')} d="M-2 32C-24 16-44 13-44 26C-44 34-33 36-2 32Z"/>
      <path fill="${c[0]}" opacity=".8" d="M-3 32Q-37 19-43 24C-46 30-34 36-3 32Z"/>
      <path fill="${c[4]}" opacity=".54" d="M-44 26Q-42 16-24 22Q-42 14-44 26Z"/>
      <path ${g('C')} d="M-5 30Q-25 35-36 49L-24 46L-21 56Q-8 38 1 36Z"/>`;
    return `<svg class="gf-bow" viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg"><defs>
      ${metal('A','1342102','.64','.63')}${metal('B','01230','.08','1')}${metal('C','1234210','1','.32')}${metal('D','123421','1','.15')}
      </defs><g transform="translate(50,0)">${loop}<g transform="scale(-1 1) rotate(-3 0 30)">${loop}</g>
      <path ${g('D')} d="M-7 27Q-7 22 4 23Q10 24 7 37Q5 41-5 39Q-10 37-7 27Z"/>
      <path fill="${c[4]}" opacity=".7" d="M-5 25q5-3 11 1l-8-1-3 5Z"/></g></svg>`;
  }
  window.gift3D = (n = 0) => `
    <span class="gf gf-${n}" aria-hidden="true"><span class="gf-model">
      <span class="gf-body">${walls}<span class="gf-floor"></span></span>
      <span class="gf-cap">${walls}<span class="gf-top"></span>${bow(n)}</span>
      <span class="gf-tag">♥</span>
    </span></span>`;

  const random=(a,b)=>a+Math.random()*(b-a);
  function petalShower(w,h){
    const petals=Array.from({length:Math.min(78,Math.round(w/9)+12)},(_,i)=>({
      x:random(-.03,1.03)*w,r:random(5,13),delay:i?random(0,1670):0,
      life:random(1800,3200),spin:random(0,TAU),k:random(.45,1.25),tint:i%4
    }));
    const colors=[['#ff9b9a','#ac0b34'],['#ffcbc8','#eb274f'],['#f7616d','#870e38'],['#ffb5cb','#ac305b']];
    return (c,t)=>{
      for(const p of petals){
        const u=(t-p.delay)/p.life;
        if(u<0||u>1)continue;
        c.save();
        c.translate(p.x+Math.sin(u*8+p.spin)*45, -20+(h+44)*(u*.55+.45*u*u)+Math.sin(u*15+p.spin)*10);
        c.rotate(p.spin+u*TAU*p.k);
        c.scale(p.r,p.r*Math.cos(u*9+p.spin));
        c.globalAlpha=.88*Math.min(1,5*(1-u));
        const color=c.createLinearGradient(-1,-1,.6,1);
        color.addColorStop(0,colors[p.tint][0]); color.addColorStop(1,colors[p.tint][1]);
        c.fillStyle=color;
        c.beginPath();
        c.moveTo(.1,.94);
        c.bezierCurveTo(-1.35,.4,-1.02,-1.5,-.21,-.92);
        c.bezierCurveTo(.87,-1.46,1.17,.01,.1,.94);
        c.fill();
        c.fillStyle='rgba(255,246,220,.4)';
        c.beginPath();c.moveTo(-.87,-.45);c.quadraticCurveTo(-.78,-1.2,-.19,-.9);c.quadraticCurveTo(-.69,-.92,-.87,-.45);c.fill();
        c.restore();
      }
    };
  }
  function fireworks(w,h){
    const colors=['#ffd27b','#ff829b','#b8ddff','#fff4d2','#e6baff'];
    const bursts=[ [.24,.29,0],[.77,.23,340],[.5,.39,710],[.22,.2,1280],[.8,.4,1630],[.52,.27,2000] ].map(([x,y,start],i)=>({
      x:x*w,y:y*h,start,ink:colors[i%colors.length],radius:Math.min(w*.26,h*.22,202),
      sparks:Array.from({length:74},(_,j)=>{
        const a=j/74*TAU,r=i===5?.96:random(.4,1.09),s=Math.sin(a);
        const x=i===5?s**3:Math.cos(a)*r;
        const y=i===5?-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16:s*r;
        return {x,y,life:random(720,1160),size:random(.8,2.3)};
      })
    }));
    return (c,t)=>{
      c.globalCompositeOperation='lighter';
      c.lineCap='round';
      for(const burst of bursts){
        const age=t-burst.start;
        if(age<0||age>1570)continue;
        c.save();
        c.translate(burst.x,burst.y);
        if(age<400){
          const y=(h-burst.y)*(1-age/400)**1.65;
          c.fillStyle='#fff5c7';c.beginPath();c.arc(0,y,2,0,TAU);c.fill();
          const tail=c.createLinearGradient(0,y,0,y+60);
          tail.addColorStop(0,burst.ink);tail.addColorStop(1,'transparent');c.fillStyle=tail;c.fillRect(-.8,y,1.6,60);
        }else{
          const dt=age-400;
          const flash=c.createRadialGradient(0,0,0,0,0,burst.radius*.85);
          flash.addColorStop(0,burst.ink);flash.addColorStop(1,'transparent');
          c.fillStyle=flash;c.globalAlpha=.75*Math.exp(-dt/140);
          c.fillRect(-burst.radius,-burst.radius,burst.radius*2,burst.radius*2);
          c.strokeStyle=burst.ink;
          c.fillStyle='#fff9dd';
          let n=0;
          for(const s of burst.sparks){
            const u=dt/s.life;
            if(u>1) continue;
            const r=burst.radius*(1-Math.exp(-u*3.6));
            const prev=burst.radius*(1-Math.exp(-Math.max(0,u-.075)*3.6));
            const dy=burst.radius*.29*u*u;
            c.globalAlpha=Math.min(1,(1-u)*1.8)*(.78+.22*Math.cos(dt*.04+n++));
            c.lineWidth=s.size*(1-.44*u);
            c.beginPath();c.moveTo(s.x*prev,s.y*prev+dy*.86);c.lineTo(s.x*r,s.y*r+dy);c.stroke();
            c.fillRect(s.x*r-1,s.y*r+dy-1,2,2);
          }
        }
        c.restore();
      }
    };
  }
  window.celebrationFX = type => {
    if (reduced()||document.hidden||document.body.classList.contains('preview-mode'))return;
    try{ navigator.vibrate?.(type==='fireworks'?[16,52,22]:type==='gift'?[12,36,16]:9) }catch{}
    if(type!=='petals'&&type!=='fireworks')return;
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    document.querySelectorAll('.gf-fx').forEach(el=>el.remove());
    const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,1.75);
    canvas.className='gf-fx';canvas.setAttribute('aria-hidden','true');
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.scale(dpr,dpr);
    const modal=document.getElementById('overlay');
    const isModal=modal?.open;
    const origin=modal?.querySelector('#content')?.firstElementChild;
    (isModal?modal:document.body).append(canvas);
    const draw=type==='petals'?petalShower(w,h):fireworks(w,h);
    const t0=performance.now();
    const stop=type==='petals'?4950:3600;
    let last=-60;
    const animate=now=>{
      const t=now-t0;
      if(!canvas.isConnected || t>=stop || isModal&&(!modal.open || origin&&!origin.isConnected) || !isModal&&modal?.open || reduced()){
        canvas.remove();return;
      }
      if(t-last>22){
        last=t;ctx.clearRect(0,0,w,h);
        draw(ctx,t);
      }
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  };
})();
