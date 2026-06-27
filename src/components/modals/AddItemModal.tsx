import { useState, useRef } from 'react';
import type { GamePlatform, GamePlayMode, ReadingStatus } from '@/types';
import { useParams } from 'react-router-dom';
import {
  X,
  Upload,
  Star,
  Heart,
  ThumbsUp,
  Download,
  Plus,
  Trash2,
  Eye,
  BookOpen,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useItemStore } from '@/stores/itemStore';
import { useUIStore } from '@/stores/uiStore';
import { useHistoryStore, logAction } from '@/stores/historyStore';
import { cn } from '@/lib/utils';
import type { ItemFormData } from '@/types';

const MOVIE_GENRES = [
  { ar: 'أكشن', en: 'Action' },
  { ar: 'مغامرات', en: 'Adventure' },
  { ar: 'انيميشن', en: 'Animation' },
  { ar: 'كوميدي', en: 'Comedy' },
  { ar: 'دراما', en: 'Drama' },
  { ar: 'عائلي', en: 'Family' },
  { ar: 'فانتازيا', en: 'Fantasy' },
  { ar: 'تاريخي', en: 'History' },
  { ar: 'رعب', en: 'Horror' },
  { ar: 'غموض', en: 'Mystery' },
  { ar: 'رومانسي', en: 'Romance' },
  { ar: 'أبطال خارقون', en: 'Superhero' },
];

const BOOK_GENRES = [
  { ar: 'رواية', en: 'Novel' },
  { ar: 'فانتازيا', en: 'Fantasy' },
  { ar: 'خيال علمي', en: 'Sci-Fi' },
  { ar: 'رعب', en: 'Horror' },
  { ar: 'غموض', en: 'Mystery' },
  { ar: 'إثارة', en: 'Thriller' },
  { ar: 'مغامرات', en: 'Adventure' },
  { ar: 'رومانسي', en: 'Romance' },
  { ar: 'تاريخي', en: 'History' },
  { ar: 'سيرة ذاتية', en: 'Biography' },
  { ar: 'فلسفة', en: 'Philosophy' },
  { ar: 'علم نفس', en: 'Psychology' },
  { ar: 'تطوير الذات', en: 'Self Development' },
  { ar: 'الإنتاجية', en: 'Productivity' },
  { ar: 'إدارة أعمال', en: 'Business' },
  { ar: 'استثمار', en: 'Investment' },
  { ar: 'تسويق', en: 'Marketing' },
  { ar: 'ديني', en: 'Religious' },
  { ar: 'إسلامي', en: 'Islamic' },
  { ar: 'تعليمي', en: 'Educational' },
  { ar: 'برمجة', en: 'Programming' },
  { ar: 'تقنية', en: 'Technology' },
  { ar: 'علوم', en: 'Science' },
  { ar: 'رياضيات', en: 'Mathematics' },
  { ar: 'فيزياء', en: 'Physics' },
  { ar: 'كيمياء', en: 'Chemistry' },
  { ar: 'تاريخ', en: 'History' },
  { ar: 'سياسة', en: 'Politics' },
  { ar: 'علم اجتماع', en: 'Sociology' },
  { ar: 'فن', en: 'Art' },
  { ar: 'تصميم', en: 'Design' },
  { ar: 'صحة', en: 'Health' },
  { ar: 'طب', en: 'Medicine' },
  { ar: 'أخرى', en: 'Other' },
];

const SHOPPING_CATEGORIES = [
  { ar: 'إلكترونيات', en: 'Electronics' },
  { ar: 'قطع كمبيوتر', en: 'PC Parts' },
  { ar: 'ألعاب', en: 'Games' },
  { ar: 'هواتف', en: 'Phones' },
  { ar: 'منزل', en: 'Home' },
  { ar: 'مطبخ', en: 'Kitchen' },
  { ar: 'مكتب', en: 'Office' },
  { ar: 'كتب', en: 'Books' },
  { ar: 'ملابس', en: 'Clothing' },
  { ar: 'أحذية', en: 'Shoes' },
  { ar: 'إكسسوارات', en: 'Accessories' },
  { ar: 'صحة', en: 'Health' },
  { ar: 'رياضة', en: 'Sports' },
  { ar: 'سيارات', en: 'Cars' },
  { ar: 'أخرى', en: 'Other' },
];

