import { posterUrl } from '../api/tmdb';
import type { Provider, ProviderGroups } from '../api/tmdb.types';
import styles from './WatchProviders.module.css';

interface WatchProvidersProps {
  providers: ProviderGroups;
}

const GROUPS: { key: keyof Omit<ProviderGroups, 'link'>; label: string }[] = [
  { key: 'flatrate', label: 'Assinatura' },
  { key: 'free', label: 'Grátis' },
  { key: 'ads', label: 'Grátis com anúncios' },
  { key: 'rent', label: 'Alugar' },
  { key: 'buy', label: 'Comprar' },
];

function ProviderLogo({ provider, link }: { provider: Provider; link: string | null }) {
  const logo = posterUrl(provider.logoPath, 'w92');
  const content = logo ? (
    <img src={logo} alt={provider.name} className={styles.logo} />
  ) : (
    <span className={styles.logoText}>{provider.name}</span>
  );

  if (link) {
    return (
      <a href={link} target="_blank" rel="noreferrer" title={provider.name} className={styles.item}>
        {content}
      </a>
    );
  }
  return (
    <span className={styles.item} title={provider.name}>
      {content}
    </span>
  );
}

export default function WatchProviders({ providers }: WatchProvidersProps) {
  const hasAny = GROUPS.some(({ key }) => providers[key].length > 0);

  if (!hasAny) {
    return <p className={styles.empty}>Não disponível em streaming no Brasil.</p>;
  }

  return (
    <div className={styles.wrap}>
      {GROUPS.map(({ key, label }) =>
        providers[key].length > 0 ? (
          <div key={key} className={styles.group}>
            <h4 className={styles.label}>{label}</h4>
            <div className={styles.logos}>
              {providers[key].map((provider) => (
                <ProviderLogo key={provider.id} provider={provider} link={providers.link} />
              ))}
            </div>
          </div>
        ) : null,
      )}
    </div>
  );
}
