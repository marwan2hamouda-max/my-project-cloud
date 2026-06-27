import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import {
  Grid3X3,
  Plus,
  Upload,
  CheckSquare,
  X,
  Trash2,
  Menu,
  Rows3,
  Rows2,
  AlignJustify,
  List,
  LayoutDashboard,
  Image,
  Square,
  ChevronDown,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useUIStore, getEffectiveViewMode, getEffectiveDensity, getEffectiveSortOption } from '@/stores/uiStore';
import { useItemStore } from '@/stores/itemStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useRecycleBinStore } from '@/stores/recycleBinStore';
import { useHistoryStore, logAction } from '@/stores/historyStore';
import { cn } from '@/lib/utils';
import type { ViewMode, DensityMode } from '@/types';
import { currencies } from '@/lib/currency';

interface TopBarProps {
  onSearchClick: () => void;
}

const viewModes: { mode: ViewMode; icon: React.ElementType; label: string }[] = [
  { mode: 'list', icon: List, label: 'List' },
  { mode: 'grid', icon: Grid3X3, label: 'Grid' },
  { mode: 'gallery', icon: Image, label: 'Gallery' },
  { mode: 'large-cards', icon: Square, label: 'Large' },
  { mode: 'comfortable', icon: LayoutDashboard, label: 'Comfort' },
];

const densityModes: { mode: DensityMode; icon: React.ElementType; label: string; labelAr: string }[] = [
  { mode: 'compact', icon: Rows3, label: 'Compact', labelAr: 'مضغوط' },
  { mode: 'comfortable', icon: Rows2, label: 'Comfortable', labelAr: 'مريح' },
  { mode: 'large', icon: AlignJustify, label: 'Large', labelAr: 'كبير' },
];

