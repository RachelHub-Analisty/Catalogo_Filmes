import { useEffect, useState } from 'react';
import { TmdbError, discoverNewOnStreaming } from '../api/tmdb';
import type { Movie } from '../api/tmdb.types';
import MovieGrid from '../components/MovieGrid';
import type { LibraryStatus } from '../storage/library.types';
import styles from './ResultsView.module.css';

interface NewReleasesProps {
  statusOf: (id: number) => LibraryStatus | null;
  onOpen: (id: number) => void;
  onAuthError?: () => void;
}

type State =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'done'; movies: Movie[] };

export default function NewReleases({ statusOf, onOpen, onAuthError }: NewReleasesProps) {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ kind: 'loading' });
    discoverNewOnStreaming()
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
  }, [onAuthError]);

  if (state.kind === 'loading') {
    return <p className={styles.message}>Carregando novidades…</p>;
  }
  if (state.kind === 'error') {
    return (
      <p className={styles.message}>
        Não foi possível carregar as novidades agora. Verifique sua conexão ou a chave do TMDB.
      </p>
    );
  }

  return (
    <section>
      <h2 className={styles.heading}>Novidades no streaming</h2>
      {state.movies.length === 0 ? (
        <p className={styles.message}>Nenhuma novidade encontrada no momento.</p>
      ) : (
        <MovieGrid movies={state.movies} statusOf={statusOf} onOpen={onOpen} />
      )}
    </section>
  );
}
