import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '@/stores/settingsStore';
import { useItemStore } from '@/stores/itemStore';
import { useCollectionStore } from '@/stores/collectionStore';
import { TooltipProvider } from '@/components/ui/tooltip';
import Layout from '@/components/layout/Layout';
import Dashboard from '@/pages/Dashboard';
import CollectionView from '@/pages/CollectionView';
import FilteredItemsPage from '@/pages/FilteredItemsPage';
import HistoryPage from '@/pages/HistoryPage';
import RecycleBinPage from '@/pages/RecycleBinPage';
import SettingsPage from '@/pages/SettingsPage';
import './i18n';
import './index.css';

function AppContent() {
  const { language, theme } = useSettingsStore();
  const { i18n } = useTranslation();
  const items = useItemStore((state) => state.items);
  const updateItemCount = useCollectionStore((state) => state.updateItemCount);
  const collections = useCollectionStore((state) => state.collections);

  useEffect(() => {
    collections.forEach((collection) => {
      updateItemCount(collection.id, items);
    });
  }, [items]);

  useEffect(() => {
    i18n.changeLanguage(language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language, i18n]);

  useEffect(() => {
    const applyTheme = () => {
      let isDark = false;
      if (theme === 'auto') {
        isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        isDark = theme === 'dark';
      }
      
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    
    applyTheme();
    
    if (theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [theme]);

  return (
    <TooltipProvider delayDuration={300}>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/collection/:collectionId" element={<CollectionView />} />
          <Route path="/favorites" element={<FilteredItemsPage />} />
          <Route path="/recommended" element={<FilteredItemsPage />} />
          <Route path="/download-later" element={<FilteredItemsPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/recycle-bin" element={<RecycleBinPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </TooltipProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