export default function TopBar({ onSearchClick }: TopBarProps) {
  useTranslation();
  const location = useLocation();
  const language = useSettingsStore((state) => state.language);
  const currency = useSettingsStore((state) => state.currency);
  const viewMode = useUIStore((state) => getEffectiveViewMode(state));
  const density = useUIStore((state) => getEffectiveDensity(state));
  const sortOption = useUIStore((state) => getEffectiveSortOption(state));
  const selectionMode = useUIStore((state) => state.selectionMode);
  const selectedItems = useUIStore((state) => state.selectedItems);
  const setViewMode = useUIStore((state) => state.setViewMode);
  const setDensity = useUIStore((state) => state.setDensity);
  const setSortOption = useUIStore((state) => state.setSortOption);
  const openAddItemModal = useUIStore((state) => state.openAddItemModal);
  const setBulkUploadDialogOpen = useUIStore((state) => state.setBulkUploadDialogOpen);
  const setSelectionMode = useUIStore((state) => state.setSelectionMode);
  const deselectAllItems = useUIStore((state) => state.deselectAllItems);
  const filterPanelOpen = useUIStore((state) => state.filterPanelOpen);
  const setFilterPanelOpen = useUIStore((state) => state.setFilterPanelOpen);
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);
  const isRTL = language === 'ar';
  const isCollectionView = location.pathname.startsWith('/collection/');
  const addToBin = useRecycleBinStore((state) => state.addToBin);
  const addRecord = useHistoryStore((state) => state.addRecord);
  const updateItemCount = useCollectionStore((state) => state.updateItemCount);
  const currencySymbol = currencies.find((c) => c.code === currency)?.symbol || 'ج.م';

  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const [viewDropdownOpen, setViewDropdownOpen] = useState(false);
  const viewDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!viewDropdownOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (viewDropdownRef.current && !viewDropdownRef.current.contains(e.target as Node)) {
        setViewDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [viewDropdownOpen]);

  const handleDeleteSelected = () => {
    setBulkDeleteConfirmOpen(true);
  };

  const handleConfirmBulkDelete = () => {
    const currentSelected = useUIStore.getState().selectedItems;
    if (currentSelected.length === 0) return;

    const currentItems = useItemStore.getState().items;
    const itemsToDelete = currentItems.filter((item) => currentSelected.includes(item.id));
    const affectedCollectionIds = new Set(itemsToDelete.map((item) => item.collectionId));
    itemsToDelete.forEach((item) => {
      addToBin(item, item.collectionId);
      logAction(addRecord, 'delete', item.id, item.collectionId, item.name);
    });
    useItemStore.getState().deleteItems(currentSelected);
    const remainingItems = useItemStore.getState().items;
    affectedCollectionIds.forEach((collId) => updateItemCount(collId, remainingItems));
    deselectAllItems();
    setSelectionMode(false);
    setBulkDeleteConfirmOpen(false);
  };

  const handleCancelSelection = () => {
    deselectAllItems();
    setSelectionMode(false);
  };

  return (
    <>
      <header className="flex items-center justify-between px-3 sm:px-4 py-2.5 border-b border-[hsl(225,12%,20%)] bg-[hsl(225,20%,8%)] shrink-0 gap-2">
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        {isCollectionView && !selectionMode && (
          <>
            <button
              onClick={openAddItemModal}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 text-white hover:opacity-90 transition-opacity shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">{isRTL ? 'إضافة عنصر' : 'Add Item'}</span>
            </button>
            <button
              onClick={() => setBulkUploadDialogOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground hover:bg-[hsl(225,18%,14%)] transition-colors shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden md:inline">{isRTL ? 'رفع جماعي' : 'Bulk Upload'}</span>
            </button>
          </>
        )}

        {selectionMode && (
          <>
            <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground shrink-0">
              <CheckSquare className="w-4 h-4 text-violet-400" />
              <span>{selectedItems.length}</span>
            </div>
            <button
              onClick={handleDeleteSelected}
              disabled={selectedItems.length === 0}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50 shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">{isRTL ? 'حذف' : 'Delete'}</span>
            </button>
            <button
              onClick={handleCancelSelection}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">{isRTL ? 'إلغاء' : 'Cancel'}</span>
            </button>
          </>
        )}
      </div>

      {isCollectionView && (
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <div ref={viewDropdownRef} className="relative sm:hidden">
            <button
              onClick={() => setViewDropdownOpen(!viewDropdownOpen)}
              className={cn(
                'flex items-center gap-1 p-1 sm:p-1.5 rounded-lg border transition-colors',
                viewDropdownOpen
                  ? 'bg-[hsl(225,18%,11%)] border-violet-500/30 text-violet-400'
                  : 'bg-[hsl(225,15%,16%)] border-[hsl(225,12%,20%)] text-muted-foreground hover:text-foreground'
              )}
            >
              {viewModes.find((v) => v.mode === viewMode)?.icon && (() => {
                const Icon = viewModes.find((v) => v.mode === viewMode)!.icon;
                return <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
              })()}
              <ChevronDown className={cn('w-3 h-3 transition-transform', viewDropdownOpen && 'rotate-180')} />
            </button>
            {viewDropdownOpen && (
              <div className="absolute top-full mt-1 right-0 z-50 w-40 py-1 rounded-lg bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] shadow-xl animate-scale-in">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{isRTL ? 'وضع العرض' : 'View Mode'}</div>
                {viewModes.map(({ mode, icon: Icon, label }) => (
                  <button
                    key={mode}
                    onClick={() => { setViewMode(mode); setViewDropdownOpen(false); }}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-2.5 py-2 text-xs transition-colors',
                      viewMode === mode
                        ? 'bg-[hsl(252,100%,69%)]/10 text-[hsl(252,100%,75%)]'
                        : 'text-foreground hover:bg-[hsl(225,15%,16%)]'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{isRTL ? (mode === 'list' ? 'قائمة' : mode === 'grid' ? 'شبكة' : mode === 'gallery' ? 'معرض' : mode === 'large-cards' ? 'بطاقات كبيرة' : 'مريحة') : label}</span>
                  </button>
                ))}
                <div className="border-t border-[hsl(225,12%,20%)] mt-1 pt-1">
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{isRTL ? 'الكثافة' : 'Density'}</div>
                  {densityModes.map(({ mode, icon: Icon, labelAr }) => (
                    <button
                      key={mode}
                      onClick={() => { setDensity(mode); setViewDropdownOpen(false); }}
                      className={cn(
                        'w-full flex items-center gap-2.5 px-2.5 py-2 text-xs transition-colors',
                        density === mode
                          ? 'bg-[hsl(252,100%,69%)]/10 text-[hsl(252,100%,75%)]'
                          : 'text-foreground hover:bg-[hsl(225,15%,16%)]'
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{isRTL ? labelAr : mode === 'compact' ? 'Compact' : mode === 'comfortable' ? 'Comfortable' : 'Large'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)]">
            {viewModes.map(({ mode, icon: Icon }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  'p-1 sm:p-1.5 rounded-md transition-all',
                  viewMode === mode
                    ? 'bg-[hsl(225,18%,11%)] text-violet-400 shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)]">
            {densityModes.map(({ mode, icon: Icon, labelAr }) => (
              <button
                key={mode}
                onClick={() => setDensity(mode)}
                className={cn(
                  'p-1 sm:p-1.5 rounded-md transition-all',
                  density === mode
                    ? 'bg-[hsl(225,18%,11%)] text-violet-400 shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                title={labelAr}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            ))}
          </div>

          <button
            onClick={() => setSortOption({ ...sortOption, direction: sortOption.direction === 'asc' ? 'desc' : 'asc' })}
            className="p-1 sm:p-1.5 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-muted-foreground hover:text-foreground transition-colors"
          >
            {sortOption.direction === 'asc' ? (
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12l7-7 7 7" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 19V5M5 12l7 7 7-7" />
              </svg>
            )}
          </button>

          <button
            onClick={() => setFilterPanelOpen(!filterPanelOpen)}
            className={cn(
              'p-1 sm:p-1.5 rounded-lg border transition-colors',
              filterPanelOpen
                ? 'bg-violet-500/10 border-violet-500/30 text-violet-400'
                : 'bg-[hsl(225,15%,16%)] border-[hsl(225,12%,20%)] text-muted-foreground hover:text-foreground'
            )}
          >
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
            </svg>
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{currencySymbol}</span>
          <span>{currency}</span>
        </div>

        <button
          onClick={onSearchClick}
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-muted-foreground hover:text-foreground transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
          <span className="hidden md:inline text-sm">{isRTL ? 'البحث...' : 'Search...'}</span>
          <kbd className="hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono rounded bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] text-muted-foreground">Ctrl K</kbd>
        </button>

        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-[hsl(225,15%,16%)] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>
    </header>

    {bulkDeleteConfirmOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setBulkDeleteConfirmOpen(false)}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div className="relative w-full max-w-sm mx-4 bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] rounded-xl shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
          <div className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-red-500/10">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">{isRTL ? 'تأكيد الحذف الجماعي' : 'Confirm Bulk Delete'}</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              {isRTL
                ? `هل أنت متأكد من حذف ${selectedItems.length} عنصر(عناصر)? لا يمكن التراجع.`
                : `Are you sure you want to delete ${selectedItems.length} item(s)? This cannot be undone.`}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button onClick={() => setBulkDeleteConfirmOpen(false)} className="px-4 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-[hsl(225,15%,16%)] transition-colors">{isRTL ? 'إلغاء' : 'Cancel'}</button>
              <button onClick={handleConfirmBulkDelete} className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors">{isRTL ? 'حذف' : 'Delete'}</button>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
