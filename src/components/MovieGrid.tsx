import type { LibraryStatus } from '../storage/library.types';
import MovieCard, { type CardMovie } from './MovieCard';
import styles from './MovieGrid.module.css';

interface MovieGridProps {
  movies: CardMovie[];
  statusOf: (id: number) => LibraryStatus | null;
  onOpen: (id: number) => void;
}

export default function MovieGrid({ movies, statusOf, onOpen }: MovieGridProps) {
  return (
    <div className={styles.grid}>
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} status={statusOf(movie.id)} onOpen={onOpen} />
      ))}
    </div>
  );
}
