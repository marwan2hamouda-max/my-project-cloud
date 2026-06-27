import { useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Film,
  Gamepad2,
  BookOpen,
  Tv,
  Monitor,
  ShoppingCart,
  Folder,
  Plus,
} from 'lucide-react';
import { useCollectionStore } from '@/stores/collectionStore';
import { useItemStore } from '@/stores/itemStore';
import { useUIStore, getEffectiveViewMode, getEffectiveDensity, getEffectiveSortOption } from '@/stores/uiStore';
import { useSettingsStore } from '@/stores/settingsStore';
import ItemCard from '@/components/cards/ItemCard';
import FilterPanel from '@/components/filters/FilterPanel';
import { getGridCols } from '@/lib/theme';

const collectionIconMap: Record<string, React.ElementType> = {
  film: Film,
  'gamepad-2': Gamepad2,
  'book-open': BookOpen,
  tv: Tv,
  monitor: Monitor,
  'shopping-cart': ShoppingCart,
  folder: Folder,
};

const getDataCompleteness = (item: any): number => {
  let filled = 0;
  let total = 0;
  const check = (val: any) => { total++; if (val && val !== 0 && val !== false && val !== '' && val !== undefined) filled++; };
  check(item.name);
  check(item.image);
  check(item.rating > 0 ? item.rating : undefined);
  check(item.favorite ? 1 : undefined);
  check(item.recommended ? 1 : undefined);
  check(item.downloadLater ? 1 : undefined);
  check(item.notes);
  if (item.tags?.length > 0) filled++;
  total++;
  if (item.genre?.length > 0) filled++;
  total++;
  if ('watched' in item) { check(item.watched ? 1 : undefined); }
  if ('played' in item) { check(item.played ? 1 : undefined); }
  if ('read' in item) { check(item.read ? 1 : undefined); }
  if ('readingStatus' in item) { check(item.readingStatus !== 'not-started' ? item.readingStatus : undefined); }
  if ('author' in item) { check(item.author); }
  if ('platforms' in item) { check(item.platforms?.length > 0 ? 1 : undefined); }
  if ('price' in item) { check(item.price > 0 ? item.price : undefined); }
  return total > 0 ? filled / total : 0;
};

const getSmartPriority = (item: any): number => {
  if (item.rating >= 6 && item.favorite && item.recommended) return 0;
  if (item.rating >= 6 && (item.favorite || item.recommended)) return 1;
  if (item.rating >= 6) return 2;
  if (item.favorite && item.recommended) return 3;
  if (item.recommended) return 4;
  if (item.favorite) return 5;
  if (item.rating >= 4) return 6;
  if (item.rating >= 3) return 7;
  if (item.downloadLater) return 8;
  return 9;
};

const sortSmartly = (items: any[], sortItemsFn: (items: any[], sort: any) => any[], sortOption: any) => {
  const buckets: any[][] = Array.from({ length: 10 }, () => []);

  items.forEach((item) => {
    const priority = getSmartPriority(item);
    buckets[priority].push(item);
  });

  const sortedBuckets = buckets.map((bucket) => {
    const sorted = sortItemsFn(bucket, sortOption);
    return sorted.sort((a: any, b: any) => getDataCompleteness(b) - getDataCompleteness(a));
  });

  return sortedBuckets.flat();
};

