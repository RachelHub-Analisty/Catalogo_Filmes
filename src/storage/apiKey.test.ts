import { clearApiToken, getApiToken, setApiToken } from './apiKey';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('setApiToken salva e getApiToken recupera o valor', () => {
  setApiToken('meu-token');
  expect(getApiToken()).toBe('meu-token');
});

test('clearApiToken remove o valor', () => {
  setApiToken('meu-token');
  clearApiToken();
  expect(getApiToken()).toBeNull();
});

test('getApiToken retorna null quando nada foi salvo', () => {
  expect(getApiToken()).toBeNull();
});

test('setApiToken não propaga erro quando localStorage falha', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('QuotaExceeded');
  });
  expect(() => setApiToken('meu-token')).not.toThrow();
  vi.restoreAllMocks();
  expect(getApiToken()).toBeNull();
});
