import type { CollectionType, AspectRatio } from '@/types';

export const collectionColors: Record<CollectionType, string> = {
  movies: '#ef4444',
  games: '#3b82f6',
  books: '#f59e0b',
  anime: '#8b5cf6',
  'tv-shows': '#10b981',
  shopping: '#ec4899',
  custom: '#6b7280',
};

export const collectionAspectRatios: Record<string, AspectRatio> = {
  movies: '2:3',
  games: '16:9',
  books: '2:3',
  anime: '2:3',
  'tv-shows': '2:3',
  shopping: '1:1',
};

export function getAspectRatioClass(ratio: AspectRatio): string {
  switch (ratio) {
    case '2:3':
      return 'aspect-[2/3]';
    case '16:9':
      return 'aspect-video';
    case '1:1':
      return 'aspect-square';
    case '3:2':
      return 'aspect-[3/2]';
    case '4:3':
      return 'aspect-[4/3]';
    default:
      return 'aspect-[2/3]';
  }
}

export function getGridCols(density: 'compact' | 'comfortable' | 'large'): string {
  switch (density) {
    case 'compact':
      return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8';
    case 'comfortable':
      return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6';
    case 'large':
      return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4';
    default:
      return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5';
  }
}
