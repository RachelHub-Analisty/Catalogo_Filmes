# Catálogo de Filmes no Streaming — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Um site pessoal (Brasil, pt-BR) para buscar filmes, ver em quais streamings estão disponíveis, acompanhar novidades e manter listas "já assisti" / "quero assistir".

**Architecture:** SPA em React que chama a API do TMDB direto do navegador. Sem back-end: a chave da API e as listas ficam em localStorage. Publicado como arquivos estáticos. Camadas separadas: cliente da API (`src/api`), persistência (`src/storage`), estado de React (`src/hooks`) e componentes de UI (`src/components`).

**Tech Stack:** React 18 + Vite + TypeScript, CSS Modules, Vitest + React Testing Library (jsdom) para testes.

**Spec:** `docs/superpowers/specs/2026-12-02-catalogo-filmes-streaming-design.md`

## Global Constraints

- Linguagem do projeto: **TypeScript**. Estilo: **CSS Modules** (sem Tailwind/outras libs de UI).
- Todas as chamadas ao TMDB usam `language=pt-BR`; buscas e discover usam `region=BR` / `watch_region=BR`.
- Autenticação TMDB: cabeçalho `Authorization: Bearer <token>`, onde `<token>` é o API Read Access Token (v4) **colado pelo usuário** e guardado só em localStorage. Nunca embutir token no código.
- Discover de "Novidades" filtra por `with_watch_monetization_types=flatrate`.
- Detalhe do filme mostra provedores em categorias: `flatrate`, `free`, `ads`, `rent`, `buy`.
- Base de imagens: `https://image.tmdb.org/t/p/<size><poster_path>`.
- Atribuição obrigatória, texto exato: **"Este produto usa a API do TMDB mas não é endossado nem certificado pelo TMDB."** mais atribuição ao **JustWatch** pela disponibilidade de streaming.
- Toda leitura/escrita em localStorage protegida por `try/catch`.
- Chave versionada de armazenamento: `catalogo-filmes/v1/library` (listas) e `catalogo-filmes/v1/token` (chave).

## Review Focus

- **Token ausente ou inválido:** sem token salvo, o app mostra a tela de configuração; com token inválido (401), mostra erro claro e caminho para corrigir a chave — não tela em branco. → Tasks 2, 5, 9.
- **Filme sem provedores no Brasil (`results.BR` ausente/vazio):** o detalhe mostra "Não disponível em streaming no Brasil", sem quebrar. → Tasks 4, 9.
- **localStorage indisponível/bloqueado (navegação anônima):** leituras retornam vazio e escritas falham silenciosamente; o app ainda renderiza. → Tasks 2, 3.
- **Busca sem resultados:** mostra "Nenhum filme encontrado", não grade vazia sem explicação. → Task 8.
- **`poster_path` nulo:** card e detalhe mostram um placeholder, não imagem quebrada. → Task 7.

---

### Task 1: Scaffold do projeto + ambiente de testes

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `src/test/setup.ts`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: `App` (componente React default-export em `src/App.tsx`); scripts npm `dev`, `build`, `preview`, `test`.

- [ ] **Step 1: Scaffold** — inicializar projeto Vite React+TS em `c:\Claude.Cloude`, adicionar dev-deps `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`. Configurar `vite.config.ts` com `test.environment = 'jsdom'`, `test.globals = true`, `test.setupFiles = 'src/test/setup.ts'`. Em `setup.ts`, importar `@testing-library/jest-dom`.

- [ ] **Step 2: Write the failing test** em `src/App.test.tsx`:

```tsx
test('mostra o título do app', () => {
  render(<App />);
  expect(screen.getByText('Catálogo de Filmes')).toBeInTheDocument();
});
```

- [ ] **Step 3: Run test to verify it fails** — `npx vitest run src/App.test.tsx` → FAIL (texto ausente).
- [ ] **Step 4: Implement** `App` em `src/App.tsx` renderizando um cabeçalho com "Catálogo de Filmes". `src/main.tsx` monta `<App />` em `#root`.
- [ ] **Step 5: Run test** → PASS. Rodar também `npx tsc --noEmit` sem erros.
- [ ] **Step 6: Commit** — `feat: scaffold do projeto Vite React TS com Vitest`.

---

### Task 2: Persistência da chave da API

**Files:**
- Create: `src/storage/apiKey.ts`
- Test: `src/storage/apiKey.test.ts`

**Interfaces:**
- Produces: `getApiToken(): string | null`, `setApiToken(token: string): void`, `clearApiToken(): void`. Chave de storage: `catalogo-filmes/v1/token`.

