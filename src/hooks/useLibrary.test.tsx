import { act, renderHook } from '@testing-library/react';
import type { MovieSummary } from '../storage/library.types';
import { useLibrary } from './useLibrary';

const movie: MovieSummary = { id: 1, title: 'Matrix', posterPath: '/m.jpg', year: '1999' };

beforeEach(() => {
  localStorage.clear();
});

test('estado inicial reflete a biblioteca salva', () => {
  const { result } = renderHook(() => useLibrary());
  expect(result.current.entries).toEqual([]);
});

test('mark adiciona um filme e atualiza entries', () => {
  const { result } = renderHook(() => useLibrary());
  act(() => result.current.mark(movie, 'assistido'));
  expect(result.current.entries).toHaveLength(1);
  expect(result.current.statusOf(1)).toBe('assistido');
});

test('toggle no mesmo status remove o filme', () => {
  const { result } = renderHook(() => useLibrary());
  act(() => result.current.toggle(movie, 'assistido'));
  expect(result.current.statusOf(1)).toBe('assistido');
  act(() => result.current.toggle(movie, 'assistido'));
  expect(result.current.statusOf(1)).toBeNull();
  expect(result.current.entries).toHaveLength(0);
});

test('toggle em status diferente troca o status', () => {
  const { result } = renderHook(() => useLibrary());
  act(() => result.current.toggle(movie, 'quero_assistir'));
  act(() => result.current.toggle(movie, 'assistido'));
  expect(result.current.statusOf(1)).toBe('assistido');
  expect(result.current.entries).toHaveLength(1);
});

test('remove apaga o filme da biblioteca', () => {
  const { result } = renderHook(() => useLibrary());
  act(() => result.current.mark(movie, 'quero_assistir'));
  act(() => result.current.remove(1));
  expect(result.current.statusOf(1)).toBeNull();
});
