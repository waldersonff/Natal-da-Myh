# Instalação e publicação

Esta aplicação publica o convite em modo somente leitura na Vercel. O painel
online e as APIs de edição/uploads foram desativados; não é necessário configurar
Cloudflare D1/R2, Neon ou Vercel Blob.

## Preparação local

Requisitos: Node.js 22.13 ou superior e npm.

Extraia o pacote completo, mantendo `Fonte` e `Myrela` lado a lado. Na pasta
`Fonte`, gere os dados criptografados se eles ainda não estiverem presentes:

```sh
node preparar-fonte.mjs
npm ci
npm run dev
```

O primeiro comando cria `lib/gift.json`, `lib/carta.json`,
`public/assets/noite-v6.bin` e `.env.local`. Os três primeiros arquivos são
necessários para a aplicação; `.env.local` contém as chaves privadas. O Git
ignora `.env.local`; nunca remova essa proteção nem publique seus valores.

Abra `http://localhost:5173`. Para uma compilação de produção local:

```sh
npm run build
npm start
```

## Configuração da Vercel

1. Inclua no Git o código e os arquivos criptografados gerados
   (`lib/gift.json`, `lib/carta.json` e `public/assets/noite-v6.bin`).
2. Não inclua `.env.local`, `.dev.vars` ou quaisquer chaves.
3. Importe o repositório na Vercel. Se a pasta `Fonte` estiver dentro do
   repositório, defina `Fonte` como **Root Directory**.
4. Adicione em **Settings → Environment Variables**:
   - `NATAL_LINK`
   - `NATAL_MEDIA`

   Copie os valores correspondentes de `.env.local` localmente. Marque
   Production e Preview conforme necessário e faça o deploy novamente.
5. Use o domínio do deploy mais `#` e o valor de `NATAL_LINK` como URL do
   convite, por exemplo `https://seu-site.vercel.app/#<NATAL_LINK>`.

O projeto usa o framework Next.js e as configurações de build declaradas em
`vercel.json`. O build não precisa de credenciais, mas as rotas do convite
precisam das duas variáveis em tempo de execução.

## Privacidade e limites

O convite exige o fragmento secreto `NATAL_LINK`; sem ele, as rotas de dados e
fotos recusam o acesso. O fragmento é enviado apenas nas chamadas de API do
convite. `NATAL_MEDIA` descriptografa fotos do pacote, e ambas as chaves devem
permanecer fora do Git.

Esta publicação não salva alterações online. Para editar conteúdo, use o painel
HTML portátil e gere/atualize os dados localmente antes de publicar uma nova
versão. O painel `/admin`, os endpoints administrativos e uploads retornam 404.