- [ ] **Step 1: Write the failing test** cobrindo: `setApiToken` então `getApiToken` retorna o valor; `clearApiToken` faz `getApiToken` retornar `null`; sem nada salvo retorna `null`; quando `localStorage.setItem` lança (simular mock que lança), `setApiToken` não propaga erro e `getApiToken` retorna `null`.
- [ ] **Step 2: Run test** → FAIL.
- [ ] **Step 3: Implement** as três funções com acesso a `localStorage` dentro de `try/catch` (retornando `null`/no-op em falha).
- [ ] **Step 4: Run test** → PASS.
- [ ] **Step 5: Commit** — `feat: persistência da chave da API em localStorage`.

---

### Task 3: Persistência das listas (já assisti / quero assistir)

**Files:**
- Create: `src/storage/library.ts`, `src/storage/library.types.ts`
- Test: `src/storage/library.test.ts`

**Interfaces:**
- Produces:
  - `type LibraryStatus = 'assistido' | 'quero_assistir'`
  - `interface LibraryEntry { id: number; title: string; posterPath: string | null; year: string | null; status: LibraryStatus; addedAt: string }`
  - `type MovieSummary = Pick<LibraryEntry, 'id' | 'title' | 'posterPath' | 'year'>`
  - `getLibrary(): LibraryEntry[]`
  - `getStatus(id: number): LibraryStatus | null`
  - `setStatus(movie: MovieSummary, status: LibraryStatus): void` (insere ou atualiza; um filme tem um status por vez)
  - `removeEntry(id: number): void`
- Chave de storage: `catalogo-filmes/v1/library`.

- [ ] **Step 1: Write the failing test** cobrindo: `setStatus` novo filho → aparece em `getLibrary` com `addedAt` ISO; `getStatus` retorna o status; `setStatus` no mesmo id com outro status **atualiza** (não duplica); `removeEntry` remove; `getStatus` de id ausente → `null`; `getLibrary` quando `localStorage.getItem` lança → `[]`.
- [ ] **Step 2: Run test** → FAIL.
- [ ] **Step 3: Implement** lendo/gravando o array JSON sob a chave versionada, dentro de `try/catch`. `setStatus` usa `addedAt = new Date().toISOString()` em inserção.
- [ ] **Step 4: Run test** → PASS.
- [ ] **Step 5: Commit** — `feat: persistência das listas de filmes`.

---

### Task 4: Cliente da API do TMDB

**Files:**
- Create: `src/api/tmdb.ts`, `src/api/tmdb.types.ts`
- Test: `src/api/tmdb.test.ts`

**Interfaces:**
- Consumes: `getApiToken` (Task 2).
- Produces:
  - `interface Movie { id: number; title: string; posterPath: string | null; year: string | null; voteAverage: number }`
  - `interface Provider { id: number; name: string; logoPath: string }`
  - `interface ProviderGroups { flatrate: Provider[]; free: Provider[]; ads: Provider[]; rent: Provider[]; buy: Provider[]; link: string | null }`
  - `interface MovieDetails extends Movie { overview: string; genres: string[]; providers: ProviderGroups }`
  - `class MissingTokenError extends Error`, `class TmdbError extends Error` (inclui `status`)
  - `searchMovies(query: string): Promise<Movie[]>`
  - `getMovieDetails(id: number): Promise<MovieDetails>`
  - `discoverNewOnStreaming(): Promise<Movie[]>`
  - `posterUrl(path: string | null, size?: string): string | null` (size default `'w500'`; retorna `null` se path nulo)

- [ ] **Step 1: Write the failing tests** com `global.fetch` mockado:
  - `searchMovies` chama URL de `/search/movie` com `query`, `language=pt-BR`, `region=BR` e header `Authorization: Bearer <token>`; mapeia `results` → `Movie[]` (`year` vem dos 4 primeiros dígitos de `release_date`, ou `null`).
  - `getMovieDetails` usa `append_to_response=watch/providers`; extrai `results.BR` nos cinco grupos; quando `results.BR` é ausente, todos os grupos vêm `[]` e `link` = `null`.
  - `discoverNewOnStreaming` chama `/discover/movie` com `watch_region=BR`, `with_watch_monetization_types=flatrate`, `sort_by=primary_release_date.desc`, `language=pt-BR`.
  - Sem token (`getApiToken` → null): qualquer chamada rejeita com `MissingTokenError`.
  - Resposta HTTP 401: rejeita com `TmdbError` com `status === 401`.
  - `posterUrl(null)` → `null`; `posterUrl('/x.jpg')` → `https://image.tmdb.org/t/p/w500/x.jpg`.
