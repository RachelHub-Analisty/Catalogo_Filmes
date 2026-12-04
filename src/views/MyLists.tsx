import { useState } from 'react';
import MovieGrid from '../components/MovieGrid';
import type { LibraryEntry, LibraryStatus } from '../storage/library.types';
import styles from './MyLists.module.css';

interface MyListsProps {
  entries: LibraryEntry[];
  statusOf: (id: number) => LibraryStatus | null;
  onOpen: (id: number) => void;
}

const TABS: { status: LibraryStatus; label: string; empty: string }[] = [
  { status: 'assistido', label: 'Já assisti', empty: 'Nenhum filme marcado como assistido ainda.' },
  {
    status: 'quero_assistir',
    label: 'Quero assistir',
    empty: 'Nenhum filme na sua lista de "quero assistir" ainda.',
  },
];

export default function MyLists({ entries, statusOf, onOpen }: MyListsProps) {
  const [active, setActive] = useState<LibraryStatus>('assistido');
  const current = TABS.find((t) => t.status === active)!;
  const movies = entries.filter((e) => e.status === active);

  return (
    <section>
      <div className={styles.tabs} role="tablist" aria-label="Minhas listas">
        {TABS.map((tab) => (
          <button
            key={tab.status}
            type="button"
            role="tab"
            aria-selected={active === tab.status}
            className={active === tab.status ? styles.tabActive : styles.tab}
            onClick={() => setActive(tab.status)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {movies.length === 0 ? (
        <p className={styles.empty}>{current.empty}</p>
      ) : (
        <MovieGrid movies={movies} statusOf={statusOf} onOpen={onOpen} />
      )}
    </section>
  );
}
