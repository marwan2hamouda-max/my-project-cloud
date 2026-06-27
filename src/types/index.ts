// ==========================================
// MY LIBRARY - TYPE DEFINITIONS
// ==========================================

// ---- Currency ----
export type CurrencyCode = 'EGP' | 'USD' | 'EUR' | 'SAR' | 'AED' | 'GBP';

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  name: string;
  nameAr: string;
}

// ---- Language ----
export type LanguageCode = 'ar' | 'en';

// ---- Theme ----
export type ThemeMode = 'light' | 'dark' | 'auto';

// ---- View Mode ----
export type ViewMode = 'grid' | 'gallery' | 'list' | 'large-cards' | 'comfortable' | 'masonry';

// ---- Density ----
export type DensityMode = 'compact' | 'comfortable' | 'large';

// ---- Sort Option ----
export type SortField = 'name' | 'date' | 'rating' | 'favorite' | 'recommended';
export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  field: SortField;
  direction: SortDirection;
}

// ---- Custom Field Type ----
export type CustomFieldType =
  | 'text'
  | 'number'
  | 'image'
  | 'rating'
  | 'boolean'
  | 'single-select'
  | 'multi-select'
  | 'date'
  | 'long-text';

export interface CustomFieldOption {
  id: string;
  label: string;
  labelAr: string;
  color?: string;
}

export interface CustomField {
  id: string;
  name: string;
  nameAr: string;
  type: CustomFieldType;
  options?: CustomFieldOption[];
  required?: boolean;
}

// ---- Collection Type ----
export type BuiltInCollectionType =
  | 'movies'
  | 'games'
  | 'books'
  | 'anime'
  | 'tv-shows'
  | 'shopping';

export type CollectionType = BuiltInCollectionType | 'custom';

// ---- Aspect Ratio ----
export type AspectRatio = '2:3' | '16:9' | '1:1' | '3:2' | '4:3';

// ---- Collection ----
export interface Collection {
  id: string;
  name: string;
  nameAr: string;
  type: CollectionType;
  icon: string;
  color: string;
  aspectRatio: AspectRatio;
  customFields?: CustomField[];
  createdAt: number;
  updatedAt: number;
  itemCount: number;
}

// ---- Game Platforms ----
export type GamePlatform =
  | 'steam'
  | 'epic-games'
  | 'xbox'
  | 'playstation'
  | 'nintendo'
  | 'pc'
  | 'mobile'
  | 'game-pass';

// ---- Game Play Modes ----
export type GamePlayMode = 'single-player' | 'two-players' | 'multiplayer';

// ---- Reading Status ----
export type ReadingStatus = 'not-started' | 'reading' | 'completed' | 'on-hold' | 'dropped';

// ---- Watch Status ----
export type WatchStatus = 'not-started' | 'watching' | 'completed' | 'on-hold' | 'dropped';

// ---- Item Base ----
export interface BaseItem {
  id: string;
  collectionId: string;
  name: string;
  image?: string;
  rating: number;
  favorite: boolean;
  recommended: boolean;
  downloadLater: boolean;
  notes: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
  customFieldValues?: Record<string, any>;
}

// ---- Movie Item ----
export interface MovieItem extends BaseItem {
  watched: boolean;
  year?: number;
  genre?: string[];
  director?: string;
}

// ---- Game Item ----
export interface GameItem extends BaseItem {
  played: boolean;
  genre?: string[];
  platforms: GamePlatform[];
  playModes: GamePlayMode[];
}

// ---- Book Item ----
export interface BookItem extends BaseItem {
  author?: string;
  genre?: string[];
  readingStatus: ReadingStatus;
  read: boolean;
}

// ---- Anime Item ----
export interface AnimeItem extends BaseItem {
  episodes: number;
  watchedEpisodes: number;
  status: WatchStatus;
  genre?: string[];
  studio?: string;
}

// ---- TV Show Item ----
export interface TVShowItem extends BaseItem {
  seasons: number;
  episodes: number;
  watchedEpisodes: number;
  status: WatchStatus;
  genre?: string[];
  network?: string;
}

// ---- Shopping Item ----
export interface ShoppingItem extends BaseItem {
  price: number;
  quantity: number;
  currency: CurrencyCode;
  purchased: boolean;
  url?: string;
}