export default function CollectionView() {
  const { collectionId } = useParams<{ collectionId: string }>();
  const navigate = useNavigate();
  const language = useSettingsStore((state) => state.language);
  const collection = useCollectionStore((state) => state.collections.find((c) => c.id === collectionId));
  const items = useItemStore((state) => state.items);
  const viewMode = useUIStore((state) => getEffectiveViewMode(state));
  const density = useUIStore((state) => getEffectiveDensity(state));
  const sortOption = useUIStore((state) => getEffectiveSortOption(state));
  const searchQuery = useUIStore((state) => state.searchQuery);
  const selectionMode = useUIStore((state) => state.selectionMode);
  const selectedItems = useUIStore((state) => state.selectedItems);
  const setViewingItemId = useUIStore((state) => state.openItemModal);
  const toggleItemSelection = useUIStore((state) => state.toggleItemSelection);
  const openAddItemModal = useUIStore((state) => state.openAddItemModal);
  const setSelectionMode = useUIStore((state) => state.setSelectionMode);
  const filterPanelOpen = useUIStore((state) => state.filterPanelOpen);
  const setFilterPanelOpen = useUIStore((state) => state.setFilterPanelOpen);
  const selectCollection = useUIStore((state) => state.selectCollection);
  const sortItems = useItemStore((state) => state.sortItems);
  const isRTL = language === 'ar';

  useEffect(() => {
    if (collectionId) selectCollection(collectionId);
    return () => selectCollection(null);
  }, [collectionId, selectCollection]);

  const collectionItems = useMemo(() => {
    if (!collectionId) return [];
    let filtered = items.filter((item) => item.collectionId === collectionId);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((item) => item.name.toLowerCase().includes(q) || item.tags.some((tag) => tag.toLowerCase().includes(q)));
    }
    return sortSmartly(filtered, sortItems, sortOption);
  }, [collectionId, items, searchQuery, sortOption, sortItems]);

  if (!collection) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-muted-foreground">
        <Folder className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-lg font-medium">{isRTL ? 'المجموعة غير موجودة' : 'Collection not found'}</p>
        <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 text-sm rounded-lg bg-violet-500 text-white hover:opacity-90 transition-opacity">
          {isRTL ? 'العودة للرئيسية' : 'Back to Dashboard'}
        </button>
      </div>
    );
  }

  const IconComp = collectionIconMap[collection.icon] || Folder;
  const allTags = [...new Set(collectionItems.flatMap((item) => item.tags))];

  return (
    <div className="flex h-full" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex-1 min-w-0">
        <div className="px-3 sm:px-6 py-3 sm:py-4 border-b border-[hsl(225,12%,20%)]">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl" style={{ backgroundColor: `${collection.color}20` }}>
              <IconComp className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: collection.color }} />
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-bold text-white">{isRTL ? collection.nameAr : collection.name}</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                {collectionItems.length} {isRTL ? (collectionItems.length === 1 ? 'عنصر' : 'عناصر') : (collectionItems.length === 1 ? 'item' : 'items')}
              </p>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-6">
          {collectionItems.length === 0 && !searchQuery && (
            <div className="flex flex-col items-center justify-center py-8 sm:py-16 animate-fade-in">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-[hsl(225,15%,16%)] flex items-center justify-center mb-3 sm:mb-4">
                <Folder className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white mb-1">{isRTL ? 'لا توجد عناصر بعد' : 'No items yet'}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mb-4 sm:mb-6">{isRTL ? 'أضف أول عنصر لهذه المجموعة' : 'Add your first item to this collection'}</p>
              <button onClick={openAddItemModal} className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-medium rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 text-white hover:opacity-90 transition-opacity">
                <Plus className="w-4 h-4" />
                <span>{isRTL ? 'إضافة أول عنصر' : 'Add First Item'}</span>
              </button>
            </div>
          )}

          {collectionItems.length === 0 && searchQuery && (
            <div className="flex flex-col items-center justify-center py-8 sm:py-16">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-[hsl(225,15%,16%)] flex items-center justify-center mb-3 sm:mb-4">
                <Folder className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white mb-1">{isRTL ? 'لا توجد نتائج' : 'No results'}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">{isRTL ? 'جرب بحثاً مختلفاً' : 'Try a different search'}</p>
            </div>
          )}

          {collectionItems.length > 0 && (
            <div className={`grid gap-2 sm:gap-4 ${getGridCols(density)}`}>
              {collectionItems.map((item, index) => (
                <div key={item.id} className="animate-fade-in" style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}>
                  <ItemCard
                    item={item}
                    collection={collection}
                    viewMode={viewMode}
                    density={density}
                    selectionMode={selectionMode}
                    selected={selectedItems.includes(item.id)}
                    onSelect={() => toggleItemSelection(item.id)}
                    onEnterSelectionMode={() => { setSelectionMode(true); toggleItemSelection(item.id); }}
                    onClick={() => { if (selectionMode) { toggleItemSelection(item.id); } else { setViewingItemId(item.id); } }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {filterPanelOpen && <FilterPanel tags={allTags} onClose={() => setFilterPanelOpen(false)} />}
    </div>
  );
}
