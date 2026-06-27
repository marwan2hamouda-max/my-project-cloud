import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Collection, BuiltInCollectionType, Item } from '@/types';

const builtInCollections: Collection[] = [
  {
    id: 'movies',
    name: 'Movies',
    nameAr: 'أفلام',
    type: 'movies',
    icon: 'film',
    color: '#ef4444',
    aspectRatio: '2:3',
    itemCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'games',
    name: 'Games',
    nameAr: 'ألعاب',
    type: 'games',
    icon: 'gamepad-2',
    color: '#3b82f6',
    aspectRatio: '16:9',
    itemCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'books',
    name: 'Books',
    nameAr: 'كتب',
    type: 'books',
    icon: 'book-open',
    color: '#f59e0b',
    aspectRatio: '2:3',
    itemCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'anime',
    name: 'Anime',
    nameAr: 'أنمي',
    type: 'anime',
    icon: 'tv',
    color: '#8b5cf6',
    aspectRatio: '2:3',
    itemCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'tv-shows',
    name: 'TV Shows',
    nameAr: 'مسلسلات',
    type: 'tv-shows',
    icon: 'monitor',
    color: '#10b981',
    aspectRatio: '2:3',
    itemCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'shopping',
    name: 'Shopping',
    nameAr: 'مشتريات',
    type: 'shopping',
    icon: 'shopping-cart',
    color: '#ec4899',
    aspectRatio: '1:1',
    itemCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

interface CollectionState {
  collections: Collection[];
  addCollection: (collection: Omit<Collection, 'id' | 'createdAt' | 'updatedAt' | 'itemCount'>) => Collection;
  updateCollection: (id: string, updates: Partial<Collection>) => void;
  deleteCollection: (id: string) => void;
  getCollectionById: (id: string) => Collection | undefined;
  getCollectionByType: (type: BuiltInCollectionType) => Collection | undefined;
  updateItemCount: (id: string, items: Item[]) => void;
  resetCollections: () => void;
}

export const useCollectionStore = create<CollectionState>()(
  persist(
    (set, get) => ({
      collections: builtInCollections,
      addCollection: (collectionData) => {
        const newCollection: Collection = {
          ...collectionData,
          id: `custom-${Date.now()}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          itemCount: 0,
        };
        set((state) => ({
          collections: [...state.collections, newCollection],
        }));
        return newCollection;
      },
      updateCollection: (id, updates) => {
        set((state) => ({
          collections: state.collections.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c
          ),
        }));
      },
      deleteCollection: (id) => {
        set((state) => ({
          collections: state.collections.filter((c) => c.id !== id),
        }));
      },
      getCollectionById: (id) => {
        return get().collections.find((c) => c.id === id);
      },
      getCollectionByType: (type) => {
        return get().collections.find((c) => c.type === type);
      },
      updateItemCount: (id, items) => {
        const count = items.filter((item) => item.collectionId === id).length;
        set((state) => {
          const col = state.collections.find((c) => c.id === id);
          if (col && col.itemCount === count) return state;
          return {
            collections: state.collections.map((c) =>
              c.id === id ? { ...c, itemCount: count } : c
            ),
          };
        });
      },
      resetCollections: () => set({ collections: builtInCollections }),
    }),
    {
      name: 'my-library-collections',
    }
  )
);
