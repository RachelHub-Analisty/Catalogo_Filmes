import tmdbLogo from '../assets/tmdb.svg';
import styles from './Attribution.module.css';

export default function Attribution() {
  return (
    <footer className={styles.footer}>
      <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
        <img src={tmdbLogo} alt="Logo do TMDB (The Movie Database)" className={styles.logo} />
      </a>
      <p className={styles.text}>
        Este produto usa a API do TMDB mas não é endossado nem certificado pelo TMDB.
      </p>
      <p className={styles.text}>
        Dados de disponibilidade de streaming fornecidos pelo JustWatch.
      </p>
    </footer>
  );
}
