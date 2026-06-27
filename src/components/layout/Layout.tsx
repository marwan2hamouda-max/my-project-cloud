import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import MobileSidebar from './MobileSidebar';
import TopBar from './TopBar';
import GlobalSearch from './GlobalSearch';
import AddItemModal from '@/components/modals/AddItemModal';
import AddCollectionModal from '@/components/modals/AddCollectionModal';
import BulkUploadModal from '@/components/modals/BulkUploadModal';
import ItemModal from '@/components/modals/ItemModal';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setGlobalSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setGlobalSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[hsl(225,20%,8%)] text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex h-full w-[280px] shrink-0 border-l border-[hsl(225,12%,20%)] bg-[hsl(225,18%,11%)]">
        <Sidebar />
      </aside>

      {/* Mobile sidebar */}
      <MobileSidebar />

      <div className="flex min-h-0 flex-1 flex-col min-w-0">
        <TopBar onSearchClick={() => setGlobalSearchOpen(true)} />
        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          <div className="min-h-full">
            {children}
          </div>
        </main>
      </div>

      <GlobalSearch open={globalSearchOpen} onClose={() => setGlobalSearchOpen(false)} />
      <AddItemModal />
      <AddCollectionModal />
      <BulkUploadModal />
      <ItemModal />
    </div>
  );
}
