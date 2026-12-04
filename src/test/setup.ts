import '@testing-library/jest-dom';

// Neste ambiente (Node 26 + jsdom) o Web Storage não é provido: tanto
// `localStorage` global quanto `window.localStorage` ficam undefined. Como o
// app usa localStorage, instalamos um polyfill in-memory para os testes.
// É uma classe (não um objeto literal) para que `Storage.prototype.setItem`
// possa ser espionado/mockado nos testes de falha de armazenamento.
class MemoryStorage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) as string) : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

Object.defineProperty(globalThis, 'Storage', {
  configurable: true,
  writable: true,
  value: MemoryStorage,
});

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  writable: true,
  value: new MemoryStorage(),
});