- [ ] **Step 2: Run tests** → FAIL.
- [ ] **Step 3: Implement** o cliente. Um helper interno `request(path, params)` monta a URL, injeta o header, trata token ausente e status não-ok. Mapear campos da API para os tipos acima.
- [ ] **Step 4: Run tests** → PASS.
- [ ] **Step 5: Commit** — `feat: cliente da API do TMDB (busca, detalhes, novidades)`.

---

### Task 5: Tela de configuração da chave (ApiKeyGate)

**Files:**
- Create: `src/components/ApiKeyGate.tsx`, `src/components/ApiKeyGate.module.css`
- Test: `src/components/ApiKeyGate.test.tsx`

**Interfaces:**
- Consumes: `setApiToken` (Task 2).
- Produces: `ApiKeyGate({ onSaved }: { onSaved: () => void })` — formulário com um campo de token, botão "Salvar", instrução curta de onde obter o token no TMDB, e (quando aplicável) uma mensagem de erro recebida via prop opcional `errorMessage?: string`.

- [ ] **Step 1: Write the failing test**: digitar um token e clicar "Salvar" chama `setApiToken` com o valor e dispara `onSaved`; salvar com campo vazio não chama `setApiToken`; quando `errorMessage` é passado, o texto aparece.
- [ ] **Step 2: Run test** → FAIL.
- [ ] **Step 3: Implement** o componente (estado local do campo; usa `setApiToken`).
- [ ] **Step 4: Run test** → PASS.
- [ ] **Step 5: Commit** — `feat: tela de configuração da chave do TMDB`.

---

### Task 6: Hook de estado das listas (useLibrary)

**Files:**
- Create: `src/hooks/useLibrary.ts`
- Test: `src/hooks/useLibrary.test.tsx`

**Interfaces:**
- Consumes: `getLibrary`, `getStatus`, `setStatus`, `removeEntry`, `MovieSummary`, `LibraryStatus`, `LibraryEntry` (Task 3).
- Produces: `useLibrary()` → `{ entries: LibraryEntry[]; statusOf(id): LibraryStatus | null; mark(movie: MovieSummary, status: LibraryStatus): void; toggle(movie: MovieSummary, status: LibraryStatus): void; remove(id): void }`. `mark`/`toggle`/`remove` atualizam o estado React e a persistência juntos. `toggle(movie, status)` remove se já está nesse status, senão aplica o status.

- [ ] **Step 1: Write the failing test** (com `renderHook`): estado inicial reflete `getLibrary`; `mark` adiciona e `entries` atualiza; `toggle` no mesmo status remove; `toggle` em status diferente troca; `statusOf` reflete o estado atual.
- [ ] **Step 2: Run test** → FAIL.
- [ ] **Step 3: Implement** o hook sobre as funções da Task 3.
- [ ] **Step 4: Run test** → PASS.
- [ ] **Step 5: Commit** — `feat: hook useLibrary para as listas`.

---

### Task 7: MovieCard e MovieGrid

**Files:**
- Create: `src/components/MovieCard.tsx`, `src/components/MovieCard.module.css`, `src/components/MovieGrid.tsx`, `src/components/MovieGrid.module.css`
- Test: `src/components/MovieCard.test.tsx`, `src/components/MovieGrid.test.tsx`

**Interfaces:**
- Consumes: `Movie`, `posterUrl` (Task 4); `LibraryStatus` (Task 3).
- Produces:
  - `MovieCard({ movie, status, onOpen }: { movie: Movie; status: LibraryStatus | null; onOpen: (id: number) => void })`
  - `MovieGrid({ movies, statusOf, onOpen }: { movies: Movie[]; statusOf: (id: number) => LibraryStatus | null; onOpen: (id: number) => void })`

- [ ] **Step 1: Write the failing tests**: `MovieCard` mostra título e ano; clicar chama `onOpen` com o id; com `posterPath` nulo mostra um placeholder (sem `<img>` quebrada — ex.: elemento com `role`/texto de placeholder); com `status` mostra um selo ("Já assisti"/"Quero assistir"). `MovieGrid` renderiza um card por filme.
- [ ] **Step 2: Run tests** → FAIL.
- [ ] **Step 3: Implement** os componentes usando `posterUrl` e um placeholder quando `null`.
- [ ] **Step 4: Run tests** → PASS.
- [ ] **Step 5: Commit** — `feat: MovieCard e MovieGrid`.

---

### Task 8: Busca (SearchBar + fluxo de resultados)

