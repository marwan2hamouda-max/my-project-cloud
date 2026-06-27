import { useRef, useState, useCallback } from 'react';
import { X, Upload, Trash2, Loader2 } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useItemStore } from '@/stores/itemStore';
import { useUIStore } from '@/stores/uiStore';
import type { ItemFormData, GamePlatform, GamePlayMode } from '@/types';

interface DraftUpload {
  id: string;
  name: string;
  image: string;
  collectionId: string;
  fileName: string;
  author?: string;
  director?: string;
  platforms?: GamePlatform[];
  playModes?: GamePlayMode[];
  genre?: string[];
  year?: number;
  episodes?: number;
  watchedEpisodes?: number;
}

export default function BulkUploadModal() {
  const language = useSettingsStore((state) => state.language);
  const isOpen = useUIStore((state) => state.bulkUploadDialogOpen);
  const collections = useCollectionStore((state) => state.collections);
  const isRTL = language === 'ar';

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [drafts, setDrafts] = useState<DraftUpload[]>([]);
  const [defaultCollectionId, setDefaultCollectionId] = useState(collections[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getCollectionType = useCallback((id: string) => {
    return collections.find((c) => c.id === id)?.type || 'custom';
  }, [collections]);

  const handleFilesSelected = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const readFiles = files.map((file) => {
      const baseName = file.name.replace(/\.[^/.]+$/, '').trim() || 'Untitled';
      return new Promise<DraftUpload>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve({
            id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: baseName,
            image: (event.target?.result as string) || '',
            collectionId: defaultCollectionId || collections[0]?.id || '',
            fileName: file.name,
          });
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readFiles)
      .then((newDrafts) => setDrafts((prev) => [...prev, ...newDrafts]))
      .catch(() => {});

    e.target.value = '';
  }, [defaultCollectionId, collections]);

  const updateDraft = useCallback((id: string, updates: Partial<DraftUpload>) => {
    setDrafts((prev) => prev.map((draft) => (draft.id === id ? { ...draft, ...updates } : draft)));
  }, []);

  const handleRemoveDraft = useCallback((id: string) => {
    setDrafts((prev) => prev.filter((draft) => draft.id !== id));
  }, []);

  const handleClose = useCallback(() => {
    setDrafts([]);
    setIsSubmitting(false);
    useUIStore.getState().setBulkUploadDialogOpen(false);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (drafts.length === 0 || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const payload = drafts.map((draft) => {
        const type = getCollectionType(draft.collectionId);
        const baseData: ItemFormData = {
          name: draft.name.trim() || draft.fileName.replace(/\.[^/.]+$/, ''),
          image: draft.image || undefined,
          rating: 0,
          favorite: false,
          recommended: false,
          downloadLater: false,
          notes: '',
          tags: [],
        };

        if (type === 'books') {
          baseData.author = draft.author || undefined;
          baseData.readingStatus = 'not-started';
          baseData.read = false;
        } else if (type === 'movies') {
          baseData.director = draft.director || undefined;
          baseData.watched = false;
          baseData.year = draft.year || undefined;
          baseData.genre = draft.genre || [];
        } else if (type === 'games') {
          baseData.played = false;
          baseData.platforms = draft.platforms || [];
          baseData.playModes = draft.playModes || [];
          baseData.genre = draft.genre || [];
        } else if (type === 'anime' || type === 'tv-shows') {
          baseData.status = 'not-started';
          baseData.episodes = draft.episodes || 0;
          baseData.watchedEpisodes = draft.watchedEpisodes || 0;
          baseData.genre = draft.genre || [];
        }

        return { collectionId: draft.collectionId, data: baseData };
      });

      useItemStore.getState().addBulkItems(payload);

      const affectedCollectionIds = [...new Set(drafts.map((d) => d.collectionId))];
      const allItems = useItemStore.getState().items;
      const { updateItemCount } = useCollectionStore.getState();
      affectedCollectionIds.forEach((id) => updateItemCount(id, allItems));

      setDrafts([]);
      useUIStore.getState().setBulkUploadDialogOpen(false);
    } catch (err) {
      console.error('Bulk upload failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [drafts, isSubmitting, getCollectionType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={handleClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative mx-4 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[hsl(225,12%,20%)] bg-[hsl(225,18%,11%)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[hsl(225,12%,20%)] px-5 py-4">
          <h2 className="text-lg font-semibold text-white">{isRTL ? 'رفع صور جماعي' : 'Bulk Image Upload'}</h2>
          <button onClick={handleClose} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-[hsl(225,15%,16%)] hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{isRTL ? 'المجموعة الافتراضية' : 'Default Collection'}</label>
              <select
                value={defaultCollectionId}
                onChange={(e) => setDefaultCollectionId(e.target.value)}
                className="w-full rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500"
              >
                {collections.map((collection) => (
                  <option key={collection.id} value={collection.id}>{isRTL ? collection.nameAr : collection.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg border border-dashed border-[hsl(225,12%,25%)] px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:border-violet-500/50 hover:text-violet-400"
              >
                <Upload className="h-4 w-4" />
                {isRTL ? 'اختيار صور' : 'Select Images'}
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFilesSelected} />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {isRTL
              ? 'سيتم استخراج الاسم من اسم الملف تلقائيًا، ويمكنك تعديله قبل الإضافة.'
              : 'The item name will be auto-filled from the file name, and you can edit it before saving.'}
          </p>

          {drafts.length > 0 && (
            <div className="space-y-3">
              {drafts.map((draft) => {
                const draftType = getCollectionType(draft.collectionId);
                return (
                  <div key={draft.id} className="rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] p-3">
                    <div className="flex flex-col gap-3 md:flex-row">
                      <div className="h-24 w-full overflow-hidden rounded-lg bg-[hsl(225,18%,11%)] md:w-32">
                        {draft.image ? <img src={draft.image} alt={draft.fileName} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-muted-foreground">{isRTL ? 'لا توجد صورة' : 'No image'}</div>}
                      </div>

                      <div className="flex-1 space-y-3">
                        <div className="grid gap-3 md:grid-cols-[1fr_180px]">
                          <div>
                            <label className="mb-1 block text-xs font-medium text-muted-foreground">
                              {draftType === 'books' ? (isRTL ? 'اسم الكتاب' : 'Book Title') : (isRTL ? 'الاسم' : 'Name')}
                            </label>
                            <input
                              value={draft.name}
                              onChange={(e) => updateDraft(draft.id, { name: e.target.value })}
                              className="w-full rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-xs font-medium text-muted-foreground">{isRTL ? 'المجموعة' : 'Collection'}</label>
                            <select
                              value={draft.collectionId}
                              onChange={(e) => updateDraft(draft.id, { collectionId: e.target.value })}
                              className="w-full rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500"
                            >
                              {collections.map((collection) => (
                                <option key={collection.id} value={collection.id}>{isRTL ? collection.nameAr : collection.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {draftType === 'books' && (
                          <div>
                            <label className="mb-1 block text-xs font-medium text-muted-foreground">{isRTL ? 'اسم الكاتب' : 'Author'}</label>
                            <input
                              value={draft.author || ''}
                              onChange={(e) => updateDraft(draft.id, { author: e.target.value })}
                              placeholder={isRTL ? 'أدخل اسم الكاتب' : 'Enter author name'}
                              className="w-full rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500"
                            />
                          </div>
                        )}

                        {draftType === 'movies' && (
                          <div className="grid gap-3 md:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-medium text-muted-foreground">{isRTL ? 'المخرج' : 'Director'}</label>
                              <input
                                value={draft.director || ''}
                                onChange={(e) => updateDraft(draft.id, { director: e.target.value })}
                                placeholder={isRTL ? 'أدخل اسم المخرج' : 'Enter director name'}
                                className="w-full rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-medium text-muted-foreground">{isRTL ? 'السنة' : 'Year'}</label>
                              <input
                                type="number"
                                value={draft.year || ''}
                                onChange={(e) => updateDraft(draft.id, { year: parseInt(e.target.value) || undefined })}
                                placeholder="2024"
                                className="w-full rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500"
                              />
                            </div>
                          </div>
                        )}

                        {(draftType === 'anime' || draftType === 'tv-shows') && (
                          <div>
                            <label className="mb-1 block text-xs font-medium text-muted-foreground">{isRTL ? 'عدد الحلقات' : 'Episodes'}</label>
                            <input
                              type="number"
                              value={draft.episodes || ''}
                              onChange={(e) => updateDraft(draft.id, { episodes: parseInt(e.target.value) || 0 })}
                              placeholder="0"
                              className="w-full rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500"
                            />
                          </div>
                        )}

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{draft.fileName}</span>
                          <button type="button" onClick={() => handleRemoveDraft(draft.id)} className="flex items-center gap-1 text-red-400 transition-colors hover:text-red-300">
                            <Trash2 className="h-3.5 w-3.5" />
                            {isRTL ? 'إزالة' : 'Remove'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[hsl(225,12%,20%)] bg-[hsl(225,18%,11%)] px-5 py-4">
          <button type="button" onClick={handleClose} disabled={isSubmitting} className="rounded-lg px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-[hsl(225,15%,16%)] hover:text-foreground disabled:opacity-50">
            {isRTL ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={drafts.length === 0 || isSubmitting}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {isRTL ? 'رفع العناصر' : 'Upload Items'}
          </button>
        </div>
      </div>
    </div>
  );
}
