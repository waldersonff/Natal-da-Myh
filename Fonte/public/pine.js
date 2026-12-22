/* Procedural fir. Boughs are generated in object space and reprojected
   on movement. Needles are grouped into reusable transparent sprigs. */
(()=>{
  'use strict';
  const W=1000,H=1380,pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const clip=(v,a,b)=>Math.min(b,Math.max(a,v));
  let seed=24;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const sw=()=>2*rand()-1;
  function sheet(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function stroke(c,paint,size,x,y,u,v){
    c.strokeStyle=paint;c.lineWidth=size;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function circle(c,paint,x,y,r){
    c.fillStyle=paint;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function makeSprig(tone,iced){
    const stamp=sheet(154,96),p=stamp.getContext('2d');
    p.lineCap='round';
    const tint=(s,k=0)=>{
      const u=clip(tone+s,0,5);
      return 'rgb('+Math.round(3+7*u+k)+','+Math.round(29+24*u+k)+','+Math.round(36+17*u+k)+')';
    };
    function leaf(x,y,theta,length,detail,light){
      const a=cos(theta),b=sin(theta);
      const xx=x+length*a, yy=y+length*b;
      stroke(p,tint(light-.9),detail?7:5,x,y,xx,yy);
      stroke(p,tint(light),detail?4:2,x,y,xx,yy);
      for(let n=0;n<=length*.64;n++){
        const q=rand(),side=n%2?1:-1,rot=theta+side*(1.13-.62*q+.35*sw());
        const len=(8+12*rand())*(1-.37*q);
        const x0=x+q*length*a,y0=y+q*length*b;
        const col=light+.6*sw()+q*.37;
        stroke(p,tint(col,side<0?6:0),.9+rand()*1.6,x0,y0,x0+len*cos(rot),y0+len*sin(rot));
      }
      if(iced && light>.02 && theta<0){
        for(let i=0;i<15;i++){
          const q=rand(),h=q*length;
          const dx=x+h*a+sw()*3,dy=y+h*b-4-rand()*5;
          circle(p,i<6?'#89abbd':'#deedf6',dx,dy,rand()*2.5+1.2);
        }
      }
    }
    p.translate(9,47);
    leaf(0,0,0,119,true,-.56);
    for(let k=0;k<12;k++){
      const t=k/12,dir=k%2?1:-1;
      leaf(3+t*97,sw()*2,dir*(.75-.45*t+.15*sw()),(43-t*22)*(1+.16*sw()),false,.53*sw()+.33*t);
    }
    leaf(56,0,-.08,64,false,.63);
    return stamp;
  }
  function gleam(tint){
    const c=sheet(128,128),p=c.getContext('2d'),g=p.createRadialGradient(64,64,0,64,64,64);
    for(const [k,a] of [[0,1],[.055,1],[.1,.73],[.21,.38],[.48,.14],[1,0]])
       g.addColorStop(k,'rgba('+tint+','+a+')');
    circle(p,g,64,64,64);
    return c;
  }
  let scene,fir,canvas,fx,tree,lights,scale,resize,busy=false,mark=0;
  const sprays=[],tufts=[],strands=[],lamps=[],decor=[];
  let aimX=0,aimY=0,ax=0,ay=0,lastYaw=100,lastPitch=100,beat=-1000,lastFrame=-1000;
  let dew,amber,white,distant;
  function geometry(){
    seed=14187;
    for(let j=0;j<5;j++)for(let k=0;k<4;k++)sprays.push(makeSprig(j,k===3));
    amber=gleam('255,176,51');white=gleam('255,247,194');dew=gleam('255,216,106');distant=gleam('174,224,255');
    // Top to bottom, a series of whorls with forks that curve up at the tips.
    for(let level=0;level<16;level++){
      const m=level/15,base=151+level*57.8,r=30+411*m;
      const num=Math.round(9+19*m);
      for(let j=0;j<num;j++){
        const th=tau*(j+.46*level+.24*sw())/num;
        const size=r*(.978+.063*sw());
        const down=(47+94*m)*(1+.18*sw());
        const parts=Math.round(5+10*m);
        for(let k=0;k<parts;k++){
          const q=.24+.76*(k+rand()*.7)/parts;
          const angle=th+(k%2?1:-1)*(.07+.09*rand())*(1.46-q);
          const y=base+down*(1-(1-q)**2)+sw()*13-21*q**5;
          const s=(.29+.29*Math.min(1,m*4)+m*.49)*(.77+rand()*.44);
          tufts.push({
            x:size*q*sin(angle), y,z:size*q*cos(angle), q, a:angle+(k%2?1:-1)*(.14+.45*rand()),
            rise:(1.08-q*1.37)+sw()*.22, s,
            tone:.1+q*2.2+sw()*.75+(1-m)*.6, sprite:rand()<.135?3:Math.floor(rand()*3)
          });
        }
      }
    }
    // Cascading gold swags, with a beaded trim on the lower edge.
    for(let j=0;j<5;j++){
      const y=[361,552,743,928,1100][j],r=[84,163,230,304,382][j];
      const arc=[];
      for(let k=-67;k<=67;k++){
        const u=k/67,a=1.45*u;
        const drape=(14+2.6*j)*cos((1.9+.19*j)*pi*u+.42*j)+12*sin(2.2*u+j*2);
        arc.push([a,r+drape*.21,y+drape,6.5+j*1.6]);
      }
      strands.push(arc);
    }
    for(let j=0;j<12;j++){
      const y=234+81*j,r=55+31*j,n=4+j;
      for(let k=0;k<n;k++){
        const a=(k+rand()*.58)/n*2.94-1.47;
        const h=y+sw()*25+24*sin(a*5+j),z=(r+8)*cos(a);
        lamps.push({x:(r+8)*sin(a),y:h,z,a,phase:rand()*tau,r:2.3+rand()*3.2,tone:rand(),delay:rand(),spark:rand()<.19});
      }
    }
    for(let n=0;n<36;n++){
      const t=Math.sqrt(rand()),y=217+t*910,r=(y-115)*.365;
      const a=sw()*1.36;
      decor.push({x:r*sin(a),y,z:r*cos(a),r:6+rand()*7,col:rand()>.52});
    }
  }
  function project(p,c,s,pitch){
    const x=p.x*c+p.z*s,z=p.z*c-p.x*s;
    const factor=3400/(3400-z*.34);
    p.dx=500+x*factor;p.dy=p.y+z*(.092+pitch);p.depth=z;
  }
  function paint(yaw,pitch){
    const p=tree,c=cos(yaw),s=sin(yaw);
    p.setTransform(scale,0,0,scale,0,0);p.clearRect(0,0,W,H);
    const core=p.createLinearGradient(50,600,950,600);
    core.addColorStop(0,'#174c47');core.addColorStop(.45,'#08272c');core.addColorStop(.86,'#0a2929');core.addColorStop(1,'#1e534b');
    p.fillStyle=core;p.beginPath();p.moveTo(500,123);
    for(let k=0;k<=15;k++)p.lineTo(511+k*26,190+k*66);
    p.quadraticCurveTo(500,1220,100,1130);
    for(let k=15;k>=0;k--)p.lineTo(489-k*26,190+k*66);
    p.closePath();p.fill();
    for(const o of tufts)project(o,c,s,pitch);
    // A stable painter's order avoids popping when the camera changes.
    if(!tufts.ordered){
      tufts.sort((a,b)=>(a.z-a.y*.18)-(b.z-b.y*.18));
      tufts.ordered=true;
    }
    for(const o of tufts){
      if(o.depth<-30&&Math.abs(o.dx-500)<(o.dy-125)*.32)continue;
      const u=sin(o.a+yaw),v=o.rise+cos(o.a+yaw)*.13;
      const mag=Math.hypot(u,v),sz=scale*o.s;
      const a=u/mag,b=v/mag,stretch=sz*(.53+mag*.52);
      const grade=clip(Math.floor(o.tone-.85*u+.0015*o.depth),0,4);
      p.setTransform(a*stretch,b*stretch,-b*sz,a*sz,scale*o.dx,scale*o.dy);
      p.drawImage(sprays[grade*4+o.sprite],-106,-48);
    }
    p.setTransform(scale,0,0,scale,0,0);
    p.lineCap='round';
    for(const strip of strands){
      let prev;
      for(let j=0;j<strip.length;j++){
        const [angle,r,y,size]=strip[j],h=angle+yaw;
        const point={x:r*sin(h),z:r*cos(h),y};
        project(point,1,0,pitch);
        const x=point.dx,b=point.dy;
        const w=size*(.65+.35*cos(h*7+y*.013));
        const f=sin(h*17+y*.014)*.5+.5;
        if(prev){
          const [u,v,l]=prev;
          stroke(p,'#001e23a0',w+4,x,b+3,u,v+3);
          stroke(p,'#a96f2b',w+1,x,b,u,v);
          stroke(p,'rgb('+Math.round(178+73*f)+','+Math.round(111+104*f)+','+Math.round(48+80*f)+')',Math.max(.6,w-1),x,b,u,v);
          stroke(p,'#fff1b3',1.1,x,b-w*.45,u,v-l*.45);
          if(j%2===0){
            circle(p,'#8d5e26',x,b+9,2.7);circle(p,'#ffebae',x-.7,b+8.3,2.1);
          }
        }
        prev=[x,b,w];
      }
    }
    for(const o of decor){
      project(o,c,s,pitch);
      const x=o.dx,y=o.dy,r=o.r;
      const grad=p.createRadialGradient(x-r*.35,y-r*.5,.2,x,y,r);
      grad.addColorStop(0,'#fff2dd');grad.addColorStop(.27,o.col?'#cb3c4f':'#ffdc86');
      grad.addColorStop(.78,o.col?'#76112d':'#b4772d');grad.addColorStop(1,o.col?'#b32739':'#f4c367');
      circle(p,'#00212977',x+2,y+3,r+1.7);
      circle(p,grad,x,y,r);circle(p,'#fffae6',x-r*.36,y-r*.47,1.8);
    }
    for(const b of lamps)project(b,c,s,pitch);
    // DOM buttons remain accessible while following their projected anchors.
    for(const b of fir.querySelectorAll('.orn')){
      const x=parseFloat(b.style.left)*10-500,y=parseFloat(b.style.top)*13.8;
      const z=Math.sqrt(Math.max(0,((y-116)*.47)**2-x*x));
      b.style.translate=(x*(c-1)+z*s)*.1+'cqw '+(z*pitch*.1)+'cqw';
    }
  }
  function illuminate(t){
    const p=lights;
    p.setTransform(scale,0,0,scale,0,0);p.clearRect(0,0,W,H);
    if(scene.classList.contains('quiet'))return;
    const pulse=motion.matches?0:Math.exp((beat-t)/225),level=mark/14;
    p.globalCompositeOperation='lighter';
    for(const b of lamps){
      const v=motion.matches?.64:.58+.27*sin(t*.0022+b.phase)+.15*cos(t*.0046+b.phase);
      const glow=(b.delay<.68+.32*level?1:.28);
      const intensity=glow*(.34+.61*v+.3*pulse+.19*level);
      const x=b.dx,y=b.dy,r=b.r*(.66+.48*intensity);
      const w=(9+1.7*level+3.3*pulse)*r;
      p.globalAlpha=Math.min(1,intensity);
      const tint=b.tone<.13?distant:b.tone<.45?dew:amber;
      p.drawImage(tint,x-w,y-w,w*2,w*2);
      p.drawImage(white,x-w*.33,y-w*.33,w*.66,w*.66);
      circle(p,'#fffde0',x,y,r*.78);
      if(b.spark&&intensity>.64){
        const a=r*(1.2+2.8*intensity);
        stroke(p,'#ffeab1',1.1,x-a,y,x+a,y);
        stroke(p,'#fff7d4',1.1,x,y-a*1.52,x,y+a*1.52);
      }
    }
    p.globalAlpha=1;p.globalCompositeOperation='source-over';
  }
  function animate(t){
    busy=false;
    if(!tree||document.hidden||!scene.classList.contains('begun'))return;
    if(t-lastFrame>=41||motion.matches||scene.classList.contains('quiet')){
      lastFrame=t;
      ax+=(aimX-ax)*.23;ay+=(aimY-ay)*.23;
      const yaw=motion.matches?0:ax*.128,pitch=motion.matches?0:ay*.041;
      if(Math.abs(yaw-lastYaw)>.006||Math.abs(pitch-lastPitch)>.004){
        paint(yaw,pitch);lastYaw=yaw;lastPitch=pitch;
      }
      illuminate(t);
    }
    if(!motion.matches&&(!scene.classList.contains('quiet')||Math.abs(aimX-ax)+Math.abs(aimY-ay)>.01))wake();
  }
  function wake(){
    if(!tree||busy)return;
    busy=true;requestAnimationFrame(animate);
  }
  function fit(){
    const size=Math.min(1030,Math.max(460,Math.round(fir.clientWidth*Math.max(1.4,devicePixelRatio||1))));
    if(canvas.width===size)return;
    scale=size/W;
    for(const c of [canvas,fx]){c.width=size;c.height=Math.ceil(size*H/W)}
    paint(lastYaw=0,lastPitch=0);illuminate(performance.now());wake();
  }
  window.pineTilt=(x,y)=>{
    if(!Number.isFinite(x)||!Number.isFinite(y)||motion.matches)return;
    aimX=clip(x,-1,1);aimY=clip(y,-1,1);wake();
  };
  window.pineBeat=()=>{beat=performance.now();wake()};
  window.pineProgress=n=>{
    mark=clip(Number(n)||0,0,14);
    if(!tree)return;
    fir.style.setProperty('--pine-lit',String(mark/14));
    illuminate(performance.now());wake();
  };
  window.pineStart=()=>{
    if(tree){wake();return}
    fir=document.getElementById('fir');scene=document.getElementById('scene');
    if(!fir||!scene)return;
    try{
      canvas=sheet(1,1);fx=sheet(1,1);
      tree=canvas.getContext('2d');lights=fx.getContext('2d');
      if(!tree||!lights){tree=null;return}
      geometry();
      canvas.className='pine-foliage';fx.className='pine-glow';
      for(const layer of [canvas,fx])layer.setAttribute('aria-hidden','true');
      fit();
      fir.querySelector('.lights').after(canvas,fx);fir.classList.add('pine3d');
      window.pineProgress(mark);
      const mo=new MutationObserver(()=>{illuminate(performance.now());wake()});
      mo.observe(scene,{attributes:true,attributeFilter:['class']});
      document.addEventListener('visibilitychange',wake);
      fir.addEventListener('pointerdown',e=>{
        const b=e.target.closest('.orn');
        if(!b||motion.matches)return;
        const ball=b.querySelector('.ball');
        ball?.animate?.([{rotate:'0deg'},{rotate:'-22deg'},{rotate:'16deg'},{rotate:'-11deg'},{rotate:'6deg'},{rotate:'0deg'}],{duration:970,easing:'ease-out'});
      },{passive:true});
      if(typeof ResizeObserver!=='undefined'){
        resize=new ResizeObserver(fit);resize.observe(fir);
      }else window.addEventListener('resize',fit);
      motion.addEventListener?.('change',()=>{lastFrame=-1000;wake()});
    }catch(e){
      fir.classList.remove('pine3d');canvas?.remove();fx?.remove();tree=null;
    }
  };
})();
