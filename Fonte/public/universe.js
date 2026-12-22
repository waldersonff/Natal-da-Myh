'use strict';
const universe=(()=>{
 let tilting=false,configured=false,stopIntro;
 function move(x,y){
   if(mobileMotion.matches||overlay.open||!started)return;
   const clamp=v=>Math.max(-1,Math.min(1,v));x=clamp(x);y=clamp(y);
   pineTilt(x,y);$('#sky').style.translate=(x*-10)+'px '+(y*-6)+'px';
 }
 function setTilt(){
   if(tilting)return;tilting=true;let base;
   window.addEventListener('deviceorientation',e=>{if(e.gamma==null||e.beta==null)return;if(base==null)base=e.beta;move(e.gamma/22,(e.beta-base)/27)},{passive:true});
 }
 function setup(){
  $('#gate').hidden=true;
  if(configured)return;configured=true;
  $('#scene').addEventListener('pointermove',e=>move(2*e.clientX/innerWidth-1,2*e.clientY/innerHeight-1),{passive:true});
  $('#scene').addEventListener('pointerleave',()=>move(0,0));
  if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission!=='function')setTilt();
 }
 function intro(){
  stopIntro?.();$('#cover').hidden=true;
  stopIntro=winterIntro(cfg,()=>{
    if(started)return;
    started=ready=true;scene.classList.add('begun');$('#outside').inert=false;
    $('#sound').hidden=!!preview;
    if(seen.size===14)celebrate(false);else progress();
    requestAnimationFrame(()=>{fitNames();$('#topper').focus({preventScroll:true})});
  },()=>{if(!preview){wmMusic.start({...cfg,music});if(music)wmMusic.wind();celebrationFX('tap')}});
 }
 return {setup,intro,clear:()=>stopIntro?.()};
})();
