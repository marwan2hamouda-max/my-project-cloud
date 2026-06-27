import { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Folder, Heart, ThumbsUp, Download } from 'lucide-react';
import { useItemStore } from '@/stores/itemStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useUIStore } from '@/stores/uiStore';
import ItemCard from '@/components/cards/ItemCard';
import { getGridCols } from '@/lib/theme';

export default function FilteredItemsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const language = useSettingsStore((state) => state.language);
  const items = useItemStore((state) => state.items);
  const collections = useCollectionStore((state) => state.collections);
  const viewMode = useUIStore((state) => state.viewMode);
  const density = useUIStore((state) => state.density);
  const selectionMode = useUIStore((state) => state.selectionMode);
  const selectedItems = useUIStore((state) => state.selectedItems);
  const toggleItemSelection = useUIStore((state) => state.toggleItemSelection);
  const setViewingItemId = useUIStore((state) => state.openItemModal);
  const setSelectionMode = useUIStore((state) => state.setSelectionMode);
  const isRTL = language === 'ar';

  const pageType = location.pathname.replace('/', '');
  const titleMap: Record<string, { title: string; titleAr: string; filter: (item: (typeof items)[number]) => boolean }> = {
    favorites: { title: 'Favorites', titleAr: 'المفضلة', filter: (item) => item.favorite },
    recommended: { title: 'Recommended', titleAr: 'الموصى بها', filter: (item) => item.recommended },
    'download-later': { title: 'Download Later', titleAr: 'التنزيل لاحقاً', filter: (item) => item.downloadLater },
  };

  const pageInfo = titleMap[pageType];

  const filteredItems = useMemo(() => {
    if (!pageInfo) return [];
    return items.filter(pageInfo.filter);
  }, [items, pageInfo]);

  const PageIcon = pageType === 'favorites' ? Heart : pageType === 'recommended' ? ThumbsUp : Download;

  if (!pageInfo) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center text-muted-foreground">
        <Folder className="mb-4 h-12 w-12 opacity-50" />
        <p className="text-lg font-medium">{isRTL ? 'الصفحة غير موجودة' : 'Page not found'}</p>
      </div>
    );
  }

  return (
    <div className="p-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => navigate('/')} className="rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] p-2 text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
            <PageIcon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white">{isRTL ? pageInfo.titleAr : pageInfo.title}</h1>
            <p className="text-sm text-muted-foreground">{filteredItems.length} {isRTL ? 'عنصر' : 'items'}</p>
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-2xl border border-dashed border-[hsl(225,12%,25%)] bg-[hsl(225,15%,16%)]/40 p-10 text-center">
          <Folder className="mb-4 h-10 w-10 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-white">{isRTL ? 'لا توجد عناصر هنا بعد' : 'No items here yet'}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{isRTL ? 'أضف عناصر ثم حدِّدها كمفضلة أو موصى بها أو للتنزيل لاحقاً' : 'Add items and mark them as favorites, recommended, or download later'}</p>
        </div>
      ) : (
        <div className={`grid gap-4 ${getGridCols(density)}`}>
          {filteredItems.map((item) => {
            const collection = collections.find((c) => c.id === item.collectionId);
            if (!collection) return null;
            return (
              <ItemCard
                key={item.id}
                item={item}
                collection={collection}
                viewMode={viewMode}
                density={density}
                selectionMode={selectionMode}
                selected={selectedItems.includes(item.id)}
                onSelect={() => toggleItemSelection(item.id)}
                onEnterSelectionMode={() => { setSelectionMode(true); toggleItemSelection(item.id); }}
                onClick={() => {
                  if (selectionMode) toggleItemSelection(item.id);
                  else setViewingItemId(item.id);
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
