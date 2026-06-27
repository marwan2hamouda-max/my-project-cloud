import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { HistoryRecord, HistoryActionType } from '@/types';

interface HistoryState {
  records: HistoryRecord[];
  addRecord: (record: Omit<HistoryRecord, 'id' | 'timestamp'>) => void;
  getRecordsByCollection: (collectionId: string) => HistoryRecord[];
  getRecordsByItem: (itemId: string) => HistoryRecord[];
  getRecentRecords: (limit?: number) => HistoryRecord[];
  clearHistory: () => void;
  deleteRecord: (id: string) => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      records: [],
      addRecord: (record) => {
        const newRecord: HistoryRecord = {
          ...record,
          id: `history-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          timestamp: Date.now(),
        };
        set((state) => ({
          records: [newRecord, ...state.records].slice(0, 1000), // Keep last 1000 records
        }));
      },
      getRecordsByCollection: (collectionId) => {
        return get().records.filter((r) => r.collectionId === collectionId);
      },
      getRecordsByItem: (itemId) => {
        return get().records.filter((r) => r.itemId === itemId);
      },
      getRecentRecords: (limit = 50) => {
        return get().records.slice(0, limit);
      },
      clearHistory: () => set({ records: [] }),
      deleteRecord: (id) => {
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        }));
      },
    }),
    {
      name: 'my-library-history',
    }
  )
);

// Helper function to log actions
export function logAction(
  addRecord: (record: Omit<HistoryRecord, 'id' | 'timestamp'>) => void,
  actionType: HistoryActionType,
  itemId: string,
  collectionId: string,
  itemName: string,
  previousValue?: any,
  newValue?: any,
  fieldName?: string
) {
  addRecord({
    actionType,
    itemId,
    collectionId,
    itemName,
    previousValue,
    newValue,
    fieldName,
  });
}
