/* Extended controls for the owner's private editor. */
(() => {
  'use strict';
  const selected={tracks:0};
  const limit=8000000,accepted='audio/mpeg,audio/mp4,audio/ogg,audio/webm,audio/wav,audio/aac';
  const fileAudio=url=>url===introSong||/^data:audio\//.test(url)||url.startsWith('/api/som/');
  const isYT=url=>{
    try{
      const u=new URL(url),h=u.hostname.replace(/^(www\.|m\.|music\.)/,'');
      if(u.protocol!=='https:'||u.username||u.password||!['youtube.com','youtu.be','youtube-nocookie.com'].includes(h))return false;
      const id=h==='youtu.be'?u.pathname.split('/')[1]:u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1];
      return /^[\w-]{11}$/.test(id||'');
    }catch{return false}
  };
  const media=(url,name)=>'<audio class="exAudio" aria-label="'+esc(name)+'" preload="none" controls src="'+esc(localSrc(url))+'"></audio>';
  const uploadBtn=(id,label,formats=accepted)=>'<label class="inlineUpload">'+icon("upload")+label+'<input type="file" id="'+id+'" accept="'+formats+'"></label>';
  const list=s=>cfg.playlist;
  const max=s=>12;
  const tools=(i,n)=>'<div class="exTools"><button class="subtle" id="exLeft" '+(i?'':'disabled')+'>Mover antes</button><button class="subtle" id="exRight" '+(i+1<n?'':'disabled')+'>Mover depois</button><button class="actionLink exRed" id="exDelete">Excluir</button></div>';
  window.plusHTML=function(s){
    const items=list(s),n=items.length,i=selected[s]=Math.min(selected[s],Math.max(0,n-1));
    const tag='Faixa',p='playlist.'+i+'.';
    const bar='<div class="rowTitle"><h2>'+'Playlist'+' <small class="exCount">'+n+' / '+max(s)+'</small></h2><button type="button" id="exNew" class="primary" '+(n>=max(s)?'disabled':'')+'>+ '+'Nova faixa'+'</button></div>';
    const chooser=n?'<label>'+tag+' para editar<select id="exSelect">'+items.map((o,k)=>'<option value="'+k+'" '+(k===i?'selected':'')+'>'+digits(k+1)+' · '+esc(o.title)+'</option>').join('')+'</select></label>':'';
    const intro='Só os arquivos de áudio tocam ao fundo, em sequência e sem mostrar o título. Links do YouTube ficam aqui como referência. Sem um arquivo, toca o instrumental da árvore.';
    let html=panel(bar+'<p class="hint">'+intro+'</p>'+chooser);
    const item=items[i];
    if(n){
      const audio=fileAudio(item.url);
      html+=panel('<div class="rowTitle"><h2>Faixa '+digits(i+1)+'</h2>'+uploadBtn('exSong',audio?'Trocar arquivo':'Enviar música')+'</div>'+
        input(p+'title','Título da música',85)+
        (audio?media(item.url,item.title)+'<button class="actionLink" id="exURL">Trocar por link do YouTube</button>':
        input(p+'url','Referência do YouTube (não toca no convite)',600,'url','placeholder="https://www.youtube.com/watch?v=…"')+'<a id="exLink" class="actionLink" hidden target="_blank" rel="noopener noreferrer">Conferir no YouTube ↗</a>')+
        input(p+'bpm','Ritmo das luzes (BPM)',3,'number','min="35" max="200" step="1"')+
        '<p class="hint">Ajuste entre 35 e 200 batidas por minuto para acompanhar a música.</p>'+tools(i,n));
    }
    html+= '<p class="hint exFormats">Até 8 MB por áudio. Formatos aceitos incluem MP3, M4A, OGG, WebM, WAV e AAC. Use arquivos que você tenha permissão para compartilhar.</p>';
    return '<div class="exWrap">'+html+'</div>';
  };
  function audioData(blob){
    if(!blob.size||blob.size>limit)throw Error('Escolha um áudio de até 8 MB.');
    const mime=blob.type.split(';')[0].toLowerCase();
    const type=({'audio/x-wav':'audio/wav','audio/x-m4a':'audio/mp4','audio/mp3':'audio/mpeg','audio/x-aac':'audio/aac'})[mime]||mime;
    if(!accepted.split(',').includes(type))throw Error('Formato não reconhecido. Tente um arquivo MP3 ou M4A.');
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onerror=()=>reject(Error('Não foi possível ler o áudio. Tente outro arquivo.'));
      reader.onload=()=>resolve(reader.result);
      reader.readAsDataURL(blob.slice(0,blob.size,type));
    });
  }
  async function load(file,action){
    if(!file||busy)return;
    lock(true,'Preparando arquivo…');
    try{await action(file);render(section,false);changed();notify('Arquivo preparado. Salve para atualizar a surpresa.')}
    catch(err){notify(err.message||'Não foi possível abrir o arquivo. Tente novamente.')}
    finally{lock(false)}
  }
  window.plusBind=function(s){
    const items=list(s),n=items.length,i=selected[s],item=items[i];
    const click=(id,action)=>{const e=$('#ex'+id);if(e)e.onclick=action};
    const change=(id,action)=>{const e=$('#ex'+id);if(e)e.onchange=()=>load(e.files[0],action)};
    function refresh(k=i){selected[s]=Math.max(0,k);render(s,false);changed()}
    click('New',()=>{
      if(n>=max(s))return;
      items.push({title:'Nova faixa',url:'',bpm:100});
      refresh(n);
      const title=$('[data-field$=".title"]',area);title?.focus();title?.select();
    });
    if(!n)return;
    const select=$('#exSelect');
    select.onchange=()=>{selected[s]=Number(select.value);render(s,false);$('#exSelect').focus({preventScroll:true})};
    const title=$('[data-field$=".title"]',area);
    title.oninput=()=>{select.options[i].textContent=digits(i+1)+' · '+title.value};
    const move=k=>{if(k>=0&&k<n){[items[i],items[k]]=[items[k],items[i]];refresh(k)}};
    click('Left',()=>move(i-1));click('Right',()=>move(i+1));
    click('Delete',()=>modal('Excluir a música?','A mudança entra na surpresa depois de salvar.','Excluir',()=>{items.splice(i,1);refresh(i)}));
    change('Song',async f=>{
      item.url=await audioData(f);
      if(!item.title.trim()||item.title==='Nova faixa')item.title=f.name.replace(/\.[^.]+$/,'').slice(0,85)||'Minha música';
    });
    click('URL',()=>modal('Usar um link?','O áudio desta faixa será substituído por um link do YouTube.','Trocar',()=>{item.url='';refresh();$('[data-field$=".url"]',area)?.focus()}));
    const url=$('[data-field$=".url"]',area),link=$('#exLink');
    if(url&&link){
      const update=()=>{link.hidden=!isYT(url.value);url.setCustomValidity(url.value&&link.hidden?'Use um link de vídeo do YouTube.':'');if(!link.hidden)link.href=url.value};
      url.oninput=update;update();
    }
  };
  window.plusValidate=function(){
    function bad(s,i,field,message){
      selected[s]=i;render(s);
      const el=$('[data-field$=".'+field+'"]',area);
      el?.focus();el?.reportValidity();notify(message);return false;
    }
    for(const [i,m] of (cfg.playlist||[]).entries()){
      if(!m.title.trim())return bad('tracks',i,'title','Preencha o título da música.');
      if(!fileAudio(m.url)&&!isYT(m.url))return bad('tracks',i,'url','Cole um link do YouTube ou envie um áudio.');
      if(!Number.isInteger(m.bpm)||m.bpm<35||m.bpm>200)return bad('tracks',i,'bpm','Informe um ritmo inteiro de 35 a 200 BPM.');
    }
    return true;
  };
})();
