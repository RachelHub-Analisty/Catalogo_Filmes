import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  TmdbError,
  discoverNewOnStreaming,
  getMovieDetails,
  searchMovies,
} from './api/tmdb';
import type { Movie, MovieDetails } from './api/tmdb.types';
import { setApiToken } from './storage/apiKey';
import App from './App';

vi.mock('./api/tmdb', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./api/tmdb')>();
  return {
    ...actual,
    discoverNewOnStreaming: vi.fn(),
    searchMovies: vi.fn(),
    getMovieDetails: vi.fn(),
  };
});

const mockedDiscover = vi.mocked(discoverNewOnStreaming);
const mockedSearch = vi.mocked(searchMovies);
const mockedDetails = vi.mocked(getMovieDetails);

const movie: Movie = { id: 10, title: 'Duna', posterPath: null, year: '2021', voteAverage: 8 };
const details: MovieDetails = {
  ...movie,
  overview: 'Arrakis.',
  genres: ['Ficção científica'],
  providers: { flatrate: [], free: [], ads: [], rent: [], buy: [], link: null },
};

beforeEach(() => {
  localStorage.clear();
  mockedDiscover.mockReset().mockResolvedValue([]);
  mockedSearch.mockReset().mockResolvedValue([]);
  mockedDetails.mockReset().mockResolvedValue(details);
});

test('mostra o título do app', () => {
  render(<App />);
  expect(screen.getByText('Catálogo de Filmes')).toBeInTheDocument();
});

test('sem chave salva, mostra a tela de configuração e esconde a navegação', () => {
  render(<App />);
  expect(screen.getByText(/configurar acesso ao tmdb/i)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Início' })).toBeNull();
});

test('após salvar a chave, a área principal aparece', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText(/token/i), 'token-ok');
  await userEvent.click(screen.getByRole('button', { name: /salvar/i }));
  expect(screen.getByRole('button', { name: 'Início' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Minhas listas' })).toBeInTheDocument();
  expect(screen.getByLabelText(/buscar filme/i)).toBeInTheDocument();
});

test('com chave salva, mostra navegação e novidades por padrão', async () => {
  setApiToken('token-ok');
  mockedDiscover.mockResolvedValue([movie]);
  render(<App />);
  expect(await screen.findByText('Novidades no streaming')).toBeInTheDocument();
});

test('buscar troca para os resultados', async () => {
  setApiToken('token-ok');
  mockedSearch.mockResolvedValue([{ ...movie, id: 11, title: 'Batman' }]);
  render(<App />);
  await userEvent.type(screen.getByLabelText(/buscar filme/i), 'batman');
  await userEvent.click(screen.getByRole('button', { name: /buscar/i }));
  expect(await screen.findByText(/resultados para/i)).toBeInTheDocument();
  expect(screen.getByText('Batman')).toBeInTheDocument();
});

test('abrir um card e marcar "Já assisti" reflete em Minhas listas', async () => {
  setApiToken('token-ok');
  mockedDiscover.mockResolvedValue([movie]);
  render(<App />);

  await userEvent.click(await screen.findByRole('button', { name: /duna/i }));
  await userEvent.click(await screen.findByRole('button', { name: /já assisti/i }));
  await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
  await userEvent.click(screen.getByRole('button', { name: 'Minhas listas' }));

  expect(await screen.findByText('Duna')).toBeInTheDocument();
});

test('botão "Trocar chave" volta para a tela de configuração', async () => {
  setApiToken('token-ok');
  mockedDiscover.mockResolvedValue([]);
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: /trocar chave/i }));
  expect(screen.getByText(/configurar acesso ao tmdb/i)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Início' })).toBeNull();
});

test('um erro 401 volta a pedir a chave do TMDB', async () => {
  setApiToken('token-invalido');
  mockedDiscover.mockRejectedValue(new TmdbError(401));
  render(<App />);
  expect(await screen.findByText(/configurar acesso ao tmdb/i)).toBeInTheDocument();
  await waitFor(() => expect(screen.getByText(/inválida/i)).toBeInTheDocument());
});
