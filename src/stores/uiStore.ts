import { create } from 'zustand';
import type { ViewMode, DensityMode, SortOption, FilterState } from '@/types';

interface CollectionViewSettings {
  viewMode: ViewMode;
  density: DensityMode;
  sortOption: SortOption;
}

interface UIState {
  currentView: 'dashboard' | 'collection' | 'history' | 'recycle-bin' | 'settings';
  selectedCollectionId: string | null;
  searchQuery: string;
  globalSearchOpen: boolean;
  viewMode: ViewMode;
  density: DensityMode;
  sortOption: SortOption;
  collectionSettings: Record<string, CollectionViewSettings>;
  filterPanelOpen: boolean;
  activeFilters: FilterState;
  selectedItems: string[];
  selectionMode: boolean;
  isItemModalOpen: boolean;
  viewingItemId: string | null;
  isAddItemModalOpen: boolean;
  isAddCollectionModalOpen: boolean;
  imageUploadDialogOpen: boolean;
  bulkUploadDialogOpen: boolean;
  sidebarOpen: boolean;

  setCurrentView: (view: UIState['currentView']) => void;
  selectCollection: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setGlobalSearchOpen: (open: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  setDensity: (density: DensityMode) => void;
  setSortOption: (sort: SortOption) => void;
  setFilterPanelOpen: (open: boolean) => void;
  setActiveFilters: (filters: FilterState) => void;
  toggleItemSelection: (id: string) => void;
  selectAllItems: (ids: string[]) => void;
  deselectAllItems: () => void;
  setSelectionMode: (mode: boolean) => void;
  openItemModal: (itemId: string) => void;
  closeItemModal: () => void;
  openAddItemModal: () => void;
  closeAddItemModal: () => void;
  openAddCollectionModal: () => void;
  closeAddCollectionModal: () => void;
  setImageUploadDialogOpen: (open: boolean) => void;
  setBulkUploadDialogOpen: (open: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  resetUI: () => void;
}

const defaultFilters: FilterState = {
  name: '',
  rating: null,
  favorite: null,
  recommended: null,
  tags: [],
  collectionType: null,
  status: null,
  genre: [],
  platform: [],
  dateFrom: null,
  dateTo: null,
};

const initialState = {
  currentView: 'dashboard' as const,
  selectedCollectionId: null,
  searchQuery: '',
  globalSearchOpen: false,
  viewMode: 'grid' as ViewMode,
  density: 'comfortable' as DensityMode,
  sortOption: { field: 'date' as const, direction: 'desc' as const },
  collectionSettings: {} as Record<string, CollectionViewSettings>,
  filterPanelOpen: false,
  activeFilters: defaultFilters,
  selectedItems: [],
  selectionMode: false,
  isItemModalOpen: false,
  viewingItemId: null,
  isAddItemModalOpen: false,
  isAddCollectionModalOpen: false,
  imageUploadDialogOpen: false,
  bulkUploadDialogOpen: false,
  sidebarOpen: false,
};

export const useUIStore = create<UIState>((set, get) => ({
  ...initialState,
  
  setCurrentView: (currentView) => set({ currentView }),
  selectCollection: (selectedCollectionId) =>
    set({ selectedCollectionId, currentView: selectedCollectionId ? 'collection' : 'dashboard' }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setGlobalSearchOpen: (globalSearchOpen) => set({ globalSearchOpen }),
  
  setViewMode: (viewMode) => {
    const { selectedCollectionId, collectionSettings } = get();
    if (selectedCollectionId) {
      const existing = collectionSettings[selectedCollectionId];
      set({
        collectionSettings: {
          ...collectionSettings,
          [selectedCollectionId]: {
            viewMode,
            density: existing?.density ?? get().density,
            sortOption: existing?.sortOption ?? get().sortOption,
          },
        },
      });
    } else {
      set({ viewMode });
    }
  },
  
  setDensity: (density) => {
    const { selectedCollectionId, collectionSettings } = get();
    if (selectedCollectionId) {
      const existing = collectionSettings[selectedCollectionId];
      set({
        collectionSettings: {
          ...collectionSettings,
          [selectedCollectionId]: {
            viewMode: existing?.viewMode ?? get().viewMode,
            density,
            sortOption: existing?.sortOption ?? get().sortOption,
          },
        },
      });
    } else {
      set({ density });
    }
  },
  
  setSortOption: (sortOption) => {
    const { selectedCollectionId, collectionSettings } = get();
    if (selectedCollectionId) {
      const existing = collectionSettings[selectedCollectionId];
      set({
        collectionSettings: {
          ...collectionSettings,
          [selectedCollectionId]: {
            viewMode: existing?.viewMode ?? get().viewMode,
            density: existing?.density ?? get().density,
            sortOption,
          },
        },
      });
    } else {
      set({ sortOption });
    }
  },
  
  setFilterPanelOpen: (filterPanelOpen) => set({ filterPanelOpen }),
  setActiveFilters: (activeFilters) => set({ activeFilters }),
  toggleItemSelection: (id) =>
    set((state) => ({
      selectedItems: state.selectedItems.includes(id)
        ? state.selectedItems.filter((i) => i !== id)
        : [...state.selectedItems, id],
    })),
  selectAllItems: (ids) => set({ selectedItems: ids }),
  deselectAllItems: () => set({ selectedItems: [] }),
  setSelectionMode: (selectionMode) => set({ selectionMode, selectedItems: [] }),
  openItemModal: (viewingItemId) => set({ isItemModalOpen: true, viewingItemId }),
  closeItemModal: () => set({ isItemModalOpen: false, viewingItemId: null }),
  openAddItemModal: () => set({ isAddItemModalOpen: true }),
  closeAddItemModal: () => set({ isAddItemModalOpen: false }),
  openAddCollectionModal: () => set({ isAddCollectionModalOpen: true }),
  closeAddCollectionModal: () => set({ isAddCollectionModalOpen: false }),
  setImageUploadDialogOpen: (imageUploadDialogOpen) => set({ imageUploadDialogOpen }),
  setBulkUploadDialogOpen: (bulkUploadDialogOpen) => set({ bulkUploadDialogOpen }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  resetUI: () => set(initialState),
}));

export function getEffectiveViewMode(state: UIState): ViewMode {
  if (state.selectedCollectionId && state.collectionSettings[state.selectedCollectionId]) {
    return state.collectionSettings[state.selectedCollectionId].viewMode;
  }
  return state.viewMode;
}

export function getEffectiveDensity(state: UIState): DensityMode {
  if (state.selectedCollectionId && state.collectionSettings[state.selectedCollectionId]) {
    return state.collectionSettings[state.selectedCollectionId].density;
  }
  return state.density;
}

export function getEffectiveSortOption(state: UIState): SortOption {
  if (state.selectedCollectionId && state.collectionSettings[state.selectedCollectionId]) {
    return state.collectionSettings[state.selectedCollectionId].sortOption;
  }
  return state.sortOption;
}
