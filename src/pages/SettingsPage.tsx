import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Settings,
  Globe,
  Sun,
  Coins,
  FileDown,
  FileUp,
  AlertTriangle,
  LayoutGrid,
  Columns3,
  Maximize2,
  ChevronDown,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useItemStore } from '@/stores/itemStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useHistoryStore } from '@/stores/historyStore';
import { useRecycleBinStore } from '@/stores/recycleBinStore';
import { currencies } from '@/lib/currency';
import { cn } from '@/lib/utils';
import type { LanguageCode, ThemeMode, CurrencyCode, ViewMode } from '@/types';

export default function SettingsPage() {
  const { i18n } = useTranslation();
  const language = useSettingsStore((state) => state.language);
  const theme = useSettingsStore((state) => state.theme);
  const currency = useSettingsStore((state) => state.currency);
  const defaultViewMode = useSettingsStore((state) => state.defaultViewMode);
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const setCurrency = useSettingsStore((state) => state.setCurrency);
  const setDefaultViewMode = useSettingsStore((state) => state.setDefaultViewMode);
  const resetSettings = useSettingsStore((state) => state.resetSettings);
  const items = useItemStore((state) => state.items);
  const setItems = useItemStore((state) => state.setItems);
  const collections = useCollectionStore((state) => state.collections);
  const resetCollections = useCollectionStore((state) => state.resetCollections);
  const clearHistory = useHistoryStore((state) => state.clearHistory);
  const emptyBin = useRecycleBinStore((state) => state.emptyBin);
  const isRTL = language === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [importData, setImportData] = useState<any>(null);

  const handleLanguageChange = (lang: LanguageCode) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const handleExport = () => {
    const data = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      collections,
      items,
      settings: { language, theme, currency, defaultViewMode },
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-library-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.items && Array.isArray(data.items)) {
          setImportData(data);
          setShowImportConfirm(true);
        }
      } catch {
        alert(isRTL ? 'ملف غير صالح' : 'Invalid file');
      }
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (importData?.items) setItems(importData.items);
    setShowImportConfirm(false);
    setImportData(null);
  };

  const handleResetAll = () => {
    setItems([]);
    resetCollections();
    clearHistory();
    emptyBin();
    resetSettings();
    setShowResetConfirm(false);
  };

  return (
    <div className="p-3 sm:p-6 max-w-3xl mx-auto" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-8">
        <div className="p-1.5 sm:p-2 rounded-xl bg-violet-500/10">
          <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-violet-400" />
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-white">{isRTL ? 'الإعدادات' : 'Settings'}</h1>
          <p className="text-[10px] sm:text-xs text-muted-foreground">{isRTL ? 'تخصيص تطبيقك' : 'Customize your app'}</p>
        </div>
      </div>

      <div className="space-y-4 sm:space-y-8">
        <section>
          <h2 className="text-xs sm:text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 sm:mb-4">{isRTL ? 'المظهر' : 'Appearance'}</h2>
          <div className="space-y-2 sm:space-y-4">
            <div className="p-3 sm:p-4 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Globe className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-white">{isRTL ? 'اللغة' : 'Language'}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">{isRTL ? 'لغة واجهة التطبيق' : 'App interface language'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] shrink-0">
                  <button onClick={() => handleLanguageChange('en')} className={cn('px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-medium rounded-md transition-all', language === 'en' ? 'bg-[hsl(225,18%,11%)] text-white shadow-sm' : 'text-muted-foreground hover:text-foreground')}>English</button>
                  <button onClick={() => handleLanguageChange('ar')} className={cn('px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-medium rounded-md transition-all', language === 'ar' ? 'bg-[hsl(225,18%,11%)] text-white shadow-sm' : 'text-muted-foreground hover:text-foreground')}>العربية</button>
                </div>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Sun className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-white">{isRTL ? 'السمة' : 'Theme'}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">{isRTL ? 'مظهر التطبيق' : 'App appearance'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] shrink-0">
                  {(['light', 'dark', 'auto'] as ThemeMode[]).map((mode) => (
                    <button key={mode} onClick={() => setTheme(mode)} className={cn('px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-medium rounded-md transition-all capitalize', theme === mode ? 'bg-[hsl(225,18%,11%)] text-white shadow-sm' : 'text-muted-foreground hover:text-foreground')}>{mode}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3">
                  <LayoutGrid className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-white">{isRTL ? 'وضع العرض' : 'Default View'}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">{isRTL ? 'طريقة عرض العناصر' : 'Item display mode'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] shrink-0">
                  {([
                    { mode: 'grid', icon: LayoutGrid },
                    { mode: 'list', icon: Columns3 },
                    { mode: 'large-cards', icon: Maximize2 },
                  ] as { mode: ViewMode; icon: React.ElementType }[]).map(({ mode, icon: Icon }) => (
                    <button key={mode} onClick={() => setDefaultViewMode(mode)} className={cn('p-1.5 rounded-md transition-all', defaultViewMode === mode ? 'bg-[hsl(225,18%,11%)] text-violet-400 shadow-sm' : 'text-muted-foreground hover:text-foreground')} title={mode}>
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xs sm:text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 sm:mb-4">{isRTL ? 'العملة' : 'Currency'}</h2>
          <div className="p-3 sm:p-4 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <Coins className="w-4 h-4 text-muted-foreground shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm font-medium text-white">{isRTL ? 'العملة الافتراضية' : 'Default Currency'}</div>
                </div>
              </div>
              <div className="relative">
                <select value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)} className="appearance-none px-4 py-2 pr-10 text-sm rounded-lg bg-[hsl(225,15%,16%)] border border-[hsl(225,12%,20%)] text-foreground focus:outline-none focus:ring-1 focus:ring-violet-500 cursor-pointer">
                  {currencies.map((c) => (<option key={c.code} value={c.code}>{c.symbol} {language === 'ar' ? c.nameAr : c.code}</option>))}
                </select>
                <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xs sm:text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 sm:mb-4">{isRTL ? 'إدارة البيانات' : 'Data Management'}</h2>
          <div className="space-y-2 sm:space-y-3">
            <div className="p-3 sm:p-4 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3">
                  <FileDown className="w-4 h-4 text-green-400 shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-white">{isRTL ? 'تصدير البيانات' : 'Export Data'}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">{isRTL ? 'حفظ نسخة احتياطية كـ JSON' : 'Save backup as JSON'}</div>
                  </div>
                </div>
                <button onClick={handleExport} className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors shrink-0">{isRTL ? 'تصدير' : 'Export'}</button>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3">
                  <FileUp className="w-4 h-4 text-blue-400 shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-white">{isRTL ? 'استيراد البيانات' : 'Import Data'}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">{isRTL ? 'استعادة من ملف JSON' : 'Restore from JSON file'}</div>
                  </div>
                </div>
                <button onClick={() => fileInputRef.current?.click()} className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors shrink-0">{isRTL ? 'استيراد' : 'Import'}</button>
                <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xs sm:text-sm font-semibold text-red-400 uppercase tracking-wider mb-2 sm:mb-4">{isRTL ? 'منطقة الخطر' : 'Danger Zone'}</h2>
          <div className="p-3 sm:p-4 rounded-xl bg-red-500/5 border border-red-500/20">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm font-medium text-white">{isRTL ? 'إعادة تعيين الكل' : 'Reset Everything'}</div>
                  <div className="text-[10px] sm:text-xs text-muted-foreground">{isRTL ? 'حذف جميع البيانات نهائياً' : 'Permanently delete all data'}</div>
                </div>
              </div>
              <button onClick={() => setShowResetConfirm(true)} className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors shrink-0">{isRTL ? 'إعادة تعيين' : 'Reset'}</button>
            </div>
          </div>
        </section>
      </div>

      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setShowResetConfirm(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm mx-4 bg-[hsl(225,18%,11%)] border border-red-500/20 rounded-xl shadow-2xl p-6 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-red-500/10">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">{isRTL ? 'تأكيد إعادة التعيين' : 'Confirm Reset'}</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-6">{isRTL ? 'سيتم حذف جميع البيانات نهائياً. لا يمكن التراجع عن هذا الإجراء.' : 'All data will be permanently deleted. This cannot be undone.'}</p>
            <div className="flex items-center gap-2 justify-end">
              <button onClick={() => setShowResetConfirm(false)} className="px-4 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground transition-colors">{isRTL ? 'إلغاء' : 'Cancel'}</button>
              <button onClick={handleResetAll} className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors">{isRTL ? 'حذف الكل' : 'Delete All'}</button>
            </div>
          </div>
        </div>
      )}

      {showImportConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setShowImportConfirm(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm mx-4 bg-[hsl(225,18%,11%)] border border-[hsl(225,12%,20%)] rounded-xl shadow-2xl p-6 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <FileUp className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">{isRTL ? 'تأكيد الاستيراد' : 'Confirm Import'}</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">{isRTL ? `سيتم استيراد ${importData?.items?.length || 0} عنصر. سيتم استبدال البيانات الحالية.` : `Will import ${importData?.items?.length || 0} items. Current data will be replaced.`}</p>
            <div className="flex items-center gap-2 justify-end">
              <button onClick={() => setShowImportConfirm(false)} className="px-4 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground transition-colors">{isRTL ? 'إلغاء' : 'Cancel'}</button>
              <button onClick={confirmImport} className="px-4 py-2 text-sm rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors">{isRTL ? 'استيراد' : 'Import'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
