// store/useStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set) => ({
      // Auth state
      userId: null,
      setUserId: (userId) => set({ userId }),
      clearUserId: () => set({ userId: null }),
      
      // Your existing state
      subjects: [],
      setSubjects: (subjects) => set({ subjects }),
      sessions: [],
      setSessions: (sessions) => set({ sessions }),
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({ 
        userId: state.userId, // Only persist userId
      }),
    }
  )
);

export default useStore;