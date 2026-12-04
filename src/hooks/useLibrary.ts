import { useCallback, useState } from 'react';
import {
  getLibrary,
  getStatus,
  removeEntry,
  setStatus,
} from '../storage/library';
import type { LibraryEntry, LibraryStatus, MovieSummary } from '../storage/library.types';

export interface UseLibrary {
  entries: LibraryEntry[];
  statusOf: (id: number) => LibraryStatus | null;
  mark: (movie: MovieSummary, status: LibraryStatus) => void;
  toggle: (movie: MovieSummary, status: LibraryStatus) => void;
  remove: (id: number) => void;
}

export function useLibrary(): UseLibrary {
  const [entries, setEntries] = useState<LibraryEntry[]>(() => getLibrary());

  const statusOf = useCallback(
    (id: number): LibraryStatus | null => entries.find((e) => e.id === id)?.status ?? null,
    [entries],
  );

  const mark = useCallback((movie: MovieSummary, status: LibraryStatus) => {
    setStatus(movie, status);
    setEntries(getLibrary());
  }, []);

  const remove = useCallback((id: number) => {
    removeEntry(id);
    setEntries(getLibrary());
  }, []);

  const toggle = useCallback((movie: MovieSummary, status: LibraryStatus) => {
    if (getStatus(movie.id) === status) {
      removeEntry(movie.id);
    } else {
      setStatus(movie, status);
    }
    setEntries(getLibrary());
  }, []);

  return { entries, statusOf, mark, toggle, remove };
}
