import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { LibraryEntry } from '../storage/library.types';
import MyLists from './MyLists';

const entries: LibraryEntry[] = [
  { id: 1, title: 'Visto A', posterPath: null, year: '2020', status: 'assistido', addedAt: 'x' },
  { id: 2, title: 'Quero B', posterPath: null, year: '2021', status: 'quero_assistir', addedAt: 'x' },
];

function statusOf(id: number) {
  return entries.find((e) => e.id === id)?.status ?? null;
}

test('a aba "Já assisti" mostra só os assistidos', () => {
  render(<MyLists entries={entries} statusOf={statusOf} onOpen={vi.fn()} />);
  expect(screen.getByText('Visto A')).toBeInTheDocument();
  expect(screen.queryByText('Quero B')).toBeNull();
});

test('trocar para "Quero assistir" mostra só os desejados', async () => {
  render(<MyLists entries={entries} statusOf={statusOf} onOpen={vi.fn()} />);
  await userEvent.click(screen.getByRole('tab', { name: /quero assistir/i }));
  expect(screen.getByText('Quero B')).toBeInTheDocument();
  expect(screen.queryByText('Visto A')).toBeNull();
});

test('uma aba sem filmes mostra o texto de vazio', async () => {
  const onlyWatched: LibraryEntry[] = [entries[0]];
  render(<MyLists entries={onlyWatched} statusOf={statusOf} onOpen={vi.fn()} />);
  await userEvent.click(screen.getByRole('tab', { name: /quero assistir/i }));
  expect(screen.getByText(/nenhum filme/i)).toBeInTheDocument();
});
