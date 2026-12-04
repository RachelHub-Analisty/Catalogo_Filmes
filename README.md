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

Como é um site estático, qualquer hospedagem de arquivos estáticos serve. Duas
opções simples:

### Netlify (recomendado, sem configurar quase nada)

- **Mais fácil:** entre em [app.netlify.com/drop](https://app.netlify.com/drop)
  e arraste a pasta `dist/` gerada pelo build. Você recebe um endereço na hora.
- **Conectando o repositório:** o arquivo `netlify.toml` já está configurado
  (comando `npm run build`, pasta `dist`). Basta conectar este repositório no
  Netlify.

Depois, salve o endereço nos **favoritos** do navegador e abra quando quiser.

### GitHub Pages

Também funciona, mas se o site ficar em `usuario.github.io/nome-do-repo/`, é
preciso ajustar o `base` no `vite.config.ts` para `'/nome-do-repo/'` antes do
build.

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
