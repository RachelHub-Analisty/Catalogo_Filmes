import { render, screen } from '@testing-library/react';
import { discoverNewOnStreaming } from '../api/tmdb';
import type { Movie } from '../api/tmdb.types';
import NewReleases from './NewReleases';

vi.mock('../api/tmdb', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/tmdb')>();
  return { ...actual, discoverNewOnStreaming: vi.fn() };
});

const mockedDiscover = vi.mocked(discoverNewOnStreaming);

const movie: Movie = { id: 1, title: 'Novidade X', posterPath: null, year: '2026', voteAverage: 7 };

beforeEach(() => {
  mockedDiscover.mockReset();
});

test('mostra os cards no sucesso', async () => {
  mockedDiscover.mockResolvedValue([movie]);
  render(<NewReleases statusOf={() => null} onOpen={vi.fn()} />);
  expect(await screen.findByText('Novidade X')).toBeInTheDocument();
});

test('mostra o estado de carregando', () => {
  mockedDiscover.mockReturnValue(new Promise(() => {}));
  render(<NewReleases statusOf={() => null} onOpen={vi.fn()} />);
  expect(screen.getByText(/carregando/i)).toBeInTheDocument();
});

test('mostra mensagem de erro quando falha', async () => {
  mockedDiscover.mockRejectedValue(new Error('x'));
  render(<NewReleases statusOf={() => null} onOpen={vi.fn()} />);
  expect(await screen.findByText(/não foi possível/i)).toBeInTheDocument();
});
