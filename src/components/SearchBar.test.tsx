import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from './SearchBar';

test('enviar dispara onSearch com o texto digitado', async () => {
  const onSearch = vi.fn();
  render(<SearchBar onSearch={onSearch} />);
  await userEvent.type(screen.getByRole('textbox'), 'batman');
  await userEvent.click(screen.getByRole('button', { name: /buscar/i }));
  expect(onSearch).toHaveBeenCalledWith('batman');
});
