export interface Movie {
  id: number;
  title: string;
  posterPath: string | null;
  year: string | null;
  voteAverage: number;
}

export interface Provider {
  id: number;
  name: string;
  logoPath: string;
}

export interface ProviderGroups {
  flatrate: Provider[];
  free: Provider[];
  ads: Provider[];
  rent: Provider[];
  buy: Provider[];
  link: string | null;
}

export interface MovieDetails extends Movie {
  overview: string;
  genres: string[];
  providers: ProviderGroups;
}
