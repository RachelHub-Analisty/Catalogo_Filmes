const TOKEN_KEY = 'catalogo-filmes/v1/token';

export function getApiToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setApiToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Armazenamento indisponível (navegação anônima, cota, bloqueio): ignora.
  }
}

export function clearApiToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignora falhas de armazenamento.
  }
}
