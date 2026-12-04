import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getMovieDetails } from '../api/tmdb';
import type { MovieDetails } from '../api/tmdb.types';
import MovieDetail from './MovieDetail';

vi.mock('../api/tmdb', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/tmdb')>();
  return { ...actual, getMovieDetails: vi.fn() };
});

const mockedDetails = vi.mocked(getMovieDetails);

const details: MovieDetails = {
  id: 5,
  title: 'Duna',
  posterPath: '/duna.jpg',
  year: '2021',
  voteAverage: 8,
  overview: 'Paul Atreides em Arrakis.',
  genres: ['Ficção científica'],
  providers: { flatrate: [], free: [], ads: [], rent: [], buy: [], link: null },
};

beforeEach(() => {
  mockedDetails.mockReset();
});

test('mostra os dados do filme', async () => {
  mockedDetails.mockResolvedValue(details);
  render(<MovieDetail movieId={5} statusOf={() => null} onMark={vi.fn()} onClose={vi.fn()} />);
  expect(await screen.findByText('Duna')).toBeInTheDocument();
  expect(screen.getByText('Paul Atreides em Arrakis.')).toBeInTheDocument();
  expect(screen.getByText(/ficção científica/i)).toBeInTheDocument();
});

test('clicar "Já assisti" chama onMark com status assistido', async () => {
  mockedDetails.mockResolvedValue(details);
  const onMark = vi.fn();
  render(<MovieDetail movieId={5} statusOf={() => null} onMark={onMark} onClose={vi.fn()} />);
  await screen.findByText('Duna');
  await userEvent.click(screen.getByRole('button', { name: /já assisti/i }));
  expect(onMark).toHaveBeenCalledWith(expect.objectContaining({ id: 5 }), 'assistido');
});

test('o botão reflete o status atual', async () => {
  mockedDetails.mockResolvedValue(details);
  render(
    <MovieDetail movieId={5} statusOf={() => 'assistido'} onMark={vi.fn()} onClose={vi.fn()} />,
  );
  await screen.findByText('Duna');
  expect(screen.getByRole('button', { name: /já assisti/i })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('mostra carregando antes de resolver', () => {
  mockedDetails.mockReturnValue(new Promise(() => {}));
  render(<MovieDetail movieId={5} statusOf={() => null} onMark={vi.fn()} onClose={vi.fn()} />);
  expect(screen.getByText(/carregando/i)).toBeInTheDocument();
});

test('mostra erro quando a busca de detalhes falha', async () => {
  mockedDetails.mockRejectedValue(new Error('x'));
  render(<MovieDetail movieId={5} statusOf={() => null} onMark={vi.fn()} onClose={vi.fn()} />);
  expect(await screen.findByText(/não foi possível/i)).toBeInTheDocument();
});

test('clicar fechar chama onClose', async () => {
  mockedDetails.mockResolvedValue(details);
  const onClose = vi.fn();
  render(<MovieDetail movieId={5} statusOf={() => null} onMark={vi.fn()} onClose={onClose} />);
  await screen.findByText('Duna');
  await userEvent.click(screen.getByRole('button', { name: /fechar/i }));
  expect(onClose).toHaveBeenCalled();
});
