import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Item, RecycleBinItem } from '@/types';

interface RecycleBinState {
  items: RecycleBinItem[];
  addToBin: (item: Item, originalCollectionId: string) => void;
  addManyToBin: (items: { item: Item; originalCollectionId: string }[]) => void;
  restoreItem: (id: string) => RecycleBinItem | undefined;
  restoreAll: () => RecycleBinItem[];
  permanentDelete: (id: string) => void;
  emptyBin: () => void;
  getItemsByCollection: (collectionId: string) => RecycleBinItem[];
  getItemCount: () => number;
}

export const useRecycleBinStore = create<RecycleBinState>()(
  persist(
    (set, get) => ({
      items: [],
      addToBin: (item, originalCollectionId) => {
        const binItem: RecycleBinItem = {
          item: { ...item, deletedAt: Date.now() },
          deletedAt: Date.now(),
          originalCollectionId,
        };
        set((state) => ({
          items: [binItem, ...state.items],
        }));
      },
      addManyToBin: (items) => {
        const binItems = items.map(({ item, originalCollectionId }) => ({
          item: { ...item, deletedAt: Date.now() },
          deletedAt: Date.now(),
          originalCollectionId,
        }));
        set((state) => ({
          items: [...binItems, ...state.items],
        }));
      },
      restoreItem: (id) => {
        const binItem = get().items.find((i) => i.item.id === id);
        if (binItem) {
          set((state) => ({
            items: state.items.filter((i) => i.item.id !== id),
          }));
        }
        return binItem;
      },
      restoreAll: () => {
        const allItems = get().items;
        set({ items: [] });
        return allItems;
      },
      permanentDelete: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.item.id !== id),
        }));
      },
      emptyBin: () => set({ items: [] }),
      getItemsByCollection: (collectionId) => {
        return get().items.filter((i) => i.originalCollectionId === collectionId);
      },
      getItemCount: () => get().items.length,
    }),
    {
      name: 'my-library-recycle-bin',
    }
  )
);
