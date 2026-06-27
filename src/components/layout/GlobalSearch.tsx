import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Film,
  Gamepad2,
  BookOpen,
  Tv,
  Monitor,
  ShoppingCart,
  Folder,
  Star,
  Heart,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { useItemStore } from '@/stores/itemStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';

interface GlobalSearchProps {
  open: boolean;
  onClose: () => void;
}

const collectionIconMap: Record<string, React.ElementType> = {
  film: Film,
  'gamepad-2': Gamepad2,
  'book-open': BookOpen,
  tv: Tv,
  monitor: Monitor,
  'shopping-cart': ShoppingCart,
  folder: Folder,
};

export default function GlobalSearch({ open, onClose }: GlobalSearchProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const language = useSettingsStore((state) => state.language);
  const items = useItemStore((state) => state.items);
  const collections = useCollectionStore((state) => state.collections);
  const isRTL = language === 'ar';

  const filteredItems = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        item.notes.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query, items]);

  const filteredCollections = useMemo(() => {
    if (!query.trim()) return collections.slice(0, 4);
    const q = query.toLowerCase().trim();
    return collections.filter(
      (c) => c.name.toLowerCase().includes(q) || c.nameAr.toLowerCase().includes(q)
    );
  }, [query, collections]);

  const hasResults = filteredItems.length > 0 || filteredCollections.length > 0;

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filteredItems.length + filteredCollections.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedIndex < filteredCollections.length) {
          const collection = filteredCollections[selectedIndex];
          if (collection) { navigate(`/collection/${collection.id}`); onClose(); }
        } else {
          const itemIndex = selectedIndex - filteredCollections.length;
          const item = filteredItems[itemIndex];
          if (item) { navigate(`/collection/${item.collectionId}`); onClose(); }
        }
      } else if (e.key === 'Escape') { onClose(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, selectedIndex, filteredItems, filteredCollections, navigate, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] sm:pt-[15vh]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-xl mx-2 sm:mx-4 bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] rounded-xl shadow-2xl overflow-hidden animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3.5 border-b border-[hsl(225,12%,20%)]">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground shrink-0" />
          <input ref={inputRef} type="text" value={query} onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            placeholder={isRTL ? 'البحث في المجموعات...' : 'Search collections...'}
            className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground text-xs sm:text-sm focus:outline-none" dir={isRTL ? 'rtl' : 'ltr'} />
          <kbd onClick={onClose} className="cursor-pointer px-1 sm:px-1.5 py-0.5 text-[9px] sm:text-[10px] font-mono rounded bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-muted-foreground hover:text-foreground transition-colors">ESC</kbd>
        </div>

        <div className="max-h-[50vh] overflow-y-auto">
          {!hasResults && query.trim() && (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Search className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm">{isRTL ? 'لا توجد نتائج' : 'No results found'}</p>
            </div>
          )}

          {filteredCollections.length > 0 && (
            <div className="py-2">
              <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{isRTL ? 'المجموعات' : 'Collections'}</div>
              {filteredCollections.map((collection, index) => {
                const IconComp = collectionIconMap[collection.icon] || Folder;
                const isSelected = index === selectedIndex;
                return (
                  <button key={collection.id} onClick={() => { navigate(`/collection/${collection.id}`); onClose(); }}
                    className={cn('w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm transition-colors', isSelected ? 'bg-[hsl(252,100%,69%)]/10 text-[hsl(252,100%,75%)]' : 'text-foreground hover:bg-[hsl(225,15%,16%)]')}>
                    <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0" style={{ backgroundColor: `${collection.color}20` }}>
                      <IconComp className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color: collection.color }} />
                    </div>
                    <div className="flex-1 text-right">
                      <div className="font-medium">{isRTL ? collection.nameAr : collection.name}</div>
                      <div className="text-[11px] text-muted-foreground">{collection.itemCount} {isRTL ? 'عنصر' : 'items'}</div>
                    </div>
                    {isRTL ? <ArrowLeft className="w-4 h-4 text-muted-foreground" /> : <ArrowRight className="w-4 h-4 text-muted-foreground" />}
                  </button>
                );
              })}
            </div>
          )}

          {filteredItems.length > 0 && (
            <div className="py-2 border-t border-[hsl(225,12%,20%)]">
              <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{isRTL ? 'العناصر' : 'Items'}</div>
              {filteredItems.map((item, index) => {
                const collection = collections.find((c) => c.id === item.collectionId);
                const actualIndex = index + filteredCollections.length;
                const isSelected = actualIndex === selectedIndex;
                return (
                  <button key={item.id} onClick={() => { navigate(`/collection/${item.collectionId}`); onClose(); }}
                    className={cn('w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm transition-colors', isSelected ? 'bg-[hsl(252,100%,69%)]/10 text-[hsl(252,100%,75%)]' : 'text-foreground hover:bg-[hsl(225,15%,16%)]')}>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg overflow-hidden bg-[hsl(225,15%,16%)] shrink-0">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Folder className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" /></div>
                      )}
                    </div>
                    <div className="flex-1 text-right min-w-0">
                      <div className="font-medium truncate">{item.name}</div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span>{collection ? (isRTL ? collection.nameAr : collection.name) : ''}</span>
                        {item.rating > 0 && (<span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />{item.rating}</span>)}
                      </div>
                    </div>
                    {item.favorite && <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 border-t border-[hsl(225,12%,20%)] text-[9px] sm:text-[10px] text-muted-foreground bg-[hsl(225,20%,8%)]">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="flex items-center gap-0.5 sm:gap-1"><kbd className="px-0.5 sm:px-1 rounded bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)]">↑↓</kbd><span className="hidden sm:inline">{isRTL ? 'للتنقل' : 'Navigate'}</span></span>
            <span className="flex items-center gap-0.5 sm:gap-1"><kbd className="px-0.5 sm:px-1 rounded bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)]">↵</kbd><span className="hidden sm:inline">{isRTL ? 'للاختيار' : 'Select'}</span></span>
          </div>
          <span>{items.length} {isRTL ? 'عنصر' : 'items'}</span>
        </div>
      </div>
    </div>
  );
}
