import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MovieCard, { type CardMovie } from './MovieCard';

const movie: CardMovie = { id: 7, title: 'Parasita', posterPath: '/par.jpg', year: '2019' };

test('mostra título e ano', () => {
  render(<MovieCard movie={movie} status={null} onOpen={vi.fn()} />);
  expect(screen.getByText('Parasita')).toBeInTheDocument();
  expect(screen.getByText('2019')).toBeInTheDocument();
});

test('clicar chama onOpen com o id', async () => {
  const onOpen = vi.fn();
  render(<MovieCard movie={movie} status={null} onOpen={onOpen} />);
  await userEvent.click(screen.getByRole('button', { name: /parasita/i }));
  expect(onOpen).toHaveBeenCalledWith(7);
});

test('sem pôster mostra um placeholder em vez de imagem', () => {
  render(<MovieCard movie={{ ...movie, posterPath: null }} status={null} onOpen={vi.fn()} />);
  expect(screen.queryByRole('img')).toBeNull();
  expect(screen.getByText(/sem imagem/i)).toBeInTheDocument();
});

test('mostra um selo quando o filme tem status', () => {
  render(<MovieCard movie={movie} status="assistido" onOpen={vi.fn()} />);
  expect(screen.getByText(/já assisti/i)).toBeInTheDocument();
});
