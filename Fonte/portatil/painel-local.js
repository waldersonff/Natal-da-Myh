// Componentes do painel em arquivo único. A surpresa só inclui o modelo da visitante.
const pacote = JSON.parse(document.querySelector('#dados-locais').textContent);
const album = pacote.dados;
const introSong = 'assets/noite-v6.bin';
const localSrc = s=>s;
const codigoSeguro = obj=>JSON.stringify(obj).replaceAll('<','\\u003c');
const criarId = ()=>crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const criarHTML = (modelo, dados)=>modelo.replace('<!--DADOS-LOCAIS-->',()=>'<script id="dados-locais" type="application/json">'+codigoSeguro(dados)+'</script>');

function copiaDoPainel(config){
  return criarHTML(pacote.painel,{...pacote,dados:config});
}
function paraVisitante(config,silenciosa=false){
  const used = new Set(albumOrder(config));
  return {
    ...config,
    moments:config.moments.map(({pic})=>({pic})),
    photos:config.photos.map(({src,horizontal,x,y,z},i)=>({x,y,z,horizontal,src:used.has(i)?src:''})),
    gifts:config.gifts.map(({art,title,highlight,text})=>({title,highlight,text,art,imageSrc:pacote.temas[art]})),
    playlist:silenciosa ? [] : config.playlist.filter(t=>t.url.startsWith('data:audio/')).map(({url,bpm})=>({url,bpm}))
  };
}
function portable(config){
  const guest=paraVisitante(config);
  return pacote.cartao.replace('/*DADOS-DO-CONVITE*/',()=>codigoSeguro(guest));
}
function abrirPrevia(){
  frameReady=false;
  frame.srcdoc=pacote.cartao
    .replace('/*DADOS-DO-CONVITE*/','null')
    .replace(/const preview=window\.parent[^\n]+;/,'const preview=true;')
    .replace('initialize(window.NATAL);',()=>pacote.receptor);
}
function comoVisitante(){
  if(busy||!validate())return;
  const blob=new Blob([portable({...cfg,id:criarId()})],{type:'text/html;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),120000);
}
function extraHTML(){
  return panel('<h2>Arquivo para enviar</h2><p class="hint">Clique em “Baixar surpresa” para gerar o convite com as edições atuais. Envie só o HTML do convite. A música começa ao abrir o envelope.</p><div class="actions"><button class="subtle" id="viewGuest">Ver convite</button><button class="primary" id="createGuest">Baixar surpresa</button></div>')+
    panel('<h2>Seu painel pessoal</h2><p class="hint">“Salvar painel” baixa uma nova cópia editável. Para continuar depois, abra a cópia mais recente. Suas edições ficam no computador e o site publicado permanece como está.</p><button class="subtle" id="keepLocal">Salvar painel</button>');
}
function extraBind(){
  $('#viewGuest').onclick=comoVisitante;
  $('#createGuest').onclick=download;
  $('#keepLocal').onclick=save;
}
function save(){
  if(busy||!validate())return;
  lock(true,'Preparando painel…');
  try {
    const data={...cfg,id:criarId()};
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([copiaDoPainel(data)],{type:'text/html;charset=utf-8'}));
    a.href=url;a.download='Painel-Nosso-Natal-'+cfg.year+'.html';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),120000);
    dirty=false;updated=Date.now();
    notify('Confira o download. Abra o novo painel para continuar a edição depois.');
  } catch {notify('Não foi possível gerar a cópia. Confira o espaço disponível e tente novamente.')}
  finally {lock(false)}
}

