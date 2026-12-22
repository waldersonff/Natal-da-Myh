// Execute com Node.js a partir de uma extração do pacote. Não há downloads.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {Script} from 'node:vm';
const base=fileURLToPath(new URL('../',import.meta.url));
const read=(p)=>readFileSync(resolve(base,p),'utf8');
const panelFile=p=>read('lib/painel/'+p);
const dataURI=(p,type)=>'data:'+type+';base64,'+readFileSync(resolve(base,'public/assets/'+p)).toString('base64');
const original=read('../Myrela/Surpresa-Myrela.html');
const start='<script>window.NATAL=';
const left=original.indexOf(start)+start.length;
const right=original.indexOf(';</script>',left);
if(left<start.length||right<left)throw Error('Use o HTML original do pacote.');
const dados=JSON.parse(original.slice(left,right));
const cartao=original.slice(0,left)+'/*DADOS-DO-CONVITE*/'+original.slice(right);
const temas=Object.fromEntries(dados.gifts.map(g=>[g.art,g.imageSrc]));
if(!['moda','lanche','salao'].every(id=>temas[id]?.startsWith('data:image/webp;')))throw Error('As três imagens dos presentes precisam constar do arquivo original.');
for (const g of dados.gifts) delete g.imageSrc;
dados.playlist.forEach((t,i)=>t.title=i===0?'You Are The Right One':'Música '+(i+1));
const app=read('public/app.js');
const receptor=app.slice(app.indexOf('if(preview){\n  document.body.classList.add'),app.indexOf('}else if(window.NATAL)'))+'}';
const preview=receptor.replace('e.origin!==location.origin||','').replace('},location.origin);', "},'*');");
const common=read('public/album.js').split('// Fragmento')[0];
const logic=read('portatil/painel-local.js');
let editor=panelFile('editor.js');
editor=editor.slice(0,editor.indexOf('async function save(){'))+editor.slice(editor.indexOf('async function download(){'));
editor=editor.slice(0,editor.indexOf('(async()=>{\n try{\n  const result=await readPanel();'))+[
  'cfg=structuredClone(album);connected=ready=true;',
  'for(const v of $$("#visit,#visitSmall"))v.onclick=comoVisitante;',
  "initMenu();sync();render('home');abrirPrevia();resize();"
].join('\n');
editor=editor.replace("['invite','Convite','Copie o link para abrir a árvore da Myrela.']", "['invite','Convite','Escolha qual arquivo deseja guardar ou enviar.']")
 .replace('const safe=structuredClone(cfg);','const safe=paraVisitante(cfg,true);')
 .replace('event.origin===location.origin&&event.source===frame.contentWindow','event.origin==="null"&&event.source===frame.contentWindow')
 .replace('},location.origin);',"},'*');")
 .replace("function changed(){dirty=true;sync();preview()}","let delayPreview;function changed(){dirty=true;sync();clearTimeout(delayPreview);delayPreview=setTimeout(()=>preview(),100)}")
 .replace(/frameReady=false;frame.src='\/cartao.html[^']*'/g,'abrirPrevia()')
 .replaceAll('crypto.randomUUID()','criarId()')
 .replace('Salvar alterações','Salvar painel')
 .replace('A prévia mostra suas edições. Salve para atualizar a árvore.','Guarde uma cópia do painel antes de fechar.')
 .replace('Somente você pode editar esta árvore.','Painel offline. Salvar baixa uma cópia editável.')
 .replace('Versão original','Painel offline')
 .replace('Salvo às ','Cópia gerada às ')
 .replace('Restaurar conteúdo original','Desfazer edições desta sessão')
 .replace('O painel voltará à versão original do convite. A árvore salva só muda quando você salvar novamente.','O painel voltará ao conteúdo do arquivo que você abriu. As cópias já baixadas permanecem iguais.')
 .replace('Recomeçar','Restaurar')
 .replace('Fechar as surpresas mantém seus textos e fotos.','Cada convite exportado começa com os presentes fechados.')
 .replace('<button id="resetSeen" class="subtle">Fechar surpresas neste aparelho</button>','')
 .replace(/^\s*\$\('#resetSeen'\).*$/m,'')
 .replace('Falha ao preparar a cópia. Confira a conexão e tente novamente.','Não foi possível gerar o convite. Verifique as mídias e tente novamente.');
const scripts=[common,logic,panelFile('editorplus.js'),editor];
new Script(scripts.join('\n'));
let painel=panelFile('painel.html')
  .replace('<base href="/">','')
  .replace('Área administrativa • Nosso Natal','Painel offline • Nosso Natal')
  .replace('Área administrativa','Painel offline')
  .replace('src="assets/estrela.webp"','src="'+dataURI('estrela.webp','image/webp')+'"')
  .replace('id="demo" allow="autoplay"','id="demo" sandbox="allow-scripts"')
  .replace(/<a id="visit"[^>]*>Ver convite<\/a>/,'<button id="visit" class="subtle">Ver convite</button>')
  .replace(/<a [^>]*id="visitSmall">Ver convite<\/a>/,'<button id="visitSmall" class="subtle">Ver convite</button>')
  .replace(/<link href="([^"?]+)(?:\?[^"]*)?" rel="stylesheet">/g,(_,name)=>'<style>'+(name==='fotos.css'?read('public/fotos.css'):panelFile(name)).replaceAll(/assets\/([a-z]+\.woff)/g,(_,file)=>dataURI(file,'font/woff'))+'</style>')
  .replace(/<script src="album\.js[^"]*"><\/script>[\s\S]+?<\/body>/,()=>'<!--DADOS-LOCAIS-->\n'+scripts.map(s=>'<script>'+s.replaceAll('</script','<\\/script')+'</script>').join('\n')+'\n</body>');
if(!painel.includes('<!--DADOS-LOCAIS-->')||painel.includes('frame.src=')||painel.includes('readPanel()'))throw Error('Painel incompatível.');
const json=JSON.stringify({painel,cartao,temas,dados,receptor:preview}).replaceAll('<','\\u003c');
const full=painel.replace('<!--DADOS-LOCAIS-->',()=>'<script id="dados-locais" type="application/json">'+json+'</script>');
const out=process.argv[2]||'../Walderson/Painel-Nosso-Natal.html';
writeFileSync(resolve(base,out),full,{flag:'wx'});
console.log('Painel offline gerado em '+out);

