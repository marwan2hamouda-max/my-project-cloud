import { useSettingsStore } from '@/stores/settingsStore';
import { useUIStore } from '@/stores/uiStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import type { GamePlatform } from '@/types';

interface FilterPanelProps {
  tags: string[];
  onClose: () => void;
}

const MOVIE_GENRES = ['أكشن','مغامرات','انيميشن','كوميدي','دراما','عائلي','فانتازيا','تاريخي','رعب','غموض','رومانسي','أبطال خارقون'];
const BOOK_GENRES = ['رواية','فانتازيا','خيال علمي','رعب','غموض','إثارة','مغامرات','رومانسي','تاريخي','سيرة ذاتية','فلسفة','علم نفس','تطوير الذات','الإنتاجية','إدارة أعمال','استثمار','تسويق','ديني','إسلامي','تعليمي','برمجة','تقنية','علوم','أخرى'];
const SHOPPING_CATEGORIES = ['إلكترونيات','قطع كمبيوتر','ألعاب','هواتف','منزل','مطبخ','مكتب','كتب','ملابس','أحذية','إكسسوارات','صحة','رياضة','سيارات','أخرى'];
const GAME_GENRES = ['أكشن','مغامرات','رعب','كوميدي','دراما','رياضية','استراتيجية','مغامرات'];

