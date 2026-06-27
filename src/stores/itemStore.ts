import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import type { Item, ItemFormData, FilterState, SortOption } from '@/types';

interface ItemState {
  items: Item[];
  
  // CRUD
  addItem: (collectionId: string, data: ItemFormData) => Item;
  updateItem: (id: string, data: Partial<ItemFormData>) => void;
  deleteItem: (id: string) => void;
  deleteItems: (ids: string[]) => void;
  getItemById: (id: string) => Item | undefined;
  getItemsByCollection: (collectionId: string) => Item[];
  
  // Filtering & Search
  searchItems: (query: string, collectionId?: string) => Item[];
  filterItems: (filters: FilterState, collectionId?: string) => Item[];
  
  // Sorting
  sortItems: (items: Item[], sort: SortOption) => Item[];
  
  // Bulk operations
  addBulkItems: (items: { collectionId: string; data: ItemFormData }[]) => Item[];
  
  // Stats
  getStats: () => {
    totalItems: number;
    totalFavorites: number;
    totalRecommended: number;
    totalDownloadLater: number;
    averageRating: number;
    recentItems: Item[];
  };
  
  // Reset
  resetItems: () => void;
  setItems: (items: Item[]) => void;
}

function createItemFromFormData(collectionId: string, data: ItemFormData, existingId?: string): Item {
  const base = {
    id: existingId || `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    collectionId,
    name: data.name,
    image: data.image,
    rating: data.rating || 0,
    favorite: data.favorite || false,
    recommended: data.recommended || false,
    downloadLater: data.downloadLater || false,
    notes: data.notes || '',
    tags: data.tags || [],
    createdAt: existingId ? Date.now() : Date.now(),
    updatedAt: Date.now(),
    customFieldValues: data.customFieldValues || {},
  };

  const typeFields: Record<string, any> = {};
  if (data.watched !== undefined) typeFields.watched = data.watched;
  if (data.played !== undefined) typeFields.played = data.played;
  if (data.read !== undefined) typeFields.read = data.read;
  if (data.readingStatus !== undefined) typeFields.readingStatus = data.readingStatus;
  if (data.status !== undefined) typeFields.status = data.status;
  if (data.author !== undefined) typeFields.author = data.author;
  if (data.director !== undefined) typeFields.director = data.director;
  if (data.studio !== undefined) typeFields.studio = data.studio;
  if (data.network !== undefined) typeFields.network = data.network;
  if (data.year !== undefined) typeFields.year = data.year;
  if (data.seasons !== undefined) typeFields.seasons = data.seasons;
  if (data.episodes !== undefined) typeFields.episodes = data.episodes;
  if (data.watchedEpisodes !== undefined) typeFields.watchedEpisodes = data.watchedEpisodes;
  if (data.genre !== undefined) typeFields.genre = data.genre;
  if (data.platforms !== undefined) typeFields.platforms = data.platforms;
  if (data.playModes !== undefined) typeFields.playModes = data.playModes;
  if (data.price !== undefined) typeFields.price = data.price;
  if (data.quantity !== undefined) typeFields.quantity = data.quantity;
  if (data.purchased !== undefined) typeFields.purchased = data.purchased;
  if (data.url !== undefined) typeFields.url = data.url;

  return { ...base, ...typeFields } as Item;
}

export const useItemStore = create<ItemState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (collectionId, data) => {
        const newItem = createItemFromFormData(collectionId, data);
        set((state) => ({ items: [...state.items, newItem] }));
        return newItem;
      },
      
      updateItem: (id, data) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== id) return item;
            const updates: Partial<Item> = {};
            if (data.name !== undefined) updates.name = data.name;
            if (data.image !== undefined) updates.image = data.image;
            if (data.rating !== undefined) updates.rating = data.rating;
            if (data.favorite !== undefined) updates.favorite = data.favorite;
            if (data.recommended !== undefined) updates.recommended = data.recommended;
            if (data.downloadLater !== undefined) updates.downloadLater = data.downloadLater;
            if (data.notes !== undefined) updates.notes = data.notes;
            if (data.tags !== undefined) updates.tags = data.tags;
            if (data.customFieldValues !== undefined) updates.customFieldValues = data.customFieldValues;
            
            // Type-specific updates
            if ('watched' in data && data.watched !== undefined) (updates as any).watched = data.watched;
            if ('played' in data && data.played !== undefined) (updates as any).played = data.played;
            if ('read' in data && data.read !== undefined) (updates as any).read = data.read;
            if ('readingStatus' in data && data.readingStatus !== undefined) (updates as any).readingStatus = data.readingStatus;
            if ('status' in data && data.status !== undefined) (updates as any).status = data.status;
            if ('author' in data && data.author !== undefined) (updates as any).author = data.author;
            if ('director' in data && data.director !== undefined) (updates as any).director = data.director;
            if ('studio' in data && data.studio !== undefined) (updates as any).studio = data.studio;
            if ('network' in data && data.network !== undefined) (updates as any).network = data.network;
            if ('year' in data && data.year !== undefined) (updates as any).year = data.year;
            if ('seasons' in data && data.seasons !== undefined) (updates as any).seasons = data.seasons;
            if ('episodes' in data && data.episodes !== undefined) (updates as any).episodes = data.episodes;
            if ('watchedEpisodes' in data && data.watchedEpisodes !== undefined) (updates as any).watchedEpisodes = data.watchedEpisodes;
            if ('genre' in data && data.genre !== undefined) (updates as any).genre = data.genre;
            if ('platforms' in data && data.platforms !== undefined) (updates as any).platforms = data.platforms;
            if ('playModes' in data && data.playModes !== undefined) (updates as any).playModes = data.playModes;
            if ('price' in data && data.price !== undefined) (updates as any).price = data.price;
            if ('quantity' in data && data.quantity !== undefined) (updates as any).quantity = data.quantity;
            if ('purchased' in data && data.purchased !== undefined) (updates as any).purchased = data.purchased;
            if ('url' in data && data.url !== undefined) (updates as any).url = data.url;
            
            return { ...item, ...updates, updatedAt: Date.now() };
          }),
        }));
      },
      
      deleteItem: (id) => {
        const state = get();
        const newItems = state.items.filter((item) => item.id !== id);
        set({ items: newItems });
      },
      
      deleteItems: (ids) => {
        const state = get();
        const newItems = state.items.filter((item) => !ids.includes(item.id));
        set({ items: newItems });
      },
      
      getItemById: (id) => {
        return get().items.find((item) => item.id === id);
      },
      
      getItemsByCollection: (collectionId) => {
        return get().items.filter((item) => item.collectionId === collectionId);
      },
      
      searchItems: (query, collectionId) => {
        const q = query.toLowerCase().trim();
        if (!q) return collectionId ? get().items.filter((item) => item.collectionId === collectionId) : get().items;
        
        return get().items.filter((item) => {
          if (collectionId && item.collectionId !== collectionId) return false;
          return (
            item.name.toLowerCase().includes(q) ||
            item.tags.some((tag) => tag.toLowerCase().includes(q)) ||
            item.notes.toLowerCase().includes(q)
          );
        });
      },
      
      filterItems: (filters, collectionId) => {
        return get().items.filter((item) => {
          if (collectionId && item.collectionId !== collectionId) return false;
          
          if (filters.name && !item.name.toLowerCase().includes(filters.name.toLowerCase())) return false;
          if (filters.rating && item.rating !== filters.rating) return false;
          if (filters.favorite !== null && item.favorite !== filters.favorite) return false;
          if (filters.recommended !== null && item.recommended !== filters.recommended) return false;
          if (filters.tags.length > 0 && !filters.tags.some((tag) => item.tags.includes(tag))) return false;
          
          return true;
        });
      },
      
      sortItems: (items, sort) => {
        const sorted = [...items];
        switch (sort.field) {
          case 'name':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
          case 'date':
            sorted.sort((a, b) => b.createdAt - a.createdAt);
            break;
          case 'rating':
            sorted.sort((a, b) => b.rating - a.rating);
            break;
          case 'favorite':
            sorted.sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));
            break;
          case 'recommended':
            sorted.sort((a, b) => (b.recommended ? 1 : 0) - (a.recommended ? 1 : 0));
            break;
        }
        if (sort.direction === 'asc' && sort.field !== 'date' && sort.field !== 'rating') {
          sorted.reverse();
        }
        return sorted;
      },
      
      addBulkItems: (itemsData) => {
        const newItems = itemsData.map(({ collectionId, data }) =>
          createItemFromFormData(collectionId, data)
        );
        set((state) => ({ items: [...state.items, ...newItems] }));
        return newItems;
      },
      
      getStats: () => {
        const items = get().items;
        const totalItems = items.length;
        const totalFavorites = items.filter((i) => i.favorite).length;
        const totalRecommended = items.filter((i) => i.recommended).length;
        const totalDownloadLater = items.filter((i) => i.downloadLater).length;
        const ratedItems = items.filter((i) => i.rating > 0);
        const averageRating = ratedItems.length > 0
          ? ratedItems.reduce((sum, i) => sum + i.rating, 0) / ratedItems.length
          : 0;
        const recentItems = [...items]
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 10);
        
        return {
          totalItems,
          totalFavorites,
          totalRecommended,
          totalDownloadLater,
          averageRating: Math.round(averageRating * 10) / 10,
          recentItems,
        };
      },
      
      resetItems: () => set({ items: [] }),
      setItems: (items) => set({ items }),
    }),
    {
      name: 'my-library-items',
      storage: createJSONStorage(() => ({
        getItem: async (name: string) => {
          const value = await get(name);
          return value ?? null;
        },
        setItem: async (name: string, value: unknown) => {
          await set(name, value);
        },
        removeItem: async (name: string) => {
          await del(name);
        },
      })),
    }
  )
);