**Files:**
- Create: `src/components/SearchBar.tsx`, `src/components/SearchBar.module.css`, `src/views/SearchResults.tsx`
- Test: `src/components/SearchBar.test.tsx`, `src/views/SearchResults.test.tsx`

**Interfaces:**
- Consumes: `searchMovies` (Task 4); `MovieGrid` (Task 7).
- Produces:
  - `SearchBar({ onSearch }: { onSearch: (query: string) => void })`
  - `SearchResults({ query, statusOf, onOpen }: { query: string; statusOf; onOpen })` — busca ao montar/quando `query` muda; estados carregando / erro / vazio.

- [ ] **Step 1: Write the failing tests**: `SearchBar` dispara `onSearch` com o texto ao enviar. `SearchResults` (com `searchMovies` mockado) mostra os cards no sucesso; mostra "Nenhum filme encontrado" quando o resultado é `[]`; mostra estado de carregando antes de resolver; mostra mensagem de erro quando a promise rejeita.
- [ ] **Step 2: Run tests** → FAIL.
- [ ] **Step 3: Implement** os componentes (SearchResults gerencia os três estados).
- [ ] **Step 4: Run tests** → PASS.
- [ ] **Step 5: Commit** — `feat: busca de filmes`.

---

### Task 9: Detalhe do filme (MovieDetail + WatchProviders)

**Files:**
- Create: `src/components/WatchProviders.tsx`, `src/components/WatchProviders.module.css`, `src/components/MovieDetail.tsx`, `src/components/MovieDetail.module.css`
- Test: `src/components/WatchProviders.test.tsx`, `src/components/MovieDetail.test.tsx`

**Interfaces:**
- Consumes: `getMovieDetails`, `MovieDetails`, `ProviderGroups`, `posterUrl` (Task 4); `useLibrary` (Task 6) — recebido via props do App.
- Produces:
  - `WatchProviders({ providers }: { providers: ProviderGroups })` — seções rotuladas "Assinatura" (`flatrate`), "Grátis" (`free`), "Grátis com anúncios" (`ads`), "Alugar"/"Comprar" (`rent`/`buy`, discretos). Cada logo é um link para `providers.link` (quando existe), abrindo em nova aba. Quando todos os grupos estão vazios, mostra "Não disponível em streaming no Brasil".
  - `MovieDetail({ movieId, statusOf, onMark, onClose }: { movieId: number; statusOf; onMark: (movie, status) => void; onClose: () => void })` — modal: busca detalhes, mostra capa/título/ano/nota/gêneros/sinopse, `WatchProviders`, e botões "Já assisti" e "Quero assistir" (refletem o status atual e chamam `onMark`).

- [ ] **Step 1: Write the failing tests**: `WatchProviders` lista nomes dos provedores por grupo com os rótulos certos; logos linkam para `link`; grupos todos vazios → texto "Não disponível em streaming no Brasil". `MovieDetail` (com `getMovieDetails` mockado) mostra os dados; clicar "Já assisti" chama `onMark` com status `'assistido'`; botão reflete status vindo de `statusOf`; estado de carregando e de erro cobertos; clicar fechar chama `onClose`.
- [ ] **Step 2: Run tests** → FAIL.
- [ ] **Step 3: Implement** os dois componentes.
- [ ] **Step 4: Run tests** → PASS.
- [ ] **Step 5: Commit** — `feat: detalhe do filme com onde assistir`.

---

### Task 10: Novidades no streaming (view de início)

**Files:**
- Create: `src/views/NewReleases.tsx`
- Test: `src/views/NewReleases.test.tsx`

**Interfaces:**
- Consumes: `discoverNewOnStreaming` (Task 4); `MovieGrid` (Task 7).
- Produces: `NewReleases({ statusOf, onOpen }: { statusOf; onOpen })` — busca ao montar; estados carregando / erro / grade.

- [ ] **Step 1: Write the failing test** (com `discoverNewOnStreaming` mockado): mostra os cards no sucesso; estado de carregando; mensagem de erro no rejeito.
- [ ] **Step 2: Run test** → FAIL.
- [ ] **Step 3: Implement** a view.
- [ ] **Step 4: Run test** → PASS.
- [ ] **Step 5: Commit** — `feat: novidades no streaming`.

---

### Task 11: Minhas listas

**Files:**
- Create: `src/views/MyLists.tsx`, `src/views/MyLists.module.css`
- Test: `src/views/MyLists.test.tsx`

