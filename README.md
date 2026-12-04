# Catálogo de Filmes no Streaming

Site pessoal para buscar filmes, descobrir **em quais streamings eles estão
disponíveis no Brasil**, acompanhar **novidades** e manter listas de
**"já assisti"** e **"quero assistir"**.

Os dados vêm da API do [TMDB](https://www.themoviedb.org/) (disponibilidade de
streaming via JustWatch). É um site estático, sem servidor: suas listas e a sua
chave da API ficam salvas apenas no seu navegador.

## 1. Pegar sua chave do TMDB (gratuita)

1. Crie uma conta em [themoviedb.org](https://www.themoviedb.org/signup).
2. Acesse **Configurações → API**:
   [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).
3. Copie o **API Read Access Token** (token de leitura, formato longo que começa
   com `eyJ...`).
4. Na primeira vez que abrir o site, cole esse token na tela de configuração. Ele
   fica salvo só no seu navegador — não vai para o código nem para a internet.

## 2. Rodar no seu computador (desenvolvimento)

Requer [Node.js](https://nodejs.org/) 18+ instalado.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer (algo como `http://localhost:5173`).

## 3. Gerar a versão final (build)

```bash
npm run build
```

Isso cria a pasta `dist/` com o site pronto (arquivos estáticos). Para conferir
localmente a versão final:

```bash
npm run preview
```

## 4. Publicar com um endereço na internet

O site é estático, então já está tudo configurado para as duas formas mais
comuns. Escolha uma. Depois de publicar, salve o endereço nos **favoritos** e
abra quando quiser.

### Opção A — Netlify, arrastando a pasta (mais fácil, sem GitHub)

1. Rode `npm run build` (gera a pasta `dist/`).
2. Entre em [app.netlify.com/drop](https://app.netlify.com/drop) e **arraste a
   pasta `dist/`** para a página.
3. Você recebe um endereço na hora (ex.: `https://algo-aleatorio.netlify.app`).

Para atualizar o site depois, rode `npm run build` de novo e arraste a nova
`dist/`. O arquivo `netlify.toml` (já incluído) também permite **conectar o
repositório** no Netlify, se preferir deploy automático — nesse caso o `base`
fica `/` (padrão), sem ajustes.

### Opção B — GitHub Pages, automático a cada mudança

O fluxo do GitHub Actions já está pronto em
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Ele compila e
publica sozinho a cada `push` na branch `main`, e ajusta o caminho do site
(`VITE_BASE`) automaticamente para o nome do repositório.

1. Crie um repositório no GitHub e envie este projeto para lá (`git remote add
   origin …` e `git push -u origin main`).
2. No GitHub, vá em **Settings → Pages** e, em **Source**, escolha
   **GitHub Actions**.
3. A cada `push` na `main`, o site é publicado em
   `https://SEU-USUARIO.github.io/NOME-DO-REPO/`. O endereço também aparece na
   aba **Actions**, no resumo do deploy.

Nada de senha/segredo é necessário: a sua chave do TMDB é digitada no navegador,
não vai para o build.

## Rodar os testes

```bash
npm test
```

## Observações

- **Uso pessoal.** A chave do TMDB fica no seu navegador. Não divulgue o site
  como um produto para muitas pessoas com a sua chave.
- **"Novidades no streaming"** é uma aproximação: mostra filmes lançados
  recentemente que já estão disponíveis por assinatura no Brasil (o TMDB não
  informa a data exata em que cada filme entrou em cada catálogo).
- Disponibilidade de streaming fornecida pelo **JustWatch**, via API do **TMDB**.
  Este produto usa a API do TMDB mas não é endossado nem certificado pelo TMDB.
