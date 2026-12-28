import { create } from 'zustand';

interface TutorStore {
  search: string;
  setSearch: (search: string) => void;

  bookedIds: number[];
  setBookedIds: (ids: number[]) => void;

  checkedInIds: number[];
  setCheckedInIds: (ids: number[]) => void;
}

export const useTutorStore = create<TutorStore>((set) => ({
  search: '',
  setSearch: (search) => set({ search }),

  bookedIds: [],
  setBookedIds: (ids) => set({ bookedIds: ids }),

  checkedInIds: [],
  setCheckedInIds: (ids) => set({ checkedInIds: ids }),
}));
