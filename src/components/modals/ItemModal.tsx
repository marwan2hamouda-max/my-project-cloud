import { useState, useRef, useEffect } from 'react';
import {
  X,
  Star,
  Heart,
  ThumbsUp,
  Download,
  Edit3,
  Trash2,
  Upload,
  Save,
  RotateCcw,
  Folder,
  Eye,
  Gamepad2,
  BookOpen,
  Plus,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useItemStore } from '@/stores/itemStore';
import { useUIStore } from '@/stores/uiStore';
import { useRecycleBinStore } from '@/stores/recycleBinStore';
import { useHistoryStore, logAction } from '@/stores/historyStore';
import { getAspectRatioClass } from '@/lib/theme';
import { cn } from '@/lib/utils';
import type { GamePlatform, GamePlayMode, ReadingStatus } from '@/types';

export default function ItemModal() {
  const language = useSettingsStore((state) => state.language);
  const isOpen = useUIStore((state) => state.isItemModalOpen);
  const viewingItemId = useUIStore((state) => state.viewingItemId);
  const closeItemModal = useUIStore((state) => state.closeItemModal);
  const collections = useCollectionStore((state) => state.collections);
  const items = useItemStore((state) => state.items);
  const updateItem = useItemStore((state) => state.updateItem);
  const addToBin = useRecycleBinStore((state) => state.addToBin);
  const addRecord = useHistoryStore((state) => state.addRecord);
  const updateItemCount = useCollectionStore((state) => state.updateItemCount);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isRTL = language === 'ar';
  const [isEditing, setIsEditing] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const item = items.find((i) => i.id === viewingItemId);
  const collection = item ? collections.find((c) => c.id === item.collectionId) : null;

  const [editName, setEditName] = useState('');
  const [editImage, setEditImage] = useState('');
  const [editRating, setEditRating] = useState(0);
  const [editFavorite, setEditFavorite] = useState(false);
  const [editRecommended, setEditRecommended] = useState(false);
  const [editDownloadLater, setEditDownloadLater] = useState(false);
  const [editNotes, setEditNotes] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editTagInput, setEditTagInput] = useState('');
  const [editGenres, setEditGenres] = useState<string[]>([]);
  const [editGenreInput, setEditGenreInput] = useState('');
  const [editPlatforms, setEditPlatforms] = useState<GamePlatform[]>([]);
  const [editPlayModes, setEditPlayModes] = useState<GamePlayMode[]>([]);
  const [editPlayed, setEditPlayed] = useState(false);
  const [editWatched, setEditWatched] = useState(false);
  const [editReadingStatus, setEditReadingStatus] = useState<ReadingStatus>('not-started');
  const [editAuthor, setEditAuthor] = useState('');

  useEffect(() => {
    if (item) {
      setEditName(item.name);
      setEditImage(item.image || '');
      setEditRating(item.rating);
      setEditFavorite(item.favorite);
      setEditRecommended(item.recommended);
      setEditDownloadLater(item.downloadLater);
      setEditNotes(item.notes);
      setEditTags([...item.tags]);
      setEditGenres(('genre' in item && item.genre) ? [...item.genre] : []);
      setEditPlatforms(('platforms' in item && item.platforms) ? [...item.platforms] : []);
      setEditPlayModes(('playModes' in item && item.playModes) ? [...item.playModes] : []);
      setEditPlayed(('played' in item && item.played) ? item.played : false);
      setEditWatched(('watched' in item && item.watched) ? item.watched : false);
      setEditReadingStatus(('readingStatus' in item && item.readingStatus) ? item.readingStatus : 'not-started');
      setEditAuthor(('author' in item && item.author) ? item.author : '');
      setIsEditing(false);
    }
  }, [item]);

  if (!isOpen || !item || !collection) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setEditImage(event.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleAddTag = () => {
    if (editTagInput.trim() && !editTags.includes(editTagInput.trim())) {
      setEditTags([...editTags, editTagInput.trim()]);
      setEditTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setEditTags(editTags.filter((tag) => tag !== tagToRemove));
  };

  const handleAddGenre = () => {
    const trimmed = editGenreInput.trim();
    if (!trimmed || editGenres.includes(trimmed)) return;
    setEditGenres([...editGenres, trimmed]);
    setEditGenreInput('');
  };

  const handleRemoveGenre = (genreToRemove: string) => {
    setEditGenres(editGenres.filter((genre) => genre !== genreToRemove));
  };

  const togglePlatform = (platform: GamePlatform) => {
    setEditPlatforms((prev) => (prev.includes(platform) ? prev.filter((item) => item !== platform) : [...prev, platform]));
  };

  const togglePlayMode = (mode: GamePlayMode) => {
    setEditPlayModes((prev) => (prev.includes(mode) ? prev.filter((item) => item !== mode) : [...prev, mode]));
  };

  const handleSave = () => {
    const changes: Record<string, { old: any; new: any }> = {};
    if (editName !== item.name) changes.name = { old: item.name, new: editName };
    if (editImage !== (item.image || '')) changes.image = { old: item.image, new: editImage };
    if (editRating !== item.rating) changes.rating = { old: item.rating, new: editRating };

    updateItem(item.id, {
      name: editName, image: editImage || undefined, rating: editRating,
      favorite: editFavorite, recommended: editRecommended, downloadLater: editDownloadLater,
      notes: editNotes, tags: editTags,
      ...(collection.type === 'games' ? { played: editPlayed, genre: editGenres, platforms: editPlatforms, playModes: editPlayModes } : {}),
      ...((collection.type === 'movies') ? { watched: editWatched, genre: editGenres, year: ('year' in item && item.year) ? item.year : undefined } : {}),
      ...((collection.type === 'books') ? { read: editReadingStatus === 'completed', readingStatus: editReadingStatus, author: editAuthor, genre: editGenres } : {}),
    });

    Object.entries(changes).forEach(([field, values]) => {
      logAction(addRecord, `change-${field}` as any, item.id, item.collectionId, item.name, values.old, values.new, field);
    });
    closeItemModal();
  };

  const handleDelete = () => {
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    const itemId = item.id;
    const collId = item.collectionId;
    addToBin(item, collId);
    logAction(addRecord, 'delete', itemId, collId, item.name);
    useItemStore.getState().deleteItem(itemId);
    updateItemCount(collId, useItemStore.getState().items);
    closeItemModal();
    setDeleteConfirmOpen(false);
  };

  const handleCancelEdit = () => {
    setEditName(item.name); setEditImage(item.image || ''); setEditRating(item.rating);
    setEditFavorite(item.favorite); setEditRecommended(item.recommended);
    setEditDownloadLater(item.downloadLater); setEditNotes(item.notes); setEditTags([...item.tags]);
    setEditGenres(('genre' in item && item.genre) ? [...item.genre] : []);
    setEditPlatforms(('platforms' in item && item.platforms) ? [...item.platforms] : []);
    setEditPlayModes(('playModes' in item && item.playModes) ? [...item.playModes] : []);
    setEditPlayed(('played' in item && item.played) ? item.played : false);
    setEditWatched(('watched' in item && item.watched) ? item.watched : false);
    setEditReadingStatus(('readingStatus' in item && item.readingStatus) ? item.readingStatus : 'not-started');
    setEditAuthor(('author' in item && item.author) ? item.author : '');
    setIsEditing(false);
  };

  const statusIcons = [];
  if (item.favorite) statusIcons.push({ icon: Heart, color: 'text-red-400', fill: true, label: isRTL ? 'مفضل' : 'Favorite' });
  if (item.recommended) statusIcons.push({ icon: ThumbsUp, color: 'text-green-400', fill: false, label: isRTL ? 'موصى به' : 'Recommended' });
  if (item.downloadLater) statusIcons.push({ icon: Download, color: 'text-blue-400', fill: false, label: isRTL ? 'للتنزيل لاحقًا' : 'Download Later' });
  if ('watched' in item && item.watched) statusIcons.push({ icon: Eye, color: 'text-violet-400', fill: false, label: isRTL ? 'شاهدته' : 'Watched' });
  if ('played' in item && item.played) statusIcons.push({ icon: Gamepad2, color: 'text-violet-400', fill: false, label: isRTL ? 'لعبتها' : 'Played' });
  if ('read' in item && item.read) statusIcons.push({ icon: BookOpen, color: 'text-violet-400', fill: false, label: isRTL ? 'قرأته' : 'Read' });

  const detailItems = [] as Array<{ label: string; value: string }>;
  if (collection.type === 'movies') {
    if ('year' in item && item.year) detailItems.push({ label: isRTL ? 'السنة' : 'Year', value: String(item.year) });
    if ('watched' in item) detailItems.push({ label: isRTL ? 'الحالة' : 'Status', value: item.watched ? (isRTL ? 'شاهدته' : 'Watched') : (isRTL ? 'لم أشاهده بعد' : 'Not Watched') });
    if ('genre' in item && item.genre && item.genre.length > 0) detailItems.push({ label: isRTL ? 'أنواع الأفلام' : 'Genres', value: item.genre.join(' • ') });
  }
  if (collection.type === 'games') {
    if ('played' in item) detailItems.push({ label: isRTL ? 'الحالة' : 'Status', value: item.played ? (isRTL ? 'لعبتها' : 'Played') : (isRTL ? 'لم ألعبها بعد' : 'Not Played') });
    if ('genre' in item && item.genre && item.genre.length > 0) detailItems.push({ label: isRTL ? 'التصنيفات' : 'Genres', value: item.genre.join(' • ') });
    if ('platforms' in item && item.platforms && item.platforms.length > 0) detailItems.push({ label: isRTL ? 'المنصات' : 'Platforms', value: item.platforms.join(' • ') });
    if ('playModes' in item && item.playModes && item.playModes.length > 0) detailItems.push({ label: isRTL ? 'أنماط اللعب' : 'Play Modes', value: item.playModes.map((mode) => mode === 'single-player' ? (isRTL ? 'فردي' : 'Single Player') : mode === 'two-players' ? (isRTL ? 'ثنائي' : '2 Players') : (isRTL ? 'جماعي' : 'Multiplayer')).join(' • ') });
  }
  if (collection.type === 'books') {
    if ('author' in item && item.author) detailItems.push({ label: isRTL ? 'المؤلف' : 'Author', value: item.author });
    if ('readingStatus' in item) detailItems.push({ label: isRTL ? 'الحالة' : 'Status', value: item.readingStatus === 'completed' ? (isRTL ? 'انتهيت من قراءته' : 'Completed') : item.readingStatus === 'reading' ? (isRTL ? 'أقرأه حالياً' : 'Currently Reading') : (isRTL ? 'أريد قراءته' : 'Want to Read') });
    if ('genre' in item && item.genre && item.genre.length > 0) detailItems.push({ label: isRTL ? 'أنواع الكتب' : 'Genres', value: item.genre.join(' • ') });
  }
  if (collection.type === 'anime' || collection.type === 'tv-shows') {
    if ('status' in item && item.status) detailItems.push({ label: isRTL ? 'الحالة' : 'Status', value: item.status });
    if ('episodes' in item) detailItems.push({ label: isRTL ? 'الحلقات' : 'Episodes', value: `${item.watchedEpisodes}/${item.episodes}` });
  }
  if (collection.type === 'shopping') {
    if ('price' in item) detailItems.push({ label: isRTL ? 'السعر' : 'Price', value: `${item.price} ${item.currency}` });
    if ('quantity' in item) detailItems.push({ label: isRTL ? 'الكمية' : 'Quantity', value: String(item.quantity) });
  }

  const aspectRatioClass = getAspectRatioClass(collection.aspectRatio);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={closeItemModal}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative mx-2 sm:mx-4 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[hsl(225,12%,20%)] bg-[hsl(225,18%,11%)] shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[hsl(225,12%,20%)] px-3 sm:px-5 py-3 sm:py-4 shrink-0 gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <h2 className="text-sm sm:text-lg font-semibold text-white truncate">{isEditing ? (isRTL ? 'تعديل العنصر' : 'Edit Item') : item.name}</h2>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!isEditing ? (
              <>
                <button onClick={() => setIsEditing(true)} className="flex items-center gap-1.5 rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-muted-foreground transition-colors hover:text-foreground" title={isRTL ? 'تعديل' : 'Edit'}><Edit3 className="h-4 w-4" /><span className="hidden sm:inline">{isRTL ? 'تعديل' : 'Edit'}</span></button>
                <button onClick={handleDelete} className="flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-red-400 transition-colors hover:bg-red-500/20" title={isRTL ? 'حذف' : 'Delete'}><Trash2 className="h-4 w-4" /><span className="hidden sm:inline">{isRTL ? 'حذف' : 'Delete'}</span></button>
              </>
            ) : (
              <>
                <button onClick={handleSave} className="flex items-center gap-1.5 rounded-lg bg-green-500/15 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-green-400 transition-colors hover:bg-green-500/20" title={isRTL ? 'حفظ' : 'Save'}><Save className="h-4 w-4" /><span className="hidden sm:inline">{isRTL ? 'حفظ' : 'Save'}</span></button>
                <button onClick={handleCancelEdit} className="flex items-center gap-1.5 rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-muted-foreground transition-colors hover:text-foreground" title={isRTL ? 'إلغاء' : 'Cancel'}><RotateCcw className="h-4 w-4" /><span className="hidden sm:inline">{isRTL ? 'إلغاء' : 'Cancel'}</span></button>
              </>
            )}
            <button onClick={closeItemModal} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-[hsl(225,15%,16%)] hover:text-foreground"><X className="h-5 w-5" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col md:flex-row">
            <div className="md:w-[42%] p-3 sm:p-5">
              {isEditing ? (
                <div>
                  {editImage ? (
                    <div className="relative rounded-lg overflow-hidden">
                      <img src={editImage} alt="Preview" className={cn('w-full object-cover', aspectRatioClass)} />
                      <button type="button" onClick={() => setEditImage('')} className="absolute top-2 right-2 p-1.5 rounded-md bg-red-500/80 text-white"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full flex flex-col items-center justify-center gap-2 py-10 rounded-lg border-2 border-dashed border-[hsl(225,12%,25%)] text-muted-foreground hover:border-violet-500/50 hover:text-violet-400 transition-colors">
                      <Upload className="w-6 h-6" /><span className="text-xs">{isRTL ? 'رفع صورة' : 'Upload Image'}</span>
                    </button>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </div>
              ) : (
                <div className={cn('rounded-xl overflow-hidden bg-[hsl(225,15%,16%)]', aspectRatioClass)}>
                  {item.image ? (<img src={item.image} alt={item.name} className="w-full h-full object-cover" />) : (<div className="w-full h-full flex items-center justify-center"><Folder className="w-12 h-12 text-muted-foreground" /></div>)}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {isEditing ? (
                  <>
                    <ToggleButton active={editFavorite} onClick={() => setEditFavorite(!editFavorite)} icon={Heart} label={isRTL ? 'مفضل' : 'Favorite'} activeColor="text-red-400 bg-red-400/10 border-red-400/30" />
                    <div className="flex items-center gap-1.5 rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] p-1">
                      <ThumbsUp className={cn('w-3.5 h-3.5', editRecommended ? 'text-green-400' : 'text-muted-foreground')} />
                      <button type="button" onClick={() => setEditRecommended(true)} className={cn('rounded-md px-2.5 py-1 text-xs transition-all', editRecommended === true ? 'bg-green-400/10 text-green-400' : 'text-muted-foreground hover:text-foreground')}>{isRTL ? 'نعم' : 'Yes'}</button>
                      <button type="button" onClick={() => setEditRecommended(false)} className={cn('rounded-md px-2.5 py-1 text-xs transition-all', editRecommended === false ? 'bg-[hsl(225,12%,25%)] text-foreground' : 'text-muted-foreground hover:text-foreground')}>{isRTL ? 'لا' : 'No'}</button>
                    </div>
                    <ToggleButton active={editDownloadLater} onClick={() => setEditDownloadLater(!editDownloadLater)} icon={Download} label={isRTL ? 'تنزيل' : 'Later'} activeColor="text-blue-400 bg-blue-400/10 border-blue-400/30" />
                  </>
                ) : (
                  statusIcons.map((si, i) => (
                    <div key={i} className="flex items-center gap-1 rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-2.5 py-1.5 text-xs text-muted-foreground">
                      <si.icon className={cn('h-3.5 w-3.5', si.fill && 'fill-current')} /><span>{si.label}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex-1 border-t border-[hsl(225,12%,20%)] p-3 sm:p-5 md:border-t-0 md:border-r">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'الاسم' : 'Name'}</label>
                    <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'التقييم' : 'Rating'}</label>
                    <div className="flex items-center gap-1 flex-nowrap">
                      {[1, 2, 3, 4, 5, 6].map((star) => (
                        <button key={star} type="button" onClick={() => setEditRating(editRating === star ? 0 : star)} className="p-1">
                          <Star className={cn('w-6 h-6', star <= editRating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30')} />
                        </button>
                      ))}
                    </div>
                  </div>
                  {collection.type === 'games' && (
                    <>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'الحالة' : 'Status'}</label>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => setEditPlayed(true)} className={cn('rounded-full border px-3 py-1.5 text-xs transition-all', editPlayed ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                            {isRTL ? 'لعبتها' : 'Played'}
                          </button>
                          <button type="button" onClick={() => setEditPlayed(false)} className={cn('rounded-full border px-3 py-1.5 text-xs transition-all', !editPlayed ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                            {isRTL ? 'لم ألعبها بعد' : 'Not Played'}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'التصنيفات' : 'Genres'}</label>
                        <div className="flex items-center gap-2">
                          <input type="text" value={editGenreInput} onChange={(e) => setEditGenreInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddGenre())} className="flex-1 rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2 text-sm text-foreground" />
                          <button type="button" onClick={handleAddGenre} className="rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] p-2 text-muted-foreground"><Plus className="h-4 w-4" /></button>
                        </div>
                        {editGenres.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{editGenres.map((genre) => <span key={genre} className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-1 text-xs text-violet-300">{genre}<button type="button" onClick={() => handleRemoveGenre(genre)} className="ml-1 text-red-400"><X className="h-3 w-3" /></button></span>)}</div>}
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'المنصات' : 'Platforms'}</label>
                        <div className="flex flex-wrap gap-2">{(['steam','epic-games','xbox','playstation','nintendo','pc','mobile','game-pass'] as GamePlatform[]).map((platform) => <button key={platform} type="button" onClick={() => togglePlatform(platform)} className={cn('rounded-full border px-3 py-1.5 text-xs transition-all', editPlatforms.includes(platform) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>{platform}</button>)}</div>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'أنماط اللعب' : 'Play Modes'}</label>
                        <div className="flex flex-wrap gap-2">{(['single-player','two-players','multiplayer'] as GamePlayMode[]).map((mode) => <button key={mode} type="button" onClick={() => togglePlayMode(mode)} className={cn('rounded-full border px-3 py-1.5 text-xs transition-all', editPlayModes.includes(mode) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>{isRTL ? (mode === 'single-player' ? 'فردي' : mode === 'two-players' ? 'ثنائي' : 'جماعي') : (mode === 'single-player' ? 'Single Player' : mode === 'two-players' ? '2 Players' : 'Multiplayer')}</button>)}</div>
                      </div>
                    </>
                  )}
                  {collection.type === 'movies' && (
                    <>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'حالة المشاهدة' : 'Watch Status'}</label>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => setEditWatched(true)} className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all', editWatched ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                            <Eye className="w-3 h-3" /> {isRTL ? 'شاهدته' : 'Watched'}
                          </button>
                          <button type="button" onClick={() => setEditWatched(false)} className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all', !editWatched ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                            <Eye className="w-3 h-3" /> {isRTL ? 'لم أشاهده بعد' : 'Not Watched'}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'أنواع الأفلام' : 'Movie Genres'}</label>
                        <div className="flex flex-wrap gap-1.5">{(['أكشن','مغامرات','انيميشن','كوميدي','دراما','عائلي','فانتازيا','تاريخي','رعب','غموض','رومانسي','أبطال خارقون'] as string[]).map((g) => <button key={g} type="button" onClick={() => { setEditGenres((p) => p.includes(g) ? p.filter((x) => x !== g) : [...p, g]); }} className={cn('rounded-full border px-2.5 py-1 text-[11px] transition-all', editGenres.includes(g) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>{g}</button>)}</div>
                        {editGenres.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{editGenres.map((genre) => <span key={genre} className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-1 text-xs text-violet-300">{genre}<button type="button" onClick={() => handleRemoveGenre(genre)} className="ml-1 text-red-400"><X className="h-3 w-3" /></button></span>)}</div>}
                      </div>
                    </>
                  )}
                  {collection.type === 'books' && (
                    <>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'اسم الكاتب' : 'Author'}</label>
                        <input type="text" value={editAuthor} onChange={(e) => setEditAuthor(e.target.value)} placeholder={isRTL ? 'اسم الكاتب...' : 'Author name...'}
                          className="w-full px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" dir={isRTL ? 'rtl' : 'ltr'} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'حالة القراءة' : 'Reading Status'}</label>
                        <div className="flex flex-wrap gap-2">
                          {([
                            { value: 'not-started' as ReadingStatus, ar: 'أريد قراءته', en: 'Want to Read' },
                            { value: 'reading' as ReadingStatus, ar: 'أقرأه حالياً', en: 'Currently Reading' },
                            { value: 'completed' as ReadingStatus, ar: 'انتهيت من قراءته', en: 'Completed' },
                          ]).map((opt) => (
                            <button key={opt.value} type="button" onClick={() => setEditReadingStatus(opt.value)} className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-all', editReadingStatus === opt.value ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>
                              <BookOpen className="w-3 h-3" /> {isRTL ? opt.ar : opt.en}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'أنواع الكتب' : 'Book Genres'}</label>
                        <div className="flex flex-wrap gap-1.5">{(['رواية','فانتازيا','خيال علمي','رعب','غموض','إثارة','مغامرات','رومانسي','تاريخي','سيرة ذاتية','فلسفة','علم نفس','تطوير الذات','الإنتاجية','إدارة أعمال','استثمار','تسويق','ديني','إسلامي','تعليمي','برمجة','تقنية','علوم','أخرى'] as string[]).map((g) => <button key={g} type="button" onClick={() => { setEditGenres((p) => p.includes(g) ? p.filter((x) => x !== g) : [...p, g]); }} className={cn('rounded-full border px-2.5 py-1 text-[11px] transition-all', editGenres.includes(g) ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}>{g}</button>)}</div>
                        {editGenres.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{editGenres.map((genre) => <span key={genre} className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2 py-1 text-xs text-violet-300">{genre}<button type="button" onClick={() => handleRemoveGenre(genre)} className="ml-1 text-red-400"><X className="h-3 w-3" /></button></span>)}</div>}
                      </div>
                    </>
                  )}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'الوسوم' : 'Tags'}</label>
                    <div className="flex items-center gap-2">
                      <input type="text" value={editTagInput} onChange={(e) => setEditTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())} placeholder={isRTL ? 'أضف وسم...' : 'Add tag...'}
                        className="flex-1 px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500" />
                    </div>
                    {editTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {editTags.map((tag) => (<span key={tag} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-violet-500/10 text-violet-300 text-xs">{tag}<button onClick={() => handleRemoveTag(tag)}><X className="w-3 h-3" /></button></span>))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">{isRTL ? 'ملاحظات' : 'Notes'}</label>
                    <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={4} className="w-full px-3 py-2 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none" />
                  </div>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-white mb-0.5 sm:mb-1">{item.name}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">{isRTL ? collection.nameAr : collection.name}</p>
                  </div>
                  {item.rating > 0 && (
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5, 6].map((star) => (<Star key={star} className={cn('w-5 h-5', star <= item.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30')} />))}
                       <span className="ml-1 text-sm text-yellow-400">{item.rating}/6</span>
                    </div>
                  )}
                  <div className="rounded-xl border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] p-3">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{isRTL ? 'المعلومات' : 'Information'}</div>
                    <div className="space-y-2 text-sm">
                      {detailItems.map((detail) => (
                        <div key={detail.label} className="flex items-start justify-between gap-3">
                          <span className="text-muted-foreground">{detail.label}</span>
                          <span className="text-right text-foreground">{detail.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {item.tags.length > 0 && (
                    <div>
                      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{isRTL ? 'الوسوم' : 'Tags'}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (<span key={tag} className="rounded-full border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-2.5 py-1 text-xs text-muted-foreground">{tag}</span>))}
                      </div>
                    </div>
                  )}
                  {item.notes && (
                    <div>
                      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{isRTL ? 'الملاحظات' : 'Notes'}</div>
                      <p className="rounded-lg bg-[hsl(225,15%,16%)] p-3 text-sm text-foreground/80">{item.notes}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-4 border-t border-[hsl(225,12%,20%)] pt-2 text-xs text-muted-foreground">
                    <span>{new Date(item.createdAt).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US')}</span>
                    <span>{new Date(item.updatedAt).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US')}</span>
                  </div>
                </div>
              )}
      </div>
    </div>
  </div>

  {deleteConfirmOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setDeleteConfirmOpen(false)}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-sm mx-4 bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] rounded-xl shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-red-500/10">
              <Trash2 className="w-5 h-5 text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">{isRTL ? 'تأكيد الحذف' : 'Confirm Delete'}</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-6">{isRTL ? 'هل أنت متأكد من حذف هذا العنصر؟ لا يمكن التراجع.' : 'Are you sure you want to delete this item? This cannot be undone.'}</p>
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => setDeleteConfirmOpen(false)} className="px-4 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-[hsl(225,15%,16%)] transition-colors">{isRTL ? 'إلغاء' : 'Cancel'}</button>
            <button onClick={handleConfirmDelete} className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors">{isRTL ? 'حذف' : 'Delete'}</button>
          </div>
        </div>
      </div>
    </div>
  )}
      </div>
    </div>
  );
}

function ToggleButton({ active, onClick, icon: Icon, label, activeColor }: { active: boolean; onClick: () => void; icon: React.ElementType; label: string; activeColor: string }) {
  return (
    <button type="button" onClick={onClick} className={cn('flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs border transition-all', active ? activeColor : 'bg-[hsl(225,15%,16%)] text-muted-foreground border-[hsl(225,12%,20%)]')}>
      <Icon className={cn('w-3.5 h-3.5', active && 'fill-current')} />{label}
    </button>
  );
}