function FilterContent({ tags, onClose }: FilterPanelProps) {
  const language = useSettingsStore((state) => state.language);
  const activeFilters = useUIStore((state) => state.activeFilters);
  const setActiveFilters = useUIStore((state) => state.setActiveFilters);
  const selectedCollectionId = useUIStore((state) => state.selectedCollectionId);
  const collections = useCollectionStore((state) => state.collections);
  const isRTL = language === 'ar';

  const collection = selectedCollectionId ? collections.find((c) => c.id === selectedCollectionId) : null;
  const collectionType = collection?.type;

  const handleRatingChange = (rating: number | null) => {
    setActiveFilters({ ...activeFilters, rating });
  };

  const handleFavoriteChange = (favorite: boolean | null) => {
    setActiveFilters({ ...activeFilters, favorite });
  };

  const handleRecommendedChange = (recommended: boolean | null) => {
    setActiveFilters({ ...activeFilters, recommended });
  };

  const handleTagToggle = (tag: string) => {
    const newTags = activeFilters.tags.includes(tag) ? activeFilters.tags.filter((t) => t !== tag) : [...activeFilters.tags, tag];
    setActiveFilters({ ...activeFilters, tags: newTags });
  };

  const handleGenreToggle = (genre: string) => {
    const newGenres = activeFilters.genre.includes(genre) ? activeFilters.genre.filter((g) => g !== genre) : [...activeFilters.genre, genre];
    setActiveFilters({ ...activeFilters, genre: newGenres });
  };

  const handlePlatformToggle = (platform: string) => {
    const newPlatforms = activeFilters.platform.includes(platform) ? activeFilters.platform.filter((p) => p !== platform) : [...activeFilters.platform, platform];
    setActiveFilters({ ...activeFilters, platform: newPlatforms });
  };

  const handleStatusToggle = (status: string) => {
    setActiveFilters({ ...activeFilters, status: activeFilters.status === status ? null : status });
  };

  const handleReset = () => {
    setActiveFilters({ name: '', rating: null, favorite: null, recommended: null, tags: [], collectionType: null, status: null, genre: [], platform: [], dateFrom: null, dateTo: null });
  };

  const hasActiveFilters = activeFilters.rating !== null || activeFilters.favorite !== null || activeFilters.recommended !== null || activeFilters.tags.length > 0 || activeFilters.genre.length > 0 || activeFilters.platform.length > 0 || activeFilters.status !== null;

  const genres = collectionType === 'movies' ? MOVIE_GENRES : collectionType === 'books' ? BOOK_GENRES : collectionType === 'games' ? GAME_GENRES : collectionType === 'shopping' ? SHOPPING_CATEGORIES : [];

  return (
    <>
      <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(225,12%,20%)] shrink-0">
        <h3 className="text-sm font-semibold text-white">{isRTL ? 'التصفية' : 'Filters'}</h3>
        <div className="flex items-center gap-1">
          {hasActiveFilters && (
            <button onClick={handleReset} className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-[hsl(225,15%,16%)] transition-colors">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
            </button>
          )}
          <button onClick={onClose} className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-[hsl(225,15%,16%)] transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Rating */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">{isRTL ? 'التقييم' : 'Rating'}</label>
          <div className="flex items-center gap-1 flex-wrap">
            {[6, 5, 4, 3, 2, 1].map((rating) => (
              <button key={rating} onClick={() => handleRatingChange(activeFilters.rating === rating ? null : rating)}
                className={cn('flex items-center gap-1 px-2 py-1.5 rounded-md text-xs transition-all', activeFilters.rating === rating ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
                <svg className={cn('w-3 h-3', activeFilters.rating === rating && 'fill-yellow-400')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                {rating}+
              </button>
            ))}
          </div>
        </div>

        {/* Favorite */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">{isRTL ? 'المفضلة' : 'Favorite'}</label>
          <div className="flex items-center gap-2">
            <button onClick={() => handleFavoriteChange(activeFilters.favorite === true ? null : true)}
              className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all', activeFilters.favorite === true ? 'bg-red-400/10 text-red-400 border border-red-400/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
              <svg className={cn('w-3.5 h-3.5', activeFilters.favorite === true && 'fill-red-400')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
              {isRTL ? 'مفضل' : 'Yes'}
            </button>
            <button onClick={() => handleFavoriteChange(activeFilters.favorite === false ? null : false)}
              className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all', activeFilters.favorite === false ? 'bg-[hsl(225,15%,16%)] text-foreground border border-[hsl(225,12%,25%)]' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
              {isRTL ? 'غير مفضل' : 'No'}
            </button>
          </div>
        </div>

        {/* Recommended */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">{isRTL ? 'الموصى به' : 'Recommended'}</label>
          <div className="flex items-center gap-2">
            <button onClick={() => handleRecommendedChange(activeFilters.recommended === true ? null : true)}
              className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all', activeFilters.recommended === true ? 'bg-green-400/10 text-green-400 border border-green-400/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 10v12" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.93a2 2 0 0 0 1.66-.9l.82-1.2A2 2 0 0 1 10.7 8H13" /></svg>
              {isRTL ? 'موصى به' : 'Yes'}
            </button>
            <button onClick={() => handleRecommendedChange(activeFilters.recommended === false ? null : false)}
              className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all', activeFilters.recommended === false ? 'bg-[hsl(225,15%,16%)] text-foreground border border-[hsl(225,12%,25%)]' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
              {isRTL ? 'غير موصى به' : 'No'}
            </button>
          </div>
        </div>

        {/* Status filters per collection type */}
        {collectionType === 'movies' && (
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">{isRTL ? 'حالة المشاهدة' : 'Watch Status'}</label>
            <div className="flex flex-wrap gap-1.5">
              {[
                { value: 'watched', ar: 'شاهدته', en: 'Watched' },
                { value: 'not-watched', ar: 'لم أشاهده', en: 'Not Watched' },
              ].map((s) => (
                <button key={s.value} onClick={() => handleStatusToggle(s.value)}
                  className={cn('px-2.5 py-1 rounded-full text-[11px] transition-all', activeFilters.status === s.value ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
                  {isRTL ? s.ar : s.en}
                </button>
              ))}
            </div>
          </div>
        )}

        {collectionType === 'games' && (
          <>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">{isRTL ? 'حالة اللعبة' : 'Game Status'}</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { value: 'played', ar: 'لعبتها', en: 'Played' },
                  { value: 'not-played', ar: 'لم ألعبها', en: 'Not Played' },
                ].map((s) => (
                  <button key={s.value} onClick={() => handleStatusToggle(s.value)}
                    className={cn('px-2.5 py-1 rounded-full text-[11px] transition-all', activeFilters.status === s.value ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
                    {isRTL ? s.ar : s.en}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">{isRTL ? 'المنصات' : 'Platforms'}</label>
              <div className="flex flex-wrap gap-1.5">
                {(['steam','epic-games','xbox','playstation','nintendo','pc','mobile','game-pass'] as GamePlatform[]).map((p) => (
                  <button key={p} onClick={() => handlePlatformToggle(p)}
                    className={cn('px-2.5 py-1 rounded-full text-[11px] transition-all', activeFilters.platform.includes(p) ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
                    {p.replace(/-/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {collectionType === 'books' && (
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">{isRTL ? 'حالة القراءة' : 'Reading Status'}</label>
            <div className="flex flex-wrap gap-1.5">
              {[
                { value: 'not-started', ar: 'أريد قراءته', en: 'Want to Read' },
                { value: 'reading', ar: 'أقرأه حالياً', en: 'Reading' },
                { value: 'completed', ar: 'مكتمل', en: 'Completed' },
              ].map((s) => (
                <button key={s.value} onClick={() => handleStatusToggle(s.value)}
                  className={cn('px-2.5 py-1 rounded-full text-[11px] transition-all', activeFilters.status === s.value ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
                  {isRTL ? s.ar : s.en}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Genres */}
        {genres.length > 0 && (
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">
              {collectionType === 'movies' ? (isRTL ? 'أنواع الأفلام' : 'Movie Genres') :
               collectionType === 'books' ? (isRTL ? 'أنواع الكتب' : 'Book Genres') :
               collectionType === 'games' ? (isRTL ? 'التصنيفات' : 'Genres') :
               (isRTL ? 'التصنيفات' : 'Categories')}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {genres.map((g) => (
                <button key={g} onClick={() => handleGenreToggle(g)}
                  className={cn('px-2.5 py-1 rounded-full text-[11px] transition-all', activeFilters.genre.includes(g) ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">{isRTL ? 'الوسوم' : 'Tags'}</label>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <button key={tag} onClick={() => handleTagToggle(tag)}
                  className={cn('px-2.5 py-1 rounded-full text-[11px] transition-all', activeFilters.tags.includes(tag) ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'bg-[hsl(225,15%,16%)] text-muted-foreground border border-transparent hover:border-[hsl(225,12%,25%)]')}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default function FilterPanel({ tags, onClose }: FilterPanelProps) {
  const language = useSettingsStore((state) => state.language);
  const isRTL = language === 'ar';

  return (
    <>
      {/* Desktop: inline sidebar */}
      <div className="hidden md:flex w-[260px] shrink-0 border-r border-[hsl(225,12%,20%)] bg-[hsl(225,18%,11%)] flex-col h-full">
        <FilterContent tags={tags} onClose={onClose} />
      </div>

      {/* Mobile: full-screen overlay */}
      <div className="md:hidden">
        <Sheet open={true} onOpenChange={(open) => { if (!open) onClose(); }}>
          <SheetContent
            side={isRTL ? 'right' : 'left'}
            className="w-full sm:w-[300px] p-0 bg-[hsl(225,18%,11%)] border-[hsl(225,12%,20%)]"
          >
            <SheetTitle className="sr-only">
              {isRTL ? 'التصفية' : 'Filters'}
            </SheetTitle>
            <FilterContent tags={tags} onClose={onClose} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
