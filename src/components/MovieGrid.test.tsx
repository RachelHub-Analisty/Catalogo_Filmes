import { render, screen } from '@testing-library/react';
import type { CardMovie } from './MovieCard';
import MovieGrid from './MovieGrid';

const movies: CardMovie[] = [
  { id: 1, title: 'Filme A', posterPath: null, year: '2020' },
  { id: 2, title: 'Filme B', posterPath: null, year: '2021' },
  { id: 3, title: 'Filme C', posterPath: null, year: '2022' },
];

test('renderiza um card por filme', () => {
  render(<MovieGrid movies={movies} statusOf={() => null} onOpen={vi.fn()} />);
  expect(screen.getByText('Filme A')).toBeInTheDocument();
  expect(screen.getByText('Filme B')).toBeInTheDocument();
  expect(screen.getByText('Filme C')).toBeInTheDocument();
  expect(screen.getAllByRole('button')).toHaveLength(3);
});
