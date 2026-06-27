import { useTranslation } from 'react-i18next';
import {
  Trash2,
  RotateCcw,
  XCircle,
  Folder,
  Clock,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useRecycleBinStore } from '@/stores/recycleBinStore';
import { useItemStore } from '@/stores/itemStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useHistoryStore, logAction } from '@/stores/historyStore';
import { cn } from '@/lib/utils';
import { getAspectRatioClass } from '@/lib/theme';

export default function RecycleBinPage() {
  useTranslation();
  const language = useSettingsStore((state) => state.language);
  const items = useRecycleBinStore((state) => state.items);
  const restoreItem = useRecycleBinStore((state) => state.restoreItem);
  const restoreAll = useRecycleBinStore((state) => state.restoreAll);
  const permanentDelete = useRecycleBinStore((state) => state.permanentDelete);
  const emptyBin = useRecycleBinStore((state) => state.emptyBin);
  const addItem = useItemStore((state) => state.addItem);
  const collections = useCollectionStore((state) => state.collections);
  const addRecord = useHistoryStore((state) => state.addRecord);
  const isRTL = language === 'ar';

  const handleRestore = (id: string) => {
    const binItem = restoreItem(id);
    if (binItem) {
      addItem(binItem.originalCollectionId, {
        name: binItem.item.name,
        image: binItem.item.image,
        rating: binItem.item.rating,
        favorite: binItem.item.favorite,
        recommended: binItem.item.recommended,
        downloadLater: binItem.item.downloadLater,
        notes: binItem.item.notes,
        tags: binItem.item.tags,
        customFieldValues: binItem.item.customFieldValues,
      });
      logAction(addRecord, 'restore', binItem.item.id, binItem.originalCollectionId, binItem.item.name);
    }
  };

  const handleRestoreAll = () => {
    const allItems = restoreAll();
    allItems.forEach((binItem) => {
      addItem(binItem.originalCollectionId, {
        name: binItem.item.name,
        image: binItem.item.image,
        rating: binItem.item.rating,
        favorite: binItem.item.favorite,
        recommended: binItem.item.recommended,
        downloadLater: binItem.item.downloadLater,
        notes: binItem.item.notes,
        tags: binItem.item.tags,
        customFieldValues: binItem.item.customFieldValues,
      });
    });
  };

  const handlePermanentDelete = (id: string) => {
    if (window.confirm(isRTL ? 'حذف نهائي؟ لا يمكن التراجع!' : 'Permanently delete? Cannot be undone!')) {
      permanentDelete(id);
    }
  };

  const handleEmptyBin = () => {
    if (window.confirm(isRTL ? 'إفراغ السلة نهائياً؟' : 'Empty bin permanently?')) {
      emptyBin();
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 rounded-xl bg-red-500/10">
            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white">{isRTL ? 'سلة المحذوفات' : 'Recycle Bin'}</h1>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{items.length} {isRTL ? 'عنصر' : 'items'}</p>
          </div>
        </div>
        {items.length > 0 && (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button onClick={handleRestoreAll} className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors">
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" /><span className="hidden sm:inline">{isRTL ? 'استعادة الكل' : 'Restore All'}</span><span className="sm:hidden">{isRTL ? 'الكل' : 'All'}</span>
            </button>
            <button onClick={handleEmptyBin} className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
              <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" /><span className="hidden sm:inline">{isRTL ? 'إفراغ السلة' : 'Empty Bin'}</span><span className="sm:hidden">{isRTL ? 'إفراغ' : 'Empty'}</span>
            </button>
          </div>
        )}
      </div>

      {items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <div className="w-16 h-16 rounded-2xl bg-[hsl(225,15%,16%)] flex items-center justify-center mb-4">
            <Trash2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-1">{isRTL ? 'السلة فارغة' : 'Recycle Bin Empty'}</h3>
          <p className="text-sm">{isRTL ? 'العناصر المحذوفة تظهر هنا' : 'Deleted items will appear here'}</p>
        </div>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4">
          {items.map(({ item, deletedAt, originalCollectionId }) => {
            const collection = collections.find((c) => c.id === originalCollectionId);
            const aspectRatioClass = collection ? getAspectRatioClass(collection.aspectRatio) : 'aspect-[2/3]';
            return (
              <div key={item.id} className="group rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] overflow-hidden hover:border-[hsl(225,12%,25%)] transition-all">
                <div className={cn('relative overflow-hidden bg-[hsl(225,15%,16%)]', aspectRatioClass)}>
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Folder className="w-10 h-10 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="text-sm font-medium text-white truncate">{item.name}</h3>
                    <p className="text-[10px] text-white/60">{isRTL ? collection?.nameAr : collection?.name}</p>
                  </div>
                </div>
                <div className="p-2 sm:p-3">
                  <div className="flex items-center gap-1 mb-2 sm:mb-3 text-[10px] sm:text-[11px] text-muted-foreground">
                    <Clock className="w-3 h-3" />{formatTime(deletedAt)}
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button onClick={() => handleRestore(item.id)} className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 sm:py-2 text-[10px] sm:text-xs rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors">
                      <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />{isRTL ? 'استعادة' : 'Restore'}
                    </button>
                    <button onClick={() => handlePermanentDelete(item.id)} className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 sm:py-2 text-[10px] sm:text-xs rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
                      <XCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />{isRTL ? 'حذف نهائي' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