**Interfaces:**
- Consumes: `LibraryEntry` (Task 3); `MovieGrid` (Task 7). Recebe `entries`, `statusOf`, `onOpen` via props.
- Produces: `MyLists({ entries, statusOf, onOpen }: { entries: LibraryEntry[]; statusOf; onOpen })` — duas abas: "Já assisti" (`status === 'assistido'`) e "Quero assistir" (`status === 'quero_assistir'`), cada uma com uma grade; cada aba mostra texto de vazio quando não há filmes.

- [ ] **Step 1: Write the failing test**: com entries mistas, a aba "Já assisti" mostra só os assistidos e "Quero assistir" só os desejados; trocar de aba muda a lista; aba vazia mostra o texto de vazio.
- [ ] **Step 2: Run test** → FAIL.
- [ ] **Step 3: Implement** a view (um `LibraryEntry` satisfaz as props de `Movie` que o grid usa).
- [ ] **Step 4: Run test** → PASS.
- [ ] **Step 5: Commit** — `feat: minhas listas (já assisti / quero assistir)`.

---

### Task 12: Atribuição (TMDB + JustWatch)

**Files:**
- Create: `src/components/Attribution.tsx`, `src/components/Attribution.module.css`
- Test: `src/components/Attribution.test.tsx`
- Adicionar: logo do TMDB em `src/assets/` (arquivo estático).

**Interfaces:**
- Produces: `Attribution()` — rodapé com o logo do TMDB, o texto exato "Este produto usa a API do TMDB mas não é endossado nem certificado pelo TMDB." e a atribuição ao JustWatch pela disponibilidade de streaming.

- [ ] **Step 1: Write the failing test**: o componente contém o texto exato do TMDB e menciona JustWatch; a imagem do logo tem `alt` com "TMDB".
- [ ] **Step 2: Run test** → FAIL.
- [ ] **Step 3: Implement** o componente e adicionar o arquivo do logo.
- [ ] **Step 4: Run test** → PASS.
- [ ] **Step 5: Commit** — `feat: atribuição TMDB e JustWatch`.

---

### Task 13: Integração no App (gate da chave, navegação, montagem)

**Files:**
- Modify: `src/App.tsx`, `src/App.module.css`
- Test: `src/App.test.tsx` (ampliar)

**Interfaces:**
- Consumes: `getApiToken` (Task 2); `useLibrary` (Task 6); `ApiKeyGate` (5); `SearchBar`/`SearchResults` (8); `NewReleases` (10); `MyLists` (11); `MovieDetail` (9); `Attribution` (12); `TmdbError` (4).
- Produces: `App` completo.

- [ ] **Step 1: Write the failing tests**:
  - Sem token salvo (`getApiToken` → null), o App mostra `ApiKeyGate` e **não** mostra a navegação principal; após `onSaved`, passa a mostrar a área principal.
  - Com token salvo, mostra as abas de navegação ("Início", "Minhas listas") e a `NewReleases` por padrão; a `SearchBar` está presente.
  - Buscar algo troca a área para `SearchResults` com a query.
  - Abrir um card mostra o `MovieDetail`; marcar "Já assisti" reflete na aba "Minhas listas".
  - (Review Focus) Quando uma chamada rejeita com `TmdbError` status 401, o App volta a mostrar a `ApiKeyGate` com `errorMessage` de chave inválida.
- [ ] **Step 2: Run tests** → FAIL.
- [ ] **Step 3: Implement** o App: estado de `view` ('inicio' | 'busca' | 'listas'), estado de `openMovieId`, `useLibrary`, gate por `hasToken`, tratamento de 401 que limpa/pede a chave de novo, e `Attribution` no rodapé. Navegação por estado (sem router externo).
- [ ] **Step 4: Run tests** → PASS. Rodar a suíte inteira `npx vitest run` e `npx tsc --noEmit`.
- [ ] **Step 5: Commit** — `feat: integra navegação, gate da chave e detalhe no App`.

---

### Task 14: Build e publicação estática

**Files:**
- Create: `README.md` (como rodar, como obter o token do TMDB, como publicar)
- Modify: configs de deploy conforme o host escolhido (ex.: `netlify.toml` ou config de GitHub Pages em `vite.config.ts` `base`).

**Interfaces:**
- Consumes: todo o app.
- Produces: bundle estático publicável; instruções de uso.

- [ ] **Step 1: Verify** — `npx vitest run` (tudo verde), `npx tsc --noEmit` (sem erros), `npm run build` gera `dist/` sem erros, `npm run preview` abre e o app roda (tela de configuração aparece sem token).
- [ ] **Step 2: Implement** — escrever `README.md` (passo a passo do token do TMDB e da publicação) e a config mínima de deploy do host escolhido.
- [ ] **Step 3: Commit** — `chore: build estático e instruções de publicação`.

---
