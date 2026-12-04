import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getApiToken } from '../storage/apiKey';
import ApiKeyGate from './ApiKeyGate';

beforeEach(() => {
  localStorage.clear();
});

test('salvar com um token chama setApiToken e dispara onSaved', async () => {
  const onSaved = vi.fn();
  render(<ApiKeyGate onSaved={onSaved} />);

  await userEvent.type(screen.getByLabelText(/token/i), 'meu-token-123');
  await userEvent.click(screen.getByRole('button', { name: /salvar/i }));

  expect(getApiToken()).toBe('meu-token-123');
  expect(onSaved).toHaveBeenCalledTimes(1);
});

test('salvar com o campo vazio não salva nem dispara onSaved', async () => {
  const onSaved = vi.fn();
  render(<ApiKeyGate onSaved={onSaved} />);

  await userEvent.click(screen.getByRole('button', { name: /salvar/i }));

  expect(getApiToken()).toBeNull();
  expect(onSaved).not.toHaveBeenCalled();
});

test('mostra a mensagem de erro quando recebida', () => {
  render(<ApiKeyGate onSaved={vi.fn()} errorMessage="Chave inválida" />);
  expect(screen.getByText('Chave inválida')).toBeInTheDocument();
});
