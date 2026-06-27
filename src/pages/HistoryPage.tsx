import { useTranslation } from 'react-i18next';
import {
  History,
  Plus,
  Trash2,
  Edit3,
  Star,
  Image,
  Tag,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useHistoryStore } from '@/stores/historyStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { cn } from '@/lib/utils';
import type { HistoryActionType } from '@/types';

const actionIcons: Record<HistoryActionType, React.ElementType> = {
  add: Plus,
  delete: Trash2,
  edit: Edit3,
  'change-name': Edit3,
  'change-rating': Star,
  'change-image': Image,
  'change-tags': Tag,
  'change-status': CheckCircle2,
  'bulk-add': Plus,
  'bulk-delete': Trash2,
  restore: RotateCcw,
  'permanent-delete': XCircle,
};

const actionColors: Record<HistoryActionType, string> = {
  add: 'text-green-400 bg-green-400/10',
  delete: 'text-red-400 bg-red-400/10',
  edit: 'text-blue-400 bg-blue-400/10',
  'change-name': 'text-blue-400 bg-blue-400/10',
  'change-rating': 'text-yellow-400 bg-yellow-400/10',
  'change-image': 'text-purple-400 bg-purple-400/10',
  'change-tags': 'text-pink-400 bg-pink-400/10',
  'change-status': 'text-orange-400 bg-orange-400/10',
  'bulk-add': 'text-green-400 bg-green-400/10',
  'bulk-delete': 'text-red-400 bg-red-400/10',
  restore: 'text-cyan-400 bg-cyan-400/10',
  'permanent-delete': 'text-red-500 bg-red-500/10',
};

export default function HistoryPage() {
  const { t } = useTranslation();
  const language = useSettingsStore((state) => state.language);
  const records = useHistoryStore((state) => state.records);
  const collections = useCollectionStore((state) => state.collections);
  const clearHistory = useHistoryStore((state) => state.clearHistory);
  const isRTL = language === 'ar';

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return isRTL ? 'الآن' : 'Just now';
    if (minutes < 60) return `${minutes} ${isRTL ? 'دقيقة' : 'min'}`;
    if (hours < 24) return `${hours} ${isRTL ? 'ساعة' : 'h'}`;
    if (days < 30) return `${days} ${isRTL ? 'يوم' : 'd'}`;
    return new Date(timestamp).toLocaleDateString(isRTL ? 'ar-EG' : 'en-US');
  };

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 rounded-xl bg-violet-500/10">
            <History className="w-4 h-4 sm:w-5 sm:h-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white">{isRTL ? 'السجل' : 'History'}</h1>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{records.length} {isRTL ? 'سجل' : 'records'}</p>
          </div>
        </div>
        {records.length > 0 && (
          <button onClick={() => { if (window.confirm(isRTL ? 'هل أنت متأكد من مسح السجل؟' : 'Clear all history?')) clearHistory(); }}
            className="px-4 py-2 text-sm rounded-lg text-red-400 hover:bg-red-400/10 transition-colors">
            {isRTL ? 'مسح السجل' : 'Clear History'}
          </button>
        )}
      </div>

      {records.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <div className="w-16 h-16 rounded-2xl bg-[hsl(225,15%,16%)] flex items-center justify-center mb-4">
            <History className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-1">{isRTL ? 'لا توجد سجلات' : 'No History'}</h3>
          <p className="text-sm">{isRTL ? 'ستظهر هنا الإجراءات التي تقوم بها' : 'Your actions will appear here'}</p>
        </div>
      )}

      {records.length > 0 && (
        <div className="space-y-2">
          {records.map((record) => {
            const Icon = actionIcons[record.actionType];
            const colorClass = actionColors[record.actionType];
            const collection = collections.find((c) => c.id === record.collectionId);
            return (
              <div key={record.id} className="flex items-center gap-2 sm:gap-4 p-3 sm:p-4 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] hover:border-[hsl(225,12%,25%)] transition-colors">
                <div className={cn('p-1.5 sm:p-2 rounded-lg shrink-0', colorClass)}>
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5">
                    <span className="text-xs sm:text-sm font-medium text-white">
                      {isRTL ? (t(`history.actions.${record.actionType}`) as string) || record.actionType : record.actionType}
                    </span>
                    <span className="text-xs text-muted-foreground">{isRTL ? collection?.nameAr : collection?.name}</span>
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {record.itemName}
                    {record.fieldName && <span className="text-violet-400"> → {record.fieldName}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-xs text-muted-foreground shrink-0">
                  <Clock className="w-3 h-3" />{formatTime(record.timestamp)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
