import { render, screen } from '@testing-library/react';
import Attribution from './Attribution';

test('inclui o texto exato exigido pelo TMDB', () => {
  render(<Attribution />);
  expect(
    screen.getByText(
      'Este produto usa a API do TMDB mas não é endossado nem certificado pelo TMDB.',
    ),
  ).toBeInTheDocument();
});

test('menciona o JustWatch', () => {
  render(<Attribution />);
  expect(screen.getByText(/justwatch/i)).toBeInTheDocument();
});

test('mostra o logo do TMDB com alt descritivo', () => {
  render(<Attribution />);
  expect(screen.getByAltText(/tmdb/i)).toBeInTheDocument();
});
