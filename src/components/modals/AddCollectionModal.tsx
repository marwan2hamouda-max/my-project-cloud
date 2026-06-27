import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useUIStore } from '@/stores/uiStore';
import { cn } from '@/lib/utils';
import type { AspectRatio } from '@/types';

const iconOptions = [
  { value: 'folder', label: 'Folder' },
  { value: 'film', label: 'Film' },
  { value: 'gamepad-2', label: 'Gamepad' },
  { value: 'book-open', label: 'Book' },
  { value: 'tv', label: 'TV' },
  { value: 'monitor', label: 'Monitor' },
  { value: 'shopping-cart', label: 'Shopping' },
];

const colorOptions = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
const aspectRatioOptions: AspectRatio[] = ['2:3', '16:9', '1:1', '3:2', '4:3'];

export default function AddCollectionModal() {
  const language = useSettingsStore((state) => state.language);
  const isOpen = useUIStore((state) => state.isAddCollectionModalOpen);
  const closeAddCollectionModal = useUIStore((state) => state.closeAddCollectionModal);
  const addCollection = useCollectionStore((state) => state.addCollection);
  const isRTL = language === 'ar';

  const [name, setName] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [icon, setIcon] = useState('folder');
  const [color, setColor] = useState('#8b5cf6');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('2:3');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setName('');
    setNameAr('');
    setIcon('folder');
    setColor('#8b5cf6');
    setAspectRatio('2:3');
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = isRTL ? 'اسم المجموعة مطلوب' : 'Collection name is required';
    if (!nameAr.trim()) newErrors.nameAr = isRTL ? 'اسم المجموعة بالعربية مطلوب' : 'Arabic name is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    addCollection({
      name: name.trim(),
      nameAr: nameAr.trim(),
      type: 'custom',
      icon,
      color,
      aspectRatio,
      customFields: [],
    });

    resetForm();
    closeAddCollectionModal();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={closeAddCollectionModal}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-md mx-2 sm:mx-4 rounded-xl border border-[hsl(225,12%,20%)] bg-[hsl(225,18%,11%)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[hsl(225,12%,20%)] px-4 sm:px-5 py-3 sm:py-4">
          <h2 className="text-base sm:text-lg font-semibold text-white">{isRTL ? 'إضافة مجموعة جديدة' : 'Add New Collection'}</h2>
          <button onClick={closeAddCollectionModal} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-[hsl(225,15%,16%)] hover:text-foreground">
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 p-4 sm:p-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{isRTL ? 'الاسم بالإنجليزية' : 'English Name'}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isRTL ? 'اسم المجموعة...' : 'Collection name...'}
              className={cn('w-full rounded-lg border bg-[hsl(225,15%,16%)] px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500', errors.name ? 'border-red-500' : 'border-[hsl(225,12%,20%)]')}
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{isRTL ? 'الاسم بالعربية' : 'Arabic Name'}</label>
            <input
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder={isRTL ? 'اسم المجموعة بالعربية...' : 'Arabic collection name...'}
              className={cn('w-full rounded-lg border bg-[hsl(225,15%,16%)] px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-violet-500', errors.nameAr ? 'border-red-500' : 'border-[hsl(225,12%,20%)]')}
            />
            {errors.nameAr && <p className="mt-1 text-xs text-red-400">{errors.nameAr}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{isRTL ? 'الأيقونة' : 'Icon'}</label>
            <div className="grid grid-cols-4 gap-2">
              {iconOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setIcon(option.value)}
                  className={cn('rounded-lg border px-2 py-2 text-xs transition-all', icon === option.value ? 'border-violet-500 bg-violet-500/10 text-violet-300' : 'border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] text-muted-foreground hover:text-foreground')}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{isRTL ? 'اللون' : 'Color'}</label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setColor(option)}
                  className={cn('h-8 w-8 rounded-full border-2 transition-all', color === option ? 'border-white scale-110' : 'border-transparent')}
                  style={{ backgroundColor: option }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{isRTL ? 'نسبة الصورة' : 'Aspect Ratio'}</label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
              className="w-full rounded-lg border border-[hsl(225,12%,20%)] bg-[hsl(225,15%,16%)] px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500"
            >
              {aspectRatioOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[hsl(225,12%,20%)] pt-3 sm:pt-4">
            <button type="button" onClick={closeAddCollectionModal} className="rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm text-muted-foreground transition-colors hover:bg-[hsl(225,15%,16%)] hover:text-foreground">
              {isRTL ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white transition-opacity hover:opacity-90">
              <Plus className="h-4 w-4" />
              {isRTL ? 'إنشاء' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
