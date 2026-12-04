import { useCallback, useState } from 'react';
import ApiKeyGate from './components/ApiKeyGate';
import Attribution from './components/Attribution';
import MovieDetail from './components/MovieDetail';
import SearchBar from './components/SearchBar';
import { useLibrary } from './hooks/useLibrary';
import { clearApiToken, getApiToken } from './storage/apiKey';
import MyLists from './views/MyLists';
import NewReleases from './views/NewReleases';
import SearchResults from './views/SearchResults';
import styles from './App.module.css';

type View = 'inicio' | 'busca' | 'listas';

export default function App() {
  const [hasToken, setHasToken] = useState(() => getApiToken() !== null);
  const [authError, setAuthError] = useState<string | undefined>(undefined);
  const [view, setView] = useState<View>('inicio');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const lib = useLibrary();

  const handleAuthError = useCallback(() => {
    clearApiToken();
    setOpenId(null);
    setAuthError('Sua chave do TMDB parece inválida. Cole uma chave válida para continuar.');
    setHasToken(false);
  }, []);

  function handleSaved() {
    setAuthError(undefined);
    setHasToken(true);
  }

  function handleChangeKey() {
    clearApiToken();
    setAuthError(undefined);
    setOpenId(null);
    setView('inicio');
    setHasToken(false);
  }

  function goTo(next: View) {
    setView(next);
    setOpenId(null);
  }

  function handleSearch(q: string) {
    setQuery(q);
    setView('busca');
    setOpenId(null);
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.topRow}>
          <h1 className={styles.title}>Catálogo de Filmes</h1>
          {hasToken && (
            <nav className={styles.nav}>
              <button
                type="button"
                className={view === 'inicio' ? styles.navActive : styles.navBtn}
                onClick={() => goTo('inicio')}
              >
                Início
              </button>
              <button
                type="button"
                className={view === 'listas' ? styles.navActive : styles.navBtn}
                onClick={() => goTo('listas')}
              >
                Minhas listas
              </button>
              <button type="button" className={styles.keyBtn} onClick={handleChangeKey}>
                Trocar chave
              </button>
            </nav>
          )}
        </div>
        {hasToken && (
          <div className={styles.searchRow}>
            <SearchBar onSearch={handleSearch} />
          </div>
        )}
      </header>

      <main className={styles.main}>
        {!hasToken ? (
          <ApiKeyGate onSaved={handleSaved} errorMessage={authError} />
        ) : view === 'inicio' ? (
          <NewReleases statusOf={lib.statusOf} onOpen={setOpenId} onAuthError={handleAuthError} />
        ) : view === 'busca' ? (
          <SearchResults
            query={query}
            statusOf={lib.statusOf}
            onOpen={setOpenId}
            onAuthError={handleAuthError}
          />
        ) : (
          <MyLists entries={lib.entries} statusOf={lib.statusOf} onOpen={setOpenId} />
        )}
      </main>

      {hasToken && openId !== null && (
        <MovieDetail
          movieId={openId}
          statusOf={lib.statusOf}
          onMark={lib.toggle}
          onClose={() => setOpenId(null)}
          onAuthError={handleAuthError}
        />
      )}

      <Attribution />
    </div>
  );
}
