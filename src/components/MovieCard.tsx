import { posterUrl } from '../api/tmdb';
import type { LibraryStatus } from '../storage/library.types';
import styles from './MovieCard.module.css';

export interface CardMovie {
  id: number;
  title: string;
  posterPath: string | null;
  year: string | null;
}

interface MovieCardProps {
  movie: CardMovie;
  status: LibraryStatus | null;
  onOpen: (id: number) => void;
}

const STATUS_LABEL: Record<LibraryStatus, string> = {
  assistido: 'Já assisti',
  quero_assistir: 'Quero assistir',
};

export default function MovieCard({ movie, status, onOpen }: MovieCardProps) {
  const poster = posterUrl(movie.posterPath, 'w342');

  return (
    <button type="button" className={styles.card} onClick={() => onOpen(movie.id)}>
      <div className={styles.poster}>
        {poster ? (
          <img src={poster} alt={`Pôster de ${movie.title}`} loading="lazy" />
        ) : (
          <span className={styles.placeholder}>Sem imagem</span>
        )}
        {status && <span className={styles.badge}>{STATUS_LABEL[status]}</span>}
      </div>
      <div className={styles.info}>
        <span className={styles.title}>{movie.title}</span>
        {movie.year && <span className={styles.year}>{movie.year}</span>}
      </div>
    </button>
  );
}
