import { useEffect, useState } from 'react';
import { TmdbError, getMovieDetails, posterUrl } from '../api/tmdb';
import type { MovieDetails } from '../api/tmdb.types';
import type { LibraryStatus, MovieSummary } from '../storage/library.types';
import WatchProviders from './WatchProviders';
import styles from './MovieDetail.module.css';

interface MovieDetailProps {
  movieId: number;
  statusOf: (id: number) => LibraryStatus | null;
  onMark: (movie: MovieSummary, status: LibraryStatus) => void;
  onClose: () => void;
  onAuthError?: () => void;
}

type State =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'done'; details: MovieDetails };

export default function MovieDetail({
  movieId,
  statusOf,
  onMark,
  onClose,
  onAuthError,
}: MovieDetailProps) {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ kind: 'loading' });
    getMovieDetails(movieId)
      .then((details) => {
        if (active) setState({ kind: 'done', details });
      })
      .catch((e) => {
        if (!active) return;
        if (e instanceof TmdbError && e.status === 401) onAuthError?.();
        setState({ kind: 'error' });
      });
    return () => {
      active = false;
    };
  }, [movieId, onAuthError]);

  const status = statusOf(movieId);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className={styles.close} onClick={onClose} aria-label="Fechar">
          ×
        </button>

        {state.kind === 'loading' && <p className={styles.message}>Carregando…</p>}
        {state.kind === 'error' && (
          <p className={styles.message}>Não foi possível carregar os detalhes do filme.</p>
        )}
        {state.kind === 'done' && (
          <DetailContent details={state.details} status={status} onMark={onMark} />
        )}
      </div>
    </div>
  );
}

function DetailContent({
  details,
  status,
  onMark,
}: {
  details: MovieDetails;
  status: LibraryStatus | null;
  onMark: (movie: MovieSummary, status: LibraryStatus) => void;
}) {
  const poster = posterUrl(details.posterPath, 'w342');
  const summary: MovieSummary = {
    id: details.id,
    title: details.title,
    posterPath: details.posterPath,
    year: details.year,
  };

  return (
    <div className={styles.content}>
      <div className={styles.posterCol}>
        {poster ? (
          <img src={poster} alt={`Pôster de ${details.title}`} className={styles.poster} />
        ) : (
          <div className={styles.posterPlaceholder}>Sem imagem</div>
        )}
      </div>

      <div className={styles.infoCol}>
        <h2 className={styles.title}>
          {details.title} {details.year && <span className={styles.year}>({details.year})</span>}
        </h2>

        <div className={styles.meta}>
          {details.voteAverage > 0 && (
            <span className={styles.rating}>★ {details.voteAverage.toFixed(1)}</span>
          )}
          {details.genres.length > 0 && <span>{details.genres.join(' · ')}</span>}
        </div>

        {details.overview && <p className={styles.overview}>{details.overview}</p>}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.action}
            aria-pressed={status === 'assistido'}
            onClick={() => onMark(summary, 'assistido')}
          >
            Já assisti
          </button>
          <button
            type="button"
            className={styles.action}
            aria-pressed={status === 'quero_assistir'}
            onClick={() => onMark(summary, 'quero_assistir')}
          >
            Quero assistir
          </button>
        </div>

        <div className={styles.providers}>
          <h3 className={styles.providersTitle}>Onde assistir</h3>
          <WatchProviders providers={details.providers} />
        </div>
      </div>
    </div>
  );
}