export default function AddItemModal() {
  const { collectionId: urlCollectionId } = useParams<{ collectionId: string }>();
  const language = useSettingsStore((state) => state.language);
  const isOpen = useUIStore((state) => state.isAddItemModalOpen);
  const closeAddItemModal = useUIStore((state) => state.closeAddItemModal);
  const collections = useCollectionStore((state) => state.collections);
  const addItem = useItemStore((state) => state.addItem);
  const updateItemCount = useCollectionStore((state) => state.updateItemCount);
  const addRecord = useHistoryStore((state) => state.addRecord);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isRTL = language === 'ar';

  const [selectedCollectionId, setSelectedCollectionId] = useState(urlCollectionId || collections[0]?.id || '');
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [rating, setRating] = useState(0);
  const [favorite, setFavorite] = useState(false);
  const [recommended, setRecommended] = useState(false);
  const [played, setPlayed] = useState(false);
  const [downloadLater, setDownloadLater] = useState(false);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [genres, setGenres] = useState<string[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<GamePlatform[]>([]);
  const [selectedPlayModes, setSelectedPlayModes] = useState<GamePlayMode[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [watched, setWatched] = useState(false);
  const [readingStatus, setReadingStatus] = useState<ReadingStatus>('not-started');
  const [author, setAuthor] = useState('');
  const [storeName, setStoreName] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');

  const selectedCollection = collections.find((c) => c.id === selectedCollectionId);

  const toggleGenre = (genre: string) => {
    setGenres((prev) => (prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setImage(event.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const togglePlatform = (platform: GamePlatform) => {
    setSelectedPlatforms((prev) => (prev.includes(platform) ? prev.filter((item) => item !== platform) : [...prev, platform]));
  };

  const togglePlayMode = (mode: GamePlayMode) => {
    setSelectedPlayModes((prev) => (prev.includes(mode) ? prev.filter((item) => item !== mode) : [...prev, mode]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = isRTL ? 'الاسم مطلوب' : 'Name is required';
    if (!selectedCollectionId) newErrors.collection = isRTL ? 'المجموعة مطلوبة' : 'Collection is required';
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    const formData: ItemFormData = {
      name: name.trim(),
      image: image || undefined,
      rating,
      favorite,
      recommended,
      downloadLater,
      notes,
      tags,
    };

    if (selectedCollection?.type === 'movies') {
      formData.watched = watched;
      formData.genre = genres;
      formData.year = new Date().getFullYear();
    } else if (selectedCollection?.type === 'games') {
      formData.played = played;
      formData.genre = genres;
      formData.platforms = selectedPlatforms;
      formData.playModes = selectedPlayModes;
    } else if (selectedCollection?.type === 'books') {
      formData.read = readingStatus === 'completed';
      formData.readingStatus = readingStatus;
      formData.author = author;
      formData.genre = genres;
    } else if (selectedCollection?.type === 'anime') {
      formData.episodes = 0;
      formData.watchedEpisodes = 0;
      formData.status = 'not-started';
    } else if (selectedCollection?.type === 'tv-shows') {
      formData.seasons = 0;
      formData.episodes = 0;
      formData.watchedEpisodes = 0;
      formData.status = 'not-started';
    } else if (selectedCollection?.type === 'shopping') {
      formData.price = 0;
      formData.quantity = 1;
      formData.purchased = false;
    }

    const newItem = addItem(selectedCollectionId, formData);
    logAction(addRecord, 'add', newItem.id, selectedCollectionId, newItem.name);
    updateItemCount(selectedCollectionId, useItemStore.getState().items);

    setName(''); setImage(''); setRating(0); setFavorite(false); setRecommended(false);
    setPlayed(false); setDownloadLater(false); setNotes(''); setTags([]); setGenres([]);
    setSelectedPlatforms([]); setSelectedPlayModes([]); setErrors({});
    setWatched(false); setReadingStatus('not-started'); setAuthor(''); setStoreName(''); setPurchaseDate('');
    closeAddItemModal();
  };

  if (!isOpen) return null;

  const movieGenres = selectedCollection?.type === 'movies' ? MOVIE_GENRES : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={closeAddItemModal}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-lg max-h-[95vh] sm:max-h-[90vh] mx-2 sm:mx-4 bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] rounded-xl shadow-2xl overflow-hidden animate-scale-in flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 border-b border-[hsl(225,12%,20%)] shrink-0">
          <h2 className="text-base sm:text-lg font-semibold text-white">{isRTL ? 'إضافة عنصر جديد' : 'Add New Item'}</h2>
          <button onClick={closeAddItemModal} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-[hsl(225,15%,16%)] transition-colors"><X className="w-4 h-4 sm:w-5 sm:h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 sm:space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'المجموعة' : 'Collection'}</label>
            <select value={selectedCollectionId} onChange={(e) => setSelectedCollectionId(e.target.value)}
              className={cn('w-full px-3 py-2.5 text-sm rounded-lg bg-[hsl(225,15%,16%)] border text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500', errors.collection ? 'border-red-500' : 'border-[hsl(225,12%,20%)]')}>
              {collections.map((c) => (<option key={c.id} value={c.id}>{isRTL ? c.nameAr : c.name}</option>))}
            </select>
            {errors.collection && <p className="text-xs text-red-400 mt-1">{errors.collection}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'الصورة' : 'Image'}</label>
            {image ? (
              <div className="relative rounded-lg overflow-hidden aspect-video bg-[hsl(225,15%,16%)]">
                <img src={image} alt="Preview" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setImage('')} className="absolute top-2 right-2 p-1.5 rounded-md bg-red-500/80 text-white hover:bg-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            ) : (
              <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full flex flex-col items-center justify-center gap-2 py-8 rounded-lg border-2 border-dashed border-[hsl(225,12%,25%)] text-muted-foreground hover:border-violet-500/50 hover:text-violet-400 transition-colors">
                <Upload className="w-6 h-6" />
                <span className="text-sm">{isRTL ? 'انقر لرفع صورة' : 'Click to upload image'}</span>
                <span className="text-[10px]">{isRTL ? 'JPG, PNG, WebP - 5MB كحد أقصى' : 'JPG, PNG, WebP - Max 5MB'}</span>
              </button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'الاسم' : 'Name'} *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={isRTL ? 'اسم العنصر...' : 'Item name...'}
              className={cn('w-full px-3 py-2.5 text-sm rounded-lg bg-[hsl(225,15%,16%)] border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500', errors.name ? 'border-red-500' : 'border-[hsl(225,12%,20%)]')} dir={isRTL ? 'rtl' : 'ltr'} />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'التقييم' : 'Rating'}</label>
            <div className="flex items-center gap-1 flex-nowrap">
              {[1, 2, 3, 4, 5, 6].map((star) => (
                <button key={star} type="button" onClick={() => setRating(rating === star ? 0 : star)} className="p-1 transition-colors">
                  <Star className={cn('w-6 h-6 transition-colors', star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30 hover:text-muted-foreground')} />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <ToggleButton active={favorite} onClick={() => setFavorite(!favorite)} icon={Heart} label={isRTL ? 'مفضل' : 'Favorite'} activeColor="text-red-400 bg-red-400/10 border-red-400/30" />
            <div className="flex items-center gap-1.5 rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] p-1">
              <ThumbsUp className={cn('w-3.5 h-3.5', recommended ? 'text-green-400' : 'text-muted-foreground')} />
              <button type="button" onClick={() => setRecommended(true)} className={cn('rounded-md px-2.5 py-1 text-xs transition-all', recommended === true ? 'bg-green-400/10 text-green-400' : 'text-muted-foreground hover:text-foreground')}>{isRTL ? 'نعم' : 'Yes'}</button>
              <button type="button" onClick={() => setRecommended(false)} className={cn('rounded-md px-2.5 py-1 text-xs transition-all', recommended === false ? 'bg-[hsl(225,12%,25%)] text-foreground' : 'text-muted-foreground hover:text-foreground')}>{isRTL ? 'لا' : 'No'}</button>
            </div>
            <ToggleButton active={downloadLater} onClick={() => setDownloadLater(!downloadLater)} icon={Download} label={isRTL ? 'للتنزيل' : 'Download'} activeColor="text-blue-400 bg-blue-400/10 border-blue-400/30" />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'الوسوم' : 'Tags'}</label>
            <div className="flex items-center gap-2">
              <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())} placeholder={isRTL ? 'أضف وسم...' : 'Add a tag...'}
                className="flex-1 px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" />
              <button type="button" onClick={handleAddTag} className="p-2 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-muted-foreground hover:text-foreground transition-colors"><Plus className="w-4 h-4" /></button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tag) => (<span key={tag} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-violet-500/10 text-violet-300 text-xs border border-violet-500/20">{tag}<button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-red-400 transition-colors"><X className="w-3 h-3" /></button></span>))}
              </div>
            )}
          </div>

          {selectedCollection?.type === 'movies' && (
            <>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'حالة المشاهدة' : 'Watch Status'}</label>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setWatched(true)} className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all', watched ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                    <Eye className="w-3 h-3" /> {isRTL ? 'شاهدته' : 'Watched'}
                  </button>
                  <button type="button" onClick={() => setWatched(false)} className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all', !watched ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                    <Eye className="w-3 h-3" /> {isRTL ? 'لم أشاهده بعد' : 'Not Watched'}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'أنواع الأفلام' : 'Movie Genres'}</label>
                <div className="flex flex-wrap gap-1.5">
                  {movieGenres.map((g) => (
                    <button key={g.en} type="button" onClick={() => toggleGenre(isRTL ? g.ar : g.en)} className={cn('rounded-full border px-2.5 py-1 text-[11px] transition-all', genres.includes(isRTL ? g.ar : g.en) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                      {isRTL ? g.ar : g.en}
                    </button>
                  ))}
                </div>
                {genres.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {genres.map((g) => (
                      <span key={g} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 text-[11px] border border-violet-500/20">
                        {g}
                        <button type="button" onClick={() => toggleGenre(g)} className="hover:text-red-400"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {selectedCollection?.type === 'games' && (
            <>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'حالة اللعبة' : 'Game Status'}</label>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setPlayed(true)} className={cn('rounded-full border px-3 py-1.5 text-xs transition-all', played ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                    {isRTL ? 'لعبتها' : 'Played'}
                  </button>
                  <button type="button" onClick={() => setPlayed(false)} className={cn('rounded-full border px-3 py-1.5 text-xs transition-all', !played ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                    {isRTL ? 'لم ألعبها بعد' : 'Not Played'}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'التصنيفات' : 'Genres'}</label>
                <div className="flex flex-wrap gap-1.5">
                  {MOVIE_GENRES.slice(0, 8).map((g) => (
                    <button key={g.en} type="button" onClick={() => toggleGenre(isRTL ? g.ar : g.en)} className={cn('rounded-full border px-2.5 py-1 text-[11px] transition-all', genres.includes(isRTL ? g.ar : g.en) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                      {isRTL ? g.ar : g.en}
                    </button>
                  ))}
                </div>
                {genres.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {genres.map((g) => (
                      <span key={g} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 text-[11px] border border-violet-500/20">
                        {g}
                        <button type="button" onClick={() => toggleGenre(g)} className="hover:text-red-400"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'المنصات' : 'Platforms'}</label>
                <div className="flex flex-wrap gap-2">
                  {(['steam','epic-games','xbox','playstation','nintendo','pc','mobile','game-pass'] as GamePlatform[]).map((platform) => (
                    <button key={platform} type="button" onClick={() => togglePlatform(platform)} className={cn('rounded-full border px-3 py-1.5 text-xs transition-all', selectedPlatforms.includes(platform) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                      {platform.replace(/-/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'أنماط اللعب' : 'Play Modes'}</label>
                <div className="flex flex-wrap gap-2">
                  {(['single-player','two-players','multiplayer'] as GamePlayMode[]).map((mode) => (
                    <button key={mode} type="button" onClick={() => togglePlayMode(mode)} className={cn('rounded-full border px-3 py-1.5 text-xs transition-all', selectedPlayModes.includes(mode) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                      {isRTL ? (mode === 'single-player' ? 'فردي' : mode === 'two-players' ? 'ثنائي' : 'جماعي') : (mode === 'single-player' ? 'Single Player' : mode === 'two-players' ? '2 Players' : 'Multiplayer')}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {selectedCollection?.type === 'books' && (
            <>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'اسم الكاتب' : 'Author'}</label>
                <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder={isRTL ? 'اسم الكاتب...' : 'Author name...'}
                  className="w-full px-3 py-2.5 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" dir={isRTL ? 'rtl' : 'ltr'} />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'حالة القراءة' : 'Reading Status'}</label>
                <div className="flex flex-wrap gap-2">
                  {([
                    { value: 'not-started' as ReadingStatus, ar: 'أريد قراءته', en: 'Want to Read' },
                    { value: 'reading' as ReadingStatus, ar: 'أقرأه حالياً', en: 'Currently Reading' },
                    { value: 'completed' as ReadingStatus, ar: 'انتهيت من قراءته', en: 'Completed' },
                  ]).map((opt) => (
                    <button key={opt.value} type="button" onClick={() => setReadingStatus(opt.value)} className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all', readingStatus === opt.value ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                      <BookOpen className="w-3 h-3" /> {isRTL ? opt.ar : opt.en}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'أنواع الكتب' : 'Book Genres'}</label>
                <div className="flex flex-wrap gap-1.5">
                  {BOOK_GENRES.map((g) => (
                    <button key={g.en} type="button" onClick={() => toggleGenre(isRTL ? g.ar : g.en)} className={cn('rounded-full border px-2.5 py-1 text-[11px] transition-all', genres.includes(isRTL ? g.ar : g.en) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                      {isRTL ? g.ar : g.en}
                    </button>
                  ))}
                </div>
                {genres.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {genres.map((g) => (
                      <span key={g} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 text-[11px] border border-violet-500/20">
                        {g}
                        <button type="button" onClick={() => toggleGenre(g)} className="hover:text-red-400"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {selectedCollection?.type === 'shopping' && (
            <>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'السعر' : 'Price'}</label>
                <input type="number" min="0" placeholder={isRTL ? 'السعر...' : 'Price...'}
                  onChange={() => {}} className="w-full px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" dir="ltr" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'الكمية' : 'Quantity'}</label>
                <input type="number" min="1" defaultValue={1} placeholder={isRTL ? 'الكمية...' : 'Quantity...'}
                  onChange={() => {}} className="w-full px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" dir="ltr" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'المتجر' : 'Store'}</label>
                <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder={isRTL ? 'اسم المتجر...' : 'Store name...'}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" dir={isRTL ? 'rtl' : 'ltr'} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'تاريخ الشراء' : 'Purchase Date'}</label>
                <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" dir="ltr" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'تصنيفات المشتريات' : 'Shopping Categories'}</label>
                <div className="flex flex-wrap gap-1.5">
                  {SHOPPING_CATEGORIES.map((g) => (
                    <button key={g.en} type="button" onClick={() => toggleGenre(isRTL ? g.ar : g.en)} className={cn('rounded-full border px-2.5 py-1 text-[11px] transition-all', genres.includes(isRTL ? g.ar : g.en) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                      {isRTL ? g.ar : g.en}
                    </button>
                  ))}
                </div>
                {genres.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {genres.map((g) => (
                      <span key={g} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-300 text-[11px] border border-violet-500/20">
                        {g}
                        <button type="button" onClick={() => toggleGenre(g)} className="hover:text-red-400"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{isRTL ? 'ملاحظات' : 'Notes'}</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={isRTL ? 'أضف ملاحظات...' : 'Add notes...'} rows={3}
              className="w-full px-3 py-2.5 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none" dir={isRTL ? 'rtl' : 'ltr'} />
          </div>
        </form>

        <div className="flex items-center justify-end gap-2 px-4 sm:px-5 py-3 sm:py-4 border-t border-[hsl(225,12%,20%)] shrink-0 bg-[hsl(225,18%,11%)]">
          <button type="button" onClick={closeAddItemModal} className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-[hsl(225,15%,16%)] transition-colors">{isRTL ? 'إلغاء' : 'Cancel'}</button>
          <button onClick={handleSubmit} className="px-4 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 text-white hover:opacity-90 transition-opacity">{isRTL ? 'إضافة' : 'Add Item'}</button>
        </div>
      </div>
    </div>
  );
}

function ToggleButton({ active, onClick, icon: Icon, label, activeColor }: { active: boolean; onClick: () => void; icon: React.ElementType; label: string; activeColor: string }) {
  return (
    <button type="button" onClick={onClick} className={cn('flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs border transition-all', active ? activeColor : 'bg-[hsl(225,15%,16%)] text-muted-foreground border-[hsl(225,12%,20%)] hover:border-[hsl(225,12%,30%)]')}>
      <Icon className={cn('w-3.5 h-3.5', active && 'fill-current')} />{label}
    </button>
  );
}
