import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
  Heart,
  ThumbsUp,
  Download,
  History,
  Trash2,
  Settings,
  Plus,
  Film,
  Gamepad2,
  BookOpen,
  Tv,
  Monitor,
  ShoppingCart,
  Folder,
  Globe,
  Sun,
  Moon,
  Monitor as MonitorIcon,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { useUIStore } from '@/stores/uiStore';
import type { LanguageCode, ThemeMode, CurrencyCode } from '@/types';
import { currencies } from '@/lib/currency';
import { cn } from '@/lib/utils';

const navItems = [
  { id: 'dashboard', label: 'nav.dashboard', labelAr: 'لوحة التحكم', icon: LayoutDashboard, path: '/' },
  { id: 'all-items', label: 'nav.allItems', labelAr: 'جميع العناصر', icon: FolderOpen, path: '/collection/all' },
  { id: 'favorites', label: 'nav.favorites', labelAr: 'المفضلة', icon: Heart, path: '/favorites' },
  { id: 'recommended', label: 'nav.recommended', labelAr: 'الموصى بها', icon: ThumbsUp, path: '/recommended' },
  { id: 'download-later', label: 'nav.downloadLater', labelAr: 'التنزيل لاحقاً', icon: Download, path: '/download-later' },
];

const bottomNavItems = [
  { id: 'history', label: 'nav.history', labelAr: 'السجل', icon: History, path: '/history' },
  { id: 'recycle-bin', label: 'nav.recycleBin', labelAr: 'سلة المحذوفات', icon: Trash2, path: '/recycle-bin' },
  { id: 'settings', label: 'nav.settings', labelAr: 'الإعدادات', icon: Settings, path: '/settings' },
];

const collectionIconMap: Record<string, React.ElementType> = {
  film: Film,
  'gamepad-2': Gamepad2,
  'book-open': BookOpen,
  tv: Tv,
  monitor: Monitor,
  'shopping-cart': ShoppingCart,
  folder: Folder,
};

export default function Sidebar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { language, theme, currency, setLanguage, setTheme, setCurrency } = useSettingsStore();
  const { collections } = useCollectionStore();
  const { openAddCollectionModal } = useUIStore();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLanguageChange = (lang: LanguageCode) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const handleThemeChange = (mode: ThemeMode) => {
    setTheme(mode);
  };

  const handleCurrencyChange = (curr: CurrencyCode) => {
    setCurrency(curr);
  };

  return (
    <div className="flex flex-col h-full w-full bg-background border-r border-border">
      {/* Workspace Header */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-foreground">
            {language === 'ar' ? 'مساحة العمل' : 'My Workspace'}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {language === 'ar' ? 'مكتبتي الشخصية' : 'Personal Library'}
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {/* Primary Nav Items */}
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150',
              isActive(item.path)
                ? 'bg-primary/15 text-primary font-medium'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            <item.icon className={cn('w-[18px] h-[18px]', isActive(item.path) && 'text-primary')} />
            <span className="flex-1 text-right">{language === 'ar' ? item.labelAr : t(item.label)}</span>
          </button>
        ))}

        {/* Collections Section */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {language === 'ar' ? 'المجموعات' : 'Collections'}
            </span>
            <span className="text-[11px] text-muted-foreground">{collections.length}</span>
          </div>

          <div className="space-y-0.5">
            {collections.map((collection) => {
              const IconComp = collectionIconMap[collection.icon] || Folder;
              return (
                <button
                  key={collection.id}
                  onClick={() => navigate(`/collection/${collection.id}`)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150',
                    isActive(`/collection/${collection.id}`)
                      ? 'bg-primary/15 text-primary font-medium'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  <IconComp
                    className="w-[18px] h-[18px]"
                    style={{ color: isActive(`/collection/${collection.id}`) ? undefined : collection.color }}
                  />
                  <span className="flex-1 text-right">
                    {language === 'ar' ? collection.nameAr : collection.name}
                  </span>
                  <span className="text-[11px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                    {collection.itemCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Add Collection Button */}
          <button
            onClick={openAddCollectionModal}
            className="w-full flex items-center gap-3 px-3 py-2 mt-1 rounded-lg text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-all duration-150"
          >
            <Plus className="w-[18px] h-[18px]" />
            <span className="flex-1 text-right">
              {language === 'ar' ? 'إضافة مجموعة' : 'Add Collection'}
            </span>
          </button>
        </div>

        {/* Quick Add */}
        <div className="mt-6 px-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            {language === 'ar' ? 'إضافة سريعة' : 'Quick Add'}
          </div>
          <div className="space-y-2">
            <input
              type="text"
              placeholder={language === 'ar' ? 'اسم المجلد...' : 'Folder name...'}
              className="w-full px-3 py-2 text-sm rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
            />
            <button className="w-full py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 text-white hover:opacity-90 transition-opacity">
              {language === 'ar' ? 'إضافة' : 'Add'}
            </button>
          </div>
        </div>
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-border px-3 py-3 space-y-3">
        {/* Bottom Nav */}
        <div className="space-y-0.5">
          {bottomNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150',
                isActive(item.path)
                  ? 'bg-primary/15 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <item.icon className="w-[18px] h-[18px]" />
              <span className="flex-1 text-right">{language === 'ar' ? item.labelAr : t(item.label)}</span>
            </button>
          ))}
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-2 p-1.5 rounded-lg bg-secondary border border-border">
          <button
            onClick={() => handleLanguageChange('en')}
            className={cn(
              'flex-1 py-1.5 text-xs font-medium rounded-md transition-all',
              language === 'en'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            EN
          </button>
          <button
            onClick={() => handleLanguageChange('ar')}
            className={cn(
              'flex-1 py-1.5 text-xs font-medium rounded-md transition-all',
              language === 'ar'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            AR
          </button>
          <Globe className="w-4 h-4 text-muted-foreground mr-1" />
        </div>

        {/* Currency Selector */}
        <div className="relative">
          <select
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
            className="w-full appearance-none px-3 py-2 pr-8 text-xs rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            {currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.symbol} {language === 'ar' ? c.nameAr : c.code}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
        </div>

        {/* Theme Toggle */}
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-xs text-muted-foreground">
            {language === 'ar' ? 'الوضع' : 'Theme'}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleThemeChange('light')}
              className={cn(
                'p-1.5 rounded-md transition-all',
                theme === 'light' ? 'text-yellow-400 bg-yellow-400/10' : 'text-muted-foreground hover:text-foreground'
              )}
              title="Light"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleThemeChange('dark')}
              className={cn(
                'p-1.5 rounded-md transition-all',
                theme === 'dark' ? 'text-indigo-400 bg-indigo-400/10' : 'text-muted-foreground hover:text-foreground'
              )}
              title="Dark"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleThemeChange('auto')}
              className={cn(
                'p-1.5 rounded-md transition-all',
                theme === 'auto' ? 'text-blue-400 bg-blue-400/10' : 'text-muted-foreground hover:text-foreground'
              )}
              title="Auto"
            >
              <MonitorIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
