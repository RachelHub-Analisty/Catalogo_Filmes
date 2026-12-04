import { getLibrary, getStatus, removeEntry, setStatus } from './library';
import type { MovieSummary } from './library.types';

const movie: MovieSummary = {
  id: 42,
  title: 'Interestelar',
  posterPath: '/poster.jpg',
  year: '2014',
};

beforeEach(() => {
  localStorage.clear();
});

test('setStatus adiciona um filme com addedAt em ISO', () => {
  setStatus(movie, 'assistido');
  const entries = getLibrary();
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({ id: 42, title: 'Interestelar', status: 'assistido' });
  expect(Number.isNaN(Date.parse(entries[0].addedAt))).toBe(false);
});

test('getStatus retorna o status do filme salvo', () => {
  setStatus(movie, 'quero_assistir');
  expect(getStatus(42)).toBe('quero_assistir');
});

test('setStatus no mesmo id atualiza o status sem duplicar', () => {
  setStatus(movie, 'quero_assistir');
  setStatus(movie, 'assistido');
  expect(getLibrary()).toHaveLength(1);
  expect(getStatus(42)).toBe('assistido');
});

test('removeEntry remove o filme', () => {
  setStatus(movie, 'assistido');
  removeEntry(42);
  expect(getStatus(42)).toBeNull();
  expect(getLibrary()).toHaveLength(0);
});

test('getStatus retorna null para id ausente', () => {
  expect(getStatus(999)).toBeNull();
});

test('getLibrary retorna [] quando a leitura do localStorage falha', () => {
  const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('bloqueado');
  });
  expect(getLibrary()).toEqual([]);
  spy.mockRestore();
});
