# Catálogo de Filmes no Streaming — Documento de Design

**Data:** 2026-12-02
**Status:** rascunho para aprovação

## Intenção e o porquê

Um site pessoal onde a pessoa pode (1) **buscar um filme e descobrir em quais
streamings ele está disponível no Brasil**, (2) **ver novidades** que entraram
recentemente nos catálogos de streaming, e (3) **marcar filmes** em duas listas
pessoais: "já assisti" e "quero assistir".

O coração do app é responder **"onde eu assisto esse filme?"** e **"o que tem de
novo pra assistir?"**, com um registro simples do que a pessoa já viu e do que
ela quer ver depois.

Uso **pessoal**, num **computador**, por **uma pessoa só**. Sem login e sem
servidor: as listas ficam salvas no próprio navegador.

## Objetivos

- Buscar filmes por título (em português).
- Ao abrir um filme, mostrar: capa, título, ano, sinopse, nota e **em quais
  serviços de streaming está disponível no Brasil** (assinatura).
- Uma seção "Novidades no streaming": filmes lançados recentemente que já estão
  disponíveis por assinatura no Brasil.
- Marcar/desmarcar qualquer filme como **"já assisti"** ou **"quero assistir"**.
- Uma área "Minhas listas" para ver as duas listas.
- Lembrar essas listas entre sessões (dados salvos no navegador).

## Não-objetivos (fora do escopo desta versão)

- Contas de usuário, login, sincronização entre aparelhos.
- Vários países — **somente Brasil**.
- App nativo de celular (é um site; funciona no navegador do computador).
- Séries de TV — **somente filmes** nesta versão.
- Servidor/back-end próprio.
- Recomendação personalizada, avaliações próprias (dar nota), comentários.

## Anti-objetivos (seria um fracasso mesmo "funcionando")

- Ficar tão poluído que a pessoa não ache rápido **onde assistir** o filme.
- Mostrar disponibilidade de streaming **errada ou de outro país**.
- Ser pensado como produto público (a chave de API é de uso pessoal; ver
  "Riscos e restrições").

## Restrições e decisões já tomadas

- **País:** Brasil (fixo).
- **Idioma:** português do Brasil (`pt-BR`).
- **Plataforma:** site (navegador, no computador).
- **Sem back-end próprio:** dados de "já assisti / quero assistir" ficam no
  navegador (localStorage). O site é publicado como **arquivos estáticos** num
  serviço de hospedagem gratuito (sem servidor de aplicação).
- **Fonte de dados:** API do TMDB (dados de streaming via JustWatch, dentro do
  TMDB).

## Abordagens consideradas

- **A — Site simples sem framework (HTML/CSS/JS puro).** Rápido de começar.
  *Descartada:* com busca, detalhes, duas listas e filtros, o código fica
  desorganizado e difícil de evoluir.
- **B — React + Vite (ESCOLHIDA).** Página única organizada em componentes
  (busca, card, detalhes, listas), boa para a parte interativa e para guardar
  estado; compila para arquivos estáticos. *Troca:* exige Node e um passo de
  build — tratado por mim, a pessoa não precisa mexer.
- **C — Next.js com mini-servidor para esconder a chave.** Esconderia a chave da
  API. *Descartada:* reintroduz a complexidade de servidor/hospedagem que
  decidimos evitar; exagero para uso pessoal.

**Escolhida: B (React + Vite).**

## Como vai ser construído (decisões do design)

### Entrega e como abrir no dia a dia

*(decisão do usuário: abrir por um endereço na internet, salvo nos favoritos.)*

- O site é publicado como **arquivos estáticos** numa hospedagem gratuita
  (ex.: Netlify, Vercel ou GitHub Pages — a escolha fica a cargo do builder).
- A pessoa recebe **um endereço (URL)** e salva nos **favoritos**; abre com um
  clique, como qualquer site, sem terminal.
- É um endereço **privado, de uso pessoal**. As listas e a chave do TMDB ficam
  no navegador da pessoa (não no endereço público).
- Ter um endereço real (origin) evita os problemas de `file://`/CORS que
  surgiriam se o site fosse só um arquivo aberto no disco.

### Stack

- **React + Vite** com **TypeScript** *(decisão minha: TypeScript ajuda a
  evitar erros ao lidar com as respostas da API; pode ser trocado por
  JavaScript se preferir).*
- **Estilização com CSS Modules** (CSS moderno, escopo por componente, sem
  dependências extras) *(decisão minha).*
- Sem biblioteca de estado externa; estado local do React + um módulo de
  persistência em localStorage *(decisão minha; o escopo não justifica mais).*

### Chave da API do TMDB — como é guardada

*(decisão minha, para proteger a chave e não deixá-la no código):*

- Na primeira vez que o site abre, se não houver chave salva, ele mostra uma
  **tela de configuração** pedindo para a pessoa colar o **Token de Leitura
  (API Read Access Token, v4)** do TMDB.
