import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  Folder,
  TrendingUp,
  Plus,
  Upload,
  Film,
  Gamepad2,
  BookOpen,
  Tv,
  Monitor,
  ShoppingCart,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { useItemStore } from '@/stores/itemStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useUIStore } from '@/stores/uiStore';
import { cn } from '@/lib/utils';
import type { Collection } from '@/types';

const collectionIconMap: Record<string, React.ElementType> = {
  film: Film,
  'gamepad-2': Gamepad2,
  'book-open': BookOpen,
  tv: Tv,
  monitor: Monitor,
  'shopping-cart': ShoppingCart,
  folder: Folder,
};

export default function Dashboard() {
  const navigate = useNavigate();
  const language = useSettingsStore((state) => state.language);
  const collections = useCollectionStore((state) => state.collections);
  const openAddCollectionModal = useUIStore((state) => state.openAddCollectionModal);
  const setBulkUploadDialogOpen = useUIStore((state) => state.setBulkUploadDialogOpen);
  const items = useItemStore((state) => state.items);
  const isRTL = language === 'ar';

  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalFavorites = items.filter((item) => item.favorite).length;
    const totalRecommended = items.filter((item) => item.recommended).length;
    const totalDownloadLater = items.filter((item) => item.downloadLater).length;
    const ratedItems = items.filter((item) => item.rating > 0);
    const averageRating = ratedItems.length > 0
      ? ratedItems.reduce((sum, item) => sum + item.rating, 0) / ratedItems.length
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
  }, [items]);

  const statData = [
    { label: isRTL ? 'متوسط التقييم' : 'Avg Rating', value: stats.averageRating, icon: Star },
    { label: isRTL ? 'المفضلة' : 'Favorites', value: stats.totalFavorites, icon: Heart },
    { label: isRTL ? 'المجموعات' : 'Collections', value: collections.length, icon: Folder },
    { label: isRTL ? 'إجمالي العناصر' : 'Total Items', value: stats.totalItems, icon: TrendingUp },
  ];

  const statColors = [
    { color: 'text-yellow-400', bgColor: 'bg-yellow-400/10' },
    { color: 'text-red-400', bgColor: 'bg-red-400/10' },
    { color: 'text-blue-400', bgColor: 'bg-blue-400/10' },
    { color: 'text-green-400', bgColor: 'bg-green-400/10' },
  ];

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mb-4 sm:mb-8">
        <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
          <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-violet-400" />
          <h1 className="text-lg sm:text-2xl font-bold text-white">{isRTL ? 'مرحباً بعودتك' : 'Welcome Back'}</h1>
        </div>
        <p className="text-muted-foreground text-xs sm:text-sm">{isRTL ? 'إدارة مجموعاتك الشخصية' : 'Manage your personal collections'}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-8">
        {statData.map((stat, index) => {
          const Icon = stat.icon;
          const colors = statColors[index];
          return (
            <div key={stat.label} className="relative p-3 sm:p-4 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] card-shadow hover:card-shadow-hover transition-all duration-300">
              <div className="flex items-start justify-between mb-2 sm:mb-3">
                <div className={cn('p-1.5 sm:p-2 rounded-lg', colors.bgColor)}>
                  <Icon className={cn('w-4 h-4 sm:w-5 sm:h-5', colors.color)} />
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-white mb-0.5 sm:mb-1">
                {stat.label.includes('Rating') ? stat.value.toFixed(1) : stat.value}
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
        <button onClick={openAddCollectionModal} className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 text-white hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" />
          <span>{isRTL ? 'مجموعة جديدة' : 'New Collection'}</span>
        </button>
        <button onClick={() => setBulkUploadDialogOpen(true)} className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm rounded-lg bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] text-foreground hover:bg-[hsl(225,18%,14%)] transition-colors">
          <Upload className="w-4 h-4" />
          <span>{isRTL ? 'رفع جماعي' : 'Bulk Upload'}</span>
        </button>
      </div>

      <div className="mb-4 sm:mb-6">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-base sm:text-lg font-semibold text-white">{isRTL ? 'مجموعاتك' : 'Your Collections'}</h2>
          <span className="text-[10px] sm:text-xs text-muted-foreground">{collections.length} {isRTL ? 'مجموعات' : 'collections'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} onClick={() => navigate(`/collection/${collection.id}`)} />
          ))}
          <button onClick={openAddCollectionModal} className="group flex flex-col items-center justify-center gap-2 sm:gap-3 p-4 sm:p-6 rounded-xl border-2 border-dashed border-[hsl(225,12%,25%)] text-muted-foreground hover:border-violet-500/50 hover:text-violet-400 transition-all duration-300 min-h-[120px] sm:min-h-[160px]">
            <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[hsl(225,15%,16%)] group-hover:bg-violet-500/10 transition-colors">
              <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="text-xs sm:text-sm font-medium">{isRTL ? 'إضافة مجموعة' : 'Add Collection'}</span>
          </button>
        </div>
      </div>

      {stats.recentItems.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 className="text-base sm:text-lg font-semibold text-white">{isRTL ? 'آخر الإضافات' : 'Recent Activity'}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-4">
            {stats.recentItems.slice(0, 6).map((item) => {
              const collection = collections.find((c) => c.id === item.collectionId);
              return (
                <button key={item.id} onClick={() => navigate(`/collection/${item.collectionId}`)} className="group relative rounded-xl overflow-hidden bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] card-shadow hover:card-shadow-hover transition-all duration-300">
                  <div className="aspect-[2/3] w-full overflow-hidden">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[hsl(225,15%,16%)]">
                        <Folder className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-2 gradient-overlay">
                    <div className="text-xs font-medium text-white truncate">{item.name}</div>
                    <div className="text-[10px] text-white/70">{collection ? (isRTL ? collection.nameAr : collection.name) : ''}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function CollectionCard({ collection, onClick }: { collection: Collection; onClick: () => void }) {
  const language = useSettingsStore((state) => state.language);
  const IconComp = collectionIconMap[collection.icon] || Folder;
  const isRTL = language === 'ar';

  return (
    <button onClick={onClick} className="group relative p-3 sm:p-5 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] card-shadow hover:card-shadow-hover transition-all duration-300 text-right">
      <div className="flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-xl mb-2 sm:mb-4 ml-auto" style={{ backgroundColor: `${collection.color}20` }}>
        <IconComp className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: collection.color }} />
      </div>
      <h3 className="text-xs sm:text-sm font-semibold text-white mb-0.5 sm:mb-1 text-right">{isRTL ? collection.nameAr : collection.name}</h3>
      <p className="text-[10px] sm:text-[11px] text-muted-foreground mb-2 sm:mb-3 text-right">
        {isRTL ? (collection.name === 'Movies' ? 'أفلام' : collection.name === 'Games' ? 'ألعاب' : collection.name === 'Books' ? 'كتب' : collection.name === 'Anime' ? 'أنمي' : collection.name === 'TV Shows' ? 'مسلسلات' : collection.name === 'Shopping' ? 'مشتريات' : collection.nameAr) : collection.name}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-[10px] sm:text-[11px] text-muted-foreground">{collection.itemCount} {isRTL ? 'عناصر' : 'items'}</span>
        {isRTL ? (
          <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground group-hover:text-violet-400 transition-colors" />
        ) : (
          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-violet-400 transition-colors" />
        )}
      </div>
    </button>
  );
}
