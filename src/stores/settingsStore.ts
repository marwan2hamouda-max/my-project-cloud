import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings, LanguageCode, ThemeMode, CurrencyCode, ViewMode, DensityMode } from '@/types';

interface SettingsState extends AppSettings {
  setLanguage: (lang: LanguageCode) => void;
  setTheme: (theme: ThemeMode) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setDefaultViewMode: (mode: ViewMode) => void;
  setDefaultDensity: (density: DensityMode) => void;
  toggleSidebar: () => void;
  setConfirmDelete: (value: boolean) => void;
  setAutoBackup: (value: boolean) => void;
  setBackupInterval: (days: number) => void;
  resetSettings: () => void;
}

const defaultSettings: AppSettings = {
  language: 'ar',
  theme: 'dark',
  currency: 'EGP',
  defaultViewMode: 'grid',
  defaultDensity: 'comfortable',
  sidebarCollapsed: false,
  confirmDelete: true,
  autoBackup: true,
  backupInterval: 7,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      setCurrency: (currency) => set({ currency }),
      setDefaultViewMode: (defaultViewMode) => set({ defaultViewMode }),
      setDefaultDensity: (defaultDensity) => set({ defaultDensity }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setConfirmDelete: (confirmDelete) => set({ confirmDelete }),
      setAutoBackup: (autoBackup) => set({ autoBackup }),
      setBackupInterval: (backupInterval) => set({ backupInterval }),
      resetSettings: () => set(defaultSettings),
    }),
    {
      name: 'my-library-settings',
    }
  )
);