- A chave é salva **no navegador** (localStorage) e usada nas chamadas via
  cabeçalho `Authorization: Bearer <token>`.
- Assim a chave **não fica no código** nem em nenhum arquivo do projeto. Há um
  link/instrução curta na tela explicando onde pegar o token no site do TMDB.
- Existe um lugar nas configurações para **trocar/remover** a chave depois.

### Dados usados do TMDB

- **Busca:** `GET /search/movie` com `query`, `language=pt-BR`, `region=BR`.
- **Detalhes:** `GET /movie/{id}` com `language=pt-BR` e
  `append_to_response=watch/providers`.
- **Onde assistir:** de `watch/providers` → `results.BR`. Mostramos:
  - **`flatrate`** (incluído na assinatura) em destaque;
  - **`free`** (grátis) e **`ads`** (grátis com anúncios) também em destaque,
    rotulados como "Grátis" / "Grátis com anúncios" *(decisão do usuário:
    incluir opções grátis/com anúncios)*;
  - **`rent`/`buy`** (alugar/comprar) de forma secundária/discreta, quando
    existirem.
  - *Decisão minha:* cada logo de serviço é **clicável**, levando ao link do
    JustWatch/serviço que o TMDB retorna (reforça também a atribuição exigida).
- **Novidades no streaming (aproximação):** `GET /discover/movie` com
  `watch_region=BR`, `with_watch_monetization_types=flatrate`,
  `sort_by=primary_release_date.desc`, `language=pt-BR`, filtrando por data de
  lançamento recente e um mínimo de votos para evitar lixo.
  *Limitação conhecida e aceita:* o TMDB não expõe a data exata em que um filme
  "entrou no catálogo" de cada streaming; por isso usamos "lançados
  recentemente e já disponíveis por assinatura no Brasil" como aproximação.
  *Nota:* a seção "Novidades" fica focada em **assinatura** (`flatrate`); as
  opções grátis/com anúncios aparecem no **detalhe** de cada filme, não como
  critério das novidades.
- **Imagens:** URLs montadas a partir da base de imagens do TMDB
  (ex.: `https://image.tmdb.org/t/p/w500<poster_path>`).

### Persistência (localStorage)

- Uma lista de filmes marcados, cada um com um **status**: `assistido` ou
  `quero_assistir` (um filme fica em um status por vez; marcar "já assisti" tira
  de "quero assistir" e vice-versa).
- Guardamos o mínimo para a lista renderizar sem rebuscar na API: `id`, título,
  `poster_path`, ano, e a data em que foi marcado.
- Tudo sob uma chave versionada (ex.: `catalogo-filmes/v1`), com leitura/escrita
  protegidas por `try/catch` (navegador anônimo, armazenamento bloqueado etc.).

### Telas / áreas (página única)

1. **Início:** barra de busca no topo + grade de **"Novidades no streaming"**.
2. **Resultados da busca:** grade de filmes que batem com o texto buscado.
3. **Detalhe do filme** (janela/modal ou página): capa, título, ano, sinopse,
   nota, gêneros, **"Onde assistir"** (logos dos streamings), e botões
   **"Já assisti"** e **"Quero assistir"**.
4. **Minhas listas:** duas abas — "Já assisti" e "Quero assistir".

Em qualquer card de filme, um indicador mostra se ele já está em uma das listas.

### Atribuição obrigatória (exigência do TMDB/JustWatch)

- Incluir o **logo do TMDB** e o texto exigido: *"Este produto usa a API do TMDB
  mas não é endossado nem certificado pelo TMDB."*
- Atribuir os dados de disponibilidade ao **JustWatch** (ex.: "Disponibilidade
  de streaming fornecida pelo JustWatch").

## Riscos e restrições

- **Chave visível no navegador:** como o site chama o TMDB direto do navegador,
  a chave fica acessível a quem inspecionar. Aqui a chave **não** é embutida no
  código publicado — a pessoa cola o próprio token, que fica salvo só no
  navegador dela. Mesmo assim, por ser uso pessoal, o site **não** deve ser
  divulgado como produto para muitas pessoas.
- **Aproximação das "novidades":** ver limitação acima — é "lançados
  recentemente e disponíveis por assinatura", não "entrou ontem na Netflix".
- **Cobertura do JustWatch:** serviços grandes são bem cobertos; catálogos
  menores podem faltar.

## O que fica a cargo do builder

- Organização dos componentes e dos arquivos.
- Detalhes visuais (layout da grade, modal vs página de detalhe, espaçamentos),
  seguindo boa prática de design de front-end.
- Parâmetros finos da aproximação de "novidades" (janela de datas, mínimo de
  votos) para dar uma lista útil.
- Tratamento de estados de carregando / erro / vazio.
