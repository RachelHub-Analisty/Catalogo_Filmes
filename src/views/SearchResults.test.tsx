import { render, screen } from '@testing-library/react';
import { searchMovies } from '../api/tmdb';
import type { Movie } from '../api/tmdb.types';
import SearchResults from './SearchResults';

vi.mock('../api/tmdb', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/tmdb')>();
  return { ...actual, searchMovies: vi.fn() };
});

const mockedSearch = vi.mocked(searchMovies);

const movie: Movie = {
  id: 1,
  title: 'Batman Begins',
  posterPath: null,
  year: '2005',
  voteAverage: 8,
};

beforeEach(() => {
  mockedSearch.mockReset();
});

test('mostra os resultados no sucesso', async () => {
  mockedSearch.mockResolvedValue([movie]);
  render(<SearchResults query="batman" statusOf={() => null} onOpen={vi.fn()} />);
  expect(await screen.findByText('Batman Begins')).toBeInTheDocument();
});

test('mostra "Nenhum filme encontrado" quando não há resultados', async () => {
  mockedSearch.mockResolvedValue([]);
  render(<SearchResults query="xyzxyz" statusOf={() => null} onOpen={vi.fn()} />);
  expect(await screen.findByText(/nenhum filme encontrado/i)).toBeInTheDocument();
});

test('mostra o estado de carregando antes de resolver', () => {
  mockedSearch.mockReturnValue(new Promise(() => {}));
  render(<SearchResults query="batman" statusOf={() => null} onOpen={vi.fn()} />);
  expect(screen.getByText(/carregando/i)).toBeInTheDocument();
});

test('mostra mensagem de erro quando a busca falha', async () => {
  mockedSearch.mockRejectedValue(new Error('falhou'));
  render(<SearchResults query="batman" statusOf={() => null} onOpen={vi.fn()} />);
  expect(await screen.findByText(/não foi possível/i)).toBeInTheDocument();
});