// ---- Custom Item ----
export interface CustomItem extends BaseItem {
  // Uses customFieldValues for all extra data
}

// ---- Union Item Type ----
export type Item =
  | MovieItem
  | GameItem
  | BookItem
  | AnimeItem
  | TVShowItem
  | ShoppingItem
  | CustomItem;

// ---- History Action ----
export type HistoryActionType =
  | 'add'
  | 'delete'
  | 'edit'
  | 'change-name'
  | 'change-rating'
  | 'change-image'
  | 'change-tags'
  | 'change-status'
  | 'bulk-add'
  | 'bulk-delete'
  | 'restore'
  | 'permanent-delete';

export interface HistoryRecord {
  id: string;
  actionType: HistoryActionType;
  itemId: string;
  collectionId: string;
  itemName: string;
  timestamp: number;
  previousValue?: any;
  newValue?: any;
  fieldName?: string;
}

// ---- Recycle Bin Item ----
export interface RecycleBinItem {
  item: Item;
  deletedAt: number;
  originalCollectionId: string;
}

// ---- Settings ----
export interface AppSettings {
  language: LanguageCode;
  theme: ThemeMode;
  currency: CurrencyCode;
  defaultViewMode: ViewMode;
  defaultDensity: DensityMode;
  sidebarCollapsed: boolean;
  confirmDelete: boolean;
  autoBackup: boolean;
  backupInterval: number; // days
}

// ---- UI State ----
export interface UIState {
  currentView: 'dashboard' | 'collection' | 'history' | 'recycle-bin' | 'settings';
  selectedCollectionId: string | null;
  searchQuery: string;
  viewMode: ViewMode;
  density: DensityMode;
  sortOption: SortOption;
  selectedItems: string[];
  selectionMode: boolean;
  isItemModalOpen: boolean;
  editingItemId: string | null;
  isAddItemModalOpen: boolean;
  isAddCollectionModalOpen: boolean;
  globalSearchOpen: boolean;
  filterPanelOpen: boolean;
  activeFilters: FilterState;
  imageUploadDialogOpen: boolean;
  bulkUploadDialogOpen: boolean;
}

// ---- Filter State ----
export interface FilterState {
  name: string;
  rating: number | null;
  favorite: boolean | null;
  recommended: boolean | null;
  tags: string[];
  collectionType: CollectionType | null;
  status: string | null;
  genre: string[];
  platform: string[];
  dateFrom: string | null;
  dateTo: string | null;
}

// ---- Stats ----
export interface DashboardStats {
  totalItems: number;
  totalCollections: number;
  totalFavorites: number;
  totalRecommended: number;
  totalDownloadLater: number;
  averageRating: number;
  recentItems: Item[];
  recentHistory: HistoryRecord[];
}

// ---- Collection Form Data ----
export interface CollectionFormData {
  name: string;
  nameAr: string;
  type: 'custom';
  icon: string;
  color: string;
  aspectRatio: AspectRatio;
  customFields: CustomField[];
}

// ---- Item Form Data ----
export interface ItemFormData {
  name: string;
  image?: string;
  rating: number;
  favorite: boolean;
  recommended: boolean;
  downloadLater: boolean;
  notes: string;
  tags: string[];
  // Type-specific fields
  watched?: boolean;
  played?: boolean;
  read?: boolean;
  readingStatus?: ReadingStatus;
  status?: WatchStatus;
  author?: string;
  director?: string;
  studio?: string;
  network?: string;
  year?: number;
  seasons?: number;
  episodes?: number;
  watchedEpisodes?: number;
  genre?: string[];
  platforms?: GamePlatform[];
  playModes?: GamePlayMode[];
  price?: number;
  quantity?: number;
  purchased?: boolean;
  url?: string;
  customFieldValues?: Record<string, any>;
}

// ---- Bulk Upload Item ----
export interface BulkUploadItem {
  id: string;
  file: File;
  preview: string;
  name: string;
  selected: boolean;
  collectionId: string;
}

// ---- Nav Item ----
export interface NavItem {
  id: string;
  label: string;
  labelAr: string;
  icon: string;
  href: string;
  badge?: number;
  color?: string;
}

// ---- Toast ----
export interface Toast {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'warning' | 'info';
}
