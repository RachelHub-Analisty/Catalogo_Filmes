import type { LibraryEntry, LibraryStatus, MovieSummary } from './library.types';

const LIBRARY_KEY = 'catalogo-filmes/v1/library';

function readAll(): LibraryEntry[] {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LibraryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeAll(entries: LibraryEntry[]): void {
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(entries));
  } catch {
    // Armazenamento indisponível: ignora.
  }
}

export function getLibrary(): LibraryEntry[] {
  return readAll();
}

export function getStatus(id: number): LibraryStatus | null {
  const entry = readAll().find((e) => e.id === id);
  return entry ? entry.status : null;
}

export function setStatus(movie: MovieSummary, status: LibraryStatus): void {
  const entries = readAll();
  const existing = entries.find((e) => e.id === movie.id);
  if (existing) {
    existing.status = status;
  } else {
    entries.push({
      id: movie.id,
      title: movie.title,
      posterPath: movie.posterPath,
      year: movie.year,
      status,
      addedAt: new Date().toISOString(),
    });
  }
  writeAll(entries);
}

export function removeEntry(id: number): void {
  writeAll(readAll().filter((e) => e.id !== id));
}
