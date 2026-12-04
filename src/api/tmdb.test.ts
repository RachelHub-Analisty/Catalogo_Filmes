import { setApiToken, clearApiToken } from '../storage/apiKey';
import {
  MissingTokenError,
  TmdbError,
  discoverNewOnStreaming,
  getMovieDetails,
  posterUrl,
  searchMovies,
} from './tmdb';

function mockFetch(data: unknown, init?: { ok?: boolean; status?: number }) {
  const fn = vi.fn().mockResolvedValue({
    ok: init?.ok ?? true,
    status: init?.status ?? 200,
    json: async () => data,
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

beforeEach(() => {
  localStorage.clear();
  setApiToken('test-token');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('searchMovies chama /search/movie com os parâmetros e header corretos', async () => {
  const fetchMock = mockFetch({
    results: [
      { id: 1, title: 'Interestelar', poster_path: '/p1.jpg', release_date: '2014-11-05', vote_average: 8.4 },
      { id: 2, title: 'Sem Data', poster_path: null, release_date: '', vote_average: 0 },
    ],
  });

  const movies = await searchMovies('Interestelar');

  const url = String(fetchMock.mock.calls[0][0]);
  const init = fetchMock.mock.calls[0][1] as RequestInit;
  expect(url).toContain('/search/movie');
  expect(url).toContain('query=Interestelar');
  expect(url).toContain('language=pt-BR');
  expect(url).toContain('region=BR');
  expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-token');

  expect(movies).toEqual([
    { id: 1, title: 'Interestelar', posterPath: '/p1.jpg', year: '2014', voteAverage: 8.4 },
    { id: 2, title: 'Sem Data', posterPath: null, year: null, voteAverage: 0 },
  ]);
});

test('getMovieDetails extrai os grupos de provedores de results.BR', async () => {
  mockFetch({
    id: 5,
    title: 'Duna',
    poster_path: '/duna.jpg',
    release_date: '2021-10-21',
    vote_average: 8.0,
    overview: 'Paul Atreides...',
    genres: [{ id: 878, name: 'Ficção científica' }, { id: 12, name: 'Aventura' }],
    'watch/providers': {
      results: {
        BR: {
          link: 'https://www.themoviedb.org/movie/5/watch',
          flatrate: [{ provider_id: 8, provider_name: 'Netflix', logo_path: '/net.jpg' }],
          rent: [{ provider_id: 2, provider_name: 'Apple TV', logo_path: '/apple.jpg' }],
        },
      },
    },
  });

  const details = await getMovieDetails(5);

  expect(details.title).toBe('Duna');
  expect(details.genres).toEqual(['Ficção científica', 'Aventura']);
  expect(details.providers.flatrate).toEqual([{ id: 8, name: 'Netflix', logoPath: '/net.jpg' }]);
  expect(details.providers.rent).toEqual([{ id: 2, name: 'Apple TV', logoPath: '/apple.jpg' }]);
  expect(details.providers.free).toEqual([]);
  expect(details.providers.ads).toEqual([]);
  expect(details.providers.buy).toEqual([]);
  expect(details.providers.link).toBe('https://www.themoviedb.org/movie/5/watch');
});

test('getMovieDetails devolve grupos vazios quando results.BR não existe', async () => {
  mockFetch({
    id: 7,
    title: 'Obscuro',
    poster_path: null,
    release_date: '2000-01-01',
    vote_average: 5,
    overview: '',
    genres: [],
    'watch/providers': { results: {} },
  });

  const details = await getMovieDetails(7);

  expect(details.providers.flatrate).toEqual([]);
  expect(details.providers.free).toEqual([]);
  expect(details.providers.ads).toEqual([]);
  expect(details.providers.rent).toEqual([]);
  expect(details.providers.buy).toEqual([]);
  expect(details.providers.link).toBeNull();
});

test('discoverNewOnStreaming chama /discover/movie com os filtros de streaming', async () => {
  const fetchMock = mockFetch({ results: [] });

  await discoverNewOnStreaming();

  const url = String(fetchMock.mock.calls[0][0]);
  expect(url).toContain('/discover/movie');
  expect(url).toContain('watch_region=BR');
  expect(url).toContain('with_watch_monetization_types=flatrate');
  expect(url).toContain('sort_by=primary_release_date.desc');
  expect(url).toContain('language=pt-BR');
});

test('sem token salvo, as chamadas rejeitam com MissingTokenError', async () => {
  clearApiToken();
  mockFetch({ results: [] });
  await expect(searchMovies('x')).rejects.toBeInstanceOf(MissingTokenError);
});

test('resposta 401 rejeita com TmdbError com status 401', async () => {
  mockFetch({ status_message: 'Invalid API key' }, { ok: false, status: 401 });
  await expect(getMovieDetails(1)).rejects.toMatchObject({ status: 401 });
  await expect(getMovieDetails(1)).rejects.toBeInstanceOf(TmdbError);
});

test('posterUrl monta a URL da imagem ou retorna null', () => {
  expect(posterUrl(null)).toBeNull();
  expect(posterUrl('/x.jpg')).toBe('https://image.tmdb.org/t/p/w500/x.jpg');
  expect(posterUrl('/x.jpg', 'w342')).toBe('https://image.tmdb.org/t/p/w342/x.jpg');
});
