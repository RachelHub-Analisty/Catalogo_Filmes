import { render, screen } from '@testing-library/react';
import type { ProviderGroups } from '../api/tmdb.types';
import WatchProviders from './WatchProviders';

const providers: ProviderGroups = {
  flatrate: [{ id: 8, name: 'Netflix', logoPath: '/n.jpg' }],
  free: [{ id: 9, name: 'Pluto TV', logoPath: '/p.jpg' }],
  ads: [],
  rent: [{ id: 2, name: 'Apple TV', logoPath: '/a.jpg' }],
  buy: [],
  link: 'https://justwatch.example/duna',
};

test('lista os provedores por grupo com os rótulos certos', () => {
  render(<WatchProviders providers={providers} />);
  expect(screen.getByText('Assinatura')).toBeInTheDocument();
  expect(screen.getByText('Grátis')).toBeInTheDocument();
  expect(screen.getByText('Alugar')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /netflix/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /pluto tv/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /apple tv/i })).toBeInTheDocument();
});

test('os logos linkam para o link do JustWatch', () => {
  render(<WatchProviders providers={providers} />);
  expect(screen.getByRole('link', { name: /netflix/i })).toHaveAttribute(
    'href',
    'https://justwatch.example/duna',
  );
});

test('mostra aviso quando não há provedores no Brasil', () => {
  const empty: ProviderGroups = {
    flatrate: [],
    free: [],
    ads: [],
    rent: [],
    buy: [],
    link: null,
  };
  render(<WatchProviders providers={empty} />);
  expect(screen.getByText(/não disponível em streaming no brasil/i)).toBeInTheDocument();
});
