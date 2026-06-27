import Sidebar from './Sidebar';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useUIStore } from '@/stores/uiStore';
import { useSettingsStore } from '@/stores/settingsStore';

export default function MobileSidebar() {
  const sidebarOpen = useUIStore((state) => state.sidebarOpen);
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);
  const language = useSettingsStore((state) => state.language);
  const isRTL = language === 'ar';

  return (
    <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <SheetContent
        side={isRTL ? 'right' : 'left'}
        className="w-[280px] p-0 bg-[hsl(225,18%,11%)] border-[hsl(225,12%,20%)]"
      >
        <SheetTitle className="sr-only">
          {isRTL ? 'القائمة' : 'Menu'}
        </SheetTitle>
        <Sidebar />
      </SheetContent>
    </Sheet>
  );
}
