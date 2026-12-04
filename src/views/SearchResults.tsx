import { useEffect, useState } from 'react';
import { TmdbError, searchMovies } from '../api/tmdb';
import type { Movie } from '../api/tmdb.types';
import MovieGrid from '../components/MovieGrid';
import type { LibraryStatus } from '../storage/library.types';
import styles from './ResultsView.module.css';

interface SearchResultsProps {
  query: string;
  statusOf: (id: number) => LibraryStatus | null;
  onOpen: (id: number) => void;
  onAuthError?: () => void;
}

type State =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'done'; movies: Movie[] };

export default function SearchResults({
  query,
  statusOf,
  onOpen,
  onAuthError,
}: SearchResultsProps) {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ kind: 'loading' });
    searchMovies(query)
      .then((movies) => {
        if (active) setState({ kind: 'done', movies });
      })
      .catch((e) => {
        if (!active) return;
        if (e instanceof TmdbError && e.status === 401) onAuthError?.();
        setState({ kind: 'error' });
      });
    return () => {
      active = false;
    };
  }, [query, onAuthError]);

  if (state.kind === 'loading') {
    return <p className={styles.message}>Carregando…</p>;
  }
  if (state.kind === 'error') {
    return (
      <p className={styles.message}>
        Não foi possível buscar os filmes agora. Verifique sua conexão ou a chave do TMDB.
      </p>
    );
  }
  if (state.movies.length === 0) {
    return <p className={styles.message}>Nenhum filme encontrado para “{query}”.</p>;
  }

  return (
    <section>
      <h2 className={styles.heading}>Resultados para “{query}”</h2>
      <MovieGrid movies={state.movies} statusOf={statusOf} onOpen={onOpen} />
    </section>
  );
}
