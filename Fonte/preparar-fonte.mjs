#!/usr/bin/env node
/**
 * Prepara uma cópia independente para uso local com Node.js 22.13+.
 * Execute na pasta Fonte, após extrair o pacote por inteiro.
 * O arquivo HTML é lido como texto. Nenhum script dele é executado.
 */
import { createCipheriv, hkdfSync, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = fileURLToPath(new URL('.', import.meta.url));
const local = path => resolve(base, path);
const help = [
  'Comandos para a primeira execução na pasta Fonte',
  '  node preparar-fonte.mjs',
  '  npm ci',
  '  npm run dev',
  '',
  'A hospedagem Vercel publica a árvore em modo somente leitura; o painel online fica desativado.',
  'Guarde .env.local em local privado. Configure NATAL_LINK e NATAL_MEDIA como variáveis',
  'de ambiente privadas no projeto Vercel. Nunca envie esses valores ao Git.'
].join('\n');

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function readSnapshot() {
  const src = local('../Myrela/Surpresa-Myrela.html');
  check(existsSync(src), 'Extraia o ZIP completo, mantendo as pastas Myrela e Fonte lado a lado.');
  const html = readFileSync(src, 'utf8');
  const marker = '<script>window.NATAL=';
  const offset = html.indexOf(marker);
  const end = html.indexOf(';</script>', offset + marker.length);
  check(offset >= 0 && end > offset, 'O arquivo de convite não contém a configuração esperada.');
  let cfg;
  try {
    cfg = JSON.parse(html.slice(offset + marker.length, end));
  } catch {
    throw new Error('A configuração do convite está incompleta.');
  }
  for (const [name, length] of Object.entries({
    photos: 12, moments: 10, colors: 10, gifts: 3, picks: 3, letter: 3, playlist: 1
  })) {
    check(Array.isArray(cfg[name]) && cfg[name].length === length, 'Conteúdo incompatível em ' + name + '. Utilize o HTML original do pacote.');
  }
  check(Array.isArray(cfg.galleryExtras), 'O álbum precisa conter a lista de fotos extras.');
  return cfg;
}

function bytes(url, type) {
  const prefix = 'data:' + type + ';base64,';
  check(typeof url === 'string' && url.startsWith(prefix), 'Mídia incompatível. Utilize o HTML original do pacote.');
  const data = Buffer.from(url.slice(prefix.length), 'base64');
  check(data.length > 0, 'Uma das mídias está vazia.');
  return data;
}

// Mesmo formato usado pelo Worker e pelo leitor de áudio no navegador.
function seal(data, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, cipher.update(data), cipher.final(), cipher.getAuthTag()]);
}
const sealObject = (object, key) => seal(Buffer.from(JSON.stringify(object)), key).toString('base64');

function prepare() {
  const outputs = ['.env.local', 'lib/gift.json', 'lib/carta.json', 'public/assets/noite-v6.bin'];
  for (const path of outputs) {
    check(!existsSync(local(path)), 'Já existe ' + path + '. Nenhum arquivo foi substituído. Continue a instalação ou extraia outra cópia em uma pasta vazia.');
  }
  const cfg = readSnapshot();
  const link = randomBytes(24).toString('hex');
  const media = randomBytes(32);
  const derive = salt => hkdfSync('sha256', link, salt, 'convite', 32);
  const { salutation, letter, closing, post, voucherYear } = cfg;
  const gifts = cfg.gifts.map(({ title, highlight, text, art }) => {
    check(['moda', 'lanche', 'salao'].includes(art), 'Tema de vale inesperado.');
    check(existsSync(local('public/assets/vale-' + art + '.webp')), 'Uma das imagens dos presentes está ausente.');
    return { title, highlight, text, art };
  });
  const carta = { salutation, letter, closing, post, gifts, voucherYear };
  const encrypted = {};
  const photos = cfg.photos.map(({ src, x, y, z, horizontal }, i) => {
    const id = 'wm' + i;
    encrypted[id] = seal(bytes(src, 'image/webp'), media).toString('base64');
    return { src: 'assets/' + id + '.webp', x, y, z, horizontal, label: 'Foto ' + (i + 1) };
  });
  const [track] = cfg.playlist;
  const audio = seal(bytes(track.url, 'audio/mpeg'), derive('natal-wm-audio-v1'));
  const album = {};
  for (const name of [
    'id','to','from','date','ordinal','year','greeting','signature','treeIntro','finalTitle',
    'end','intro','music','snow','lights','speed','colors','galleryExtras','picks'
  ]) album[name] = cfg[name];

  // Campos internos do editor ausentes da versão da visitante recebem valores iniciais.
  Object.assign(album, {
    photos, stamp: cfg.picks[0], voice: '', journal: [],
    playlist: [{ title: 'Música de fundo', url: 'assets/noite-v6.bin', bpm: track.bpm }],
    moments: cfg.moments.map(({ pic }, i) => ({
      pic, title: 'Enfeite ' + (i + 1), text: 'Foto ' + (pic + 1)
    })),
    timerTitle: 'Nosso Natal', mailTitle: 'Carta de Natal',
    cabin: 'Nosso Natal', sad: 'Nosso Natal', miss: 'Nosso Natal', question: 'Nosso Natal'
  });
  encrypted.album = sealObject(album, media);
  const vars = [
    'NATAL_LINK=' + link,
    'NATAL_MEDIA=' + media.toString('hex'), ''
  ].join('\n');
  const contents = [
    vars, JSON.stringify(encrypted),
    JSON.stringify({ content: sealObject(carta, derive('natal-wm-carta-v9')) }),
    audio
  ];
  const created = [];
  try {
    for (let i = 0; i < outputs.length; ++i) {
      const target = local(outputs[i]);
      writeFileSync(target, contents[i], { flag: 'wx', mode: 0o600 });
      created.push(target);
    }
  } catch (error) {
    // Desfaz apenas os arquivos gerados nesta execução.
    for (const path of created.reverse()) unlinkSync(path);
    throw error;
  }
  console.log('Cópia local preparada com novas chaves, 12 fotos, carta, música e 3 vales.');
  console.log('Mantenha .env.local privado e guarde uma cópia de segurança junto dos dados gerados.');
  console.log('Prossiga com npm ci e npm run dev. As edições online estão desativadas nesta publicação.');
}

try {
  const args = process.argv.slice(2);
  if (!args.length) prepare();
  else if (args.length === 1 && ['--help', '-h', '--ajuda'].includes(args[0])) console.log(help);
  else throw new Error('Use node preparar-fonte.mjs --ajuda para ver os comandos.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

