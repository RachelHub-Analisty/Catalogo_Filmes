export type LibraryStatus = 'assistido' | 'quero_assistir';

export interface LibraryEntry {
  id: number;
  title: string;
  posterPath: string | null;
  year: string | null;
  status: LibraryStatus;
  addedAt: string;
}

export type MovieSummary = Pick<LibraryEntry, 'id' | 'title' | 'posterPath' | 'year'>;
