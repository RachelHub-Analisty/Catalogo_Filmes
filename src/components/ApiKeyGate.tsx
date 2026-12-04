import { useState, type FormEvent } from 'react';
import { setApiToken } from '../storage/apiKey';
import styles from './ApiKeyGate.module.css';

interface ApiKeyGateProps {
  onSaved: () => void;
  errorMessage?: string;
}

export default function ApiKeyGate({ onSaved, errorMessage }: ApiKeyGateProps) {
  const [token, setToken] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = token.trim();
    if (!trimmed) return;
    setApiToken(trimmed);
    onSaved();
  }

  return (
    <div className={styles.gate}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h2>Configurar acesso ao TMDB</h2>
        <p className={styles.help}>
          Este catálogo usa a API do TMDB. Crie uma conta gratuita em{' '}
          <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer">
            themoviedb.org
          </a>{' '}
          e cole aqui o seu <strong>API Read Access Token</strong>. Ele fica salvo apenas neste
          navegador.
        </p>

        <label className={styles.label}>
          Token de Leitura (API Read Access Token)
          <input
            type="password"
            className={styles.input}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoComplete="off"
          />
        </label>

        {errorMessage && <p className={styles.error}>{errorMessage}</p>}

        <button type="submit" className={styles.button}>
          Salvar
        </button>
      </form>
    </div>
  );
}
