// Sem player na tela. A reprodução começa no gesto de abrir a carta.
(() => {
  'use strict';
  let tracks=[], index=0, armed=false, muted=true, context, fx, audio, lights=true;
  let timer, startTime=0, lastBeat=-1, attempts=0, generation=0;
  const enabled=()=>armed&&!muted&&!document.hidden;
  function beat(){
    if(!enabled()||!lights)return;
    const n=audio?Math.floor(audio.currentTime*tracks[index].bpm/60):Math.floor((performance.now()-startTime)/800);
    if(lastBeat!==n){lastBeat=n;window.pineBeat?.()}
  }
  function release(){
    generation++;
    if(audio){
      audio.onended=audio.onerror=null;
      audio.pause();audio.removeAttribute('src');audio.load();audio=null;
    }
  }
  function advance(failed){
    release();
    if(failed)attempts++;else attempts=0;
    if(attempts>=tracks.length)tracks=[];
    index=(index+1)%Math.max(1,tracks.length);
    sync();
  }
  function sync(){
    clearInterval(timer);lastBeat=-1;
    if(!enabled()){
      generation++;audio?.pause();window.chimes.setEnabled(false);muteFx();
      return;
    }
    makeContext();
    timer=setInterval(beat,90);
    window.chimes.setEnabled(!tracks.length);
    if(!tracks.length){window.chimes.start();return}
    if(!audio){
      const a=audio=new Audio();
      a.volume=.52;a.loop=tracks.length===1;
      a.onended=()=>{if(audio===a)advance(false)};
      a.onerror=()=>{if(audio===a)advance(true)};
      a.src=tracks[index].url;
    }
    const id=++generation;
    audio.play()?.then(()=>{if(generation===id)attempts=0}).catch(()=>{if(generation===id&&enabled())advance(true)});
  }
  function setEnabled(value){
    muted=!value;
    if(armed)sync();else window.chimes.setEnabled(false);
  }
  function start(data){
    if(armed)return;
    tracks=(data.playlist||[]).map(t=>({...t,url:localSrc(t.url)})).filter(t=>/^(?:data:audio\/|blob:|\/api\/som\/)/i.test(t.url));
    index=attempts=0;armed=true;muted=!data.music;lights=data.lights;startTime=performance.now();
    sync();
  }
  function stop(){armed=false;release();sync()}
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{audio?.pause();muteFx()});
  window.addEventListener('pageshow',()=>{if(armed)sync()});

  function makeContext(){
    if(muted)return;
    try{
      const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
      if(!context||context.state==='closed'){
        context=new Ctx();fx=context.createGain();fx.connect(context.destination);
      }
      fx.gain.setTargetAtTime(1,context.currentTime,.02);
      if(context.state!=='running')context.resume().catch(()=>{});
      return context;
    }catch{}
  }
  function muteFx(){if(context&&fx)fx.gain.setTargetAtTime(0,context.currentTime,.014)}
  function wind(){
    const c=makeContext();if(!c)return;
    const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),samples=b.getChannelData(0);
    let air=0;
    for(let n=0;n<samples.length;n++){air=(air+.03*(Math.random()*2-1))*.986;samples[n]=air}
    const source=c.createBufferSource(),low=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;
    source.buffer=b;low.type='bandpass';low.Q.value=.69;
    low.frequency.setValueAtTime(240,t);
    low.frequency.exponentialRampToValueAtTime(870,t+.98);
    low.frequency.exponentialRampToValueAtTime(225,t+2.82);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.54,t+.65);
    g.gain.exponentialRampToValueAtTime(.0001,t+2.85);
    source.connect(low).connect(g).connect(fx);
    source.onended=()=>{source.disconnect();g.disconnect();low.disconnect()};source.start();
  }
  function bell(index=0){
    if(!armed||muted||document.hidden)return;
    const c=makeContext();if(!c)return;
    const notes=[74,76,78,81,83,86,88,90,93,95];
    const root=notes[(index+notes.length)%notes.length],t=c.currentTime;
    window.pineBeat?.();
    for(const [mult,level,life] of [[1,.056,1.65],[2.007,.016,.86],[3.91,.008,.39],[5.36,.004,.24]]){
      const osc=c.createOscillator(),gain=c.createGain();
      osc.frequency.value=440*Math.pow(2,(root-69)/12)*mult;
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.008);
      gain.gain.exponentialRampToValueAtTime(.00001,t+life);
      osc.connect(gain).connect(fx);osc.start(t);osc.stop(t+life+.01);
      osc.onended=()=>{osc.disconnect();gain.disconnect()};
    }
  }
  window.wmMusic={start,wind,stop,bell,setEnabled};
})();
