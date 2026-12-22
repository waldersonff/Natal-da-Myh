# Nosso Natal

Aplicação Next.js para publicar a árvore de Natal na Vercel. Esta versão é
somente leitura: o convite funciona, mas o painel online, as APIs de edição e
os uploads ficam desativados. O painel HTML portátil continua independente.

## Preparar

Use Node.js 22.13 ou superior. Se os arquivos criptografados ainda não existirem,
extraia o pacote completo e execute `node preparar-fonte.mjs` dentro de `Fonte`.
O comando lê `Myrela/Surpresa-Myrela.html` e cria os dados criptografados e
`.env.local`. Nunca envie `.env.local` ao Git.

```sh
npm ci
npm run dev
```

Abra `http://localhost:5173`. Para verificar a compilação de produção, execute
`npm run build`.

## Publicar na Vercel pelo Git

1. Envie ao repositório o código e os arquivos criptografados
   `lib/gift.json`, `lib/carta.json` e `public/assets/noite-v6.bin`.
2. Nunca envie `.env.local` nem copie seus valores para o código.
   Se for versionar a pasta que contém `Fonte`, mantenha `Myrela/` e
   `Walderson/` fora do Git: os HTMLs dessas pastas contêm o convite e dados
   pessoais; o `.gitignore` na pasta externa já os exclui.
3. Importe o repositório na Vercel. Se `Fonte` estiver dentro de um repositório
   maior, configure `Fonte` como **Root Directory**.
4. Em **Settings → Environment Variables**, configure `NATAL_LINK` e
   `NATAL_MEDIA` com os valores do `.env.local`. Marque os ambientes necessários
   (Production e Preview) e faça um novo deploy.
5. O link de convite é a URL do site seguida por `#` e pelo valor de `NATAL_LINK`.
   O fragmento não é enviado automaticamente ao servidor; o convite usa-o para
   autorizar as chamadas de leitura.

O `vercel.json` seleciona Next.js e usa `npm ci` e `npm run build`. Não é
necessário provisionar banco de dados ou armazenamento Blob para esta versão.

## Limitações desta publicação

- O conteúdo exibido vem dos dados criptografados preparados localmente; não há
  persistência de edições online.
- `/admin` e as APIs administrativas retornam 404.
- Não há endpoint para upload de mídia.
- Os arquivos HTML de `Myrela/` e `Walderson/` são independentes da aplicação
  hospedada; alterações neles não atualizam o site.

Veja [INSTALACAO.md](./INSTALACAO.md) para os passos detalhados.
