import { getApiToken } from '../storage/apiKey';
import type { Movie, MovieDetails, Provider, ProviderGroups } from './tmdb.types';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export class MissingTokenError extends Error {
  constructor() {
    super('Nenhuma chave da API do TMDB foi configurada.');
    this.name = 'MissingTokenError';
  }
}

export class TmdbError extends Error {
  status: number;
  constructor(status: number, message?: string) {
    super(message ?? `Erro do TMDB (HTTP ${status}).`);
    this.name = 'TmdbError';
    this.status = status;
  }
}

async function request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const token = getApiToken();
  if (!token) throw new MissingTokenError();

  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set('language', 'pt-BR');
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new TmdbError(res.status);
  }
  return (await res.json()) as T;
}

function toYear(releaseDate: unknown): string | null {
  return typeof releaseDate === 'string' && releaseDate.length >= 4 ? releaseDate.slice(0, 4) : null;
}

interface RawMovie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date?: string;
  vote_average?: number;
}

function toMovie(raw: RawMovie): Movie {
  return {
    id: raw.id,
    title: raw.title,
    posterPath: raw.poster_path ?? null,
    year: toYear(raw.release_date),
    voteAverage: raw.vote_average ?? 0,
  };
}

interface RawProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

function toProviders(raw: RawProvider[] | undefined): Provider[] {
  return (raw ?? []).map((p) => ({ id: p.provider_id, name: p.provider_name, logoPath: p.logo_path }));
}

export function posterUrl(path: string | null, size = 'w500'): string | null {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

export async function searchMovies(query: string): Promise<Movie[]> {
  const data = await request<{ results: RawMovie[] }>('/search/movie', {
    query,
    region: 'BR',
    include_adult: 'false',
  });
  return data.results.map(toMovie);
}

export async function discoverNewOnStreaming(): Promise<Movie[]> {
  const data = await request<{ results: RawMovie[] }>('/discover/movie', {
    watch_region: 'BR',
    with_watch_monetization_types: 'flatrate',
    sort_by: 'primary_release_date.desc',
    'vote_count.gte': '30',
    'primary_release_date.lte': new Date().toISOString().slice(0, 10),
    include_adult: 'false',
  });
  return data.results.map(toMovie);
}

interface RawDetails extends RawMovie {
  overview?: string;
  genres?: { id: number; name: string }[];
  'watch/providers'?: {
    results?: Record<
      string,
      {
        link?: string;
        flatrate?: RawProvider[];
        free?: RawProvider[];
        ads?: RawProvider[];
        rent?: RawProvider[];
        buy?: RawProvider[];
      }
    >;
  };
}

export async function getMovieDetails(id: number): Promise<MovieDetails> {
  const data = await request<RawDetails>(`/movie/${id}`, {
    append_to_response: 'watch/providers',
  });

  const br = data['watch/providers']?.results?.BR;
  const providers: ProviderGroups = {
    flatrate: toProviders(br?.flatrate),
    free: toProviders(br?.free),
    ads: toProviders(br?.ads),
    rent: toProviders(br?.rent),
    buy: toProviders(br?.buy),
    link: br?.link ?? null,
  };

  return {
    ...toMovie(data),
    overview: data.overview ?? '',
    genres: (data.genres ?? []).map((g) => g.name),
    providers,
  };
}
