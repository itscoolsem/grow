'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set, get) => ({
      // App State
      isOnline: true,
      setIsOnline: (status) => set({ isOnline: status }),

      // Current date for navigation
      currentDate: new Date().toISOString().split('T')[0],
      setCurrentDate: (date) => set({ currentDate: date }),

      // Categories
      categories: [],
      setCategories: (categories) => set({ categories }),
      addCategory: (category) =>
        set((state) => ({ categories: [...state.categories, category] })),
      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),
      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        })),

      // Habits
      habits: [],
      setHabits: (habits) => set({ habits }),
      addHabit: (habit) =>
        set((state) => ({ habits: [...state.habits, habit] })),
      updateHabit: (id, updates) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, ...updates } : h
          ),
        })),
      deleteHabit: (id) =>
        set((state) => ({
          habits: state.habits.filter((h) => h.id !== id),
        })),

      // Habit Logs
      habitLogs: [],
      setHabitLogs: (logs) => set({ habitLogs: logs }),
      addHabitLog: (log) =>
        set((state) => ({ habitLogs: [...state.habitLogs, log] })),
      updateHabitLog: (id, updates) =>
        set((state) => ({
          habitLogs: state.habitLogs.map((l) =>
            l.id === id ? { ...l, ...updates } : l
          ),
        })),
      upsertHabitLog: (log) =>
        set((state) => {
          const existingIndex = state.habitLogs.findIndex(
            (l) => l.habitId === log.habitId && l.date === log.date
          );
          if (existingIndex >= 0) {
            const newLogs = [...state.habitLogs];
            newLogs[existingIndex] = { ...newLogs[existingIndex], ...log };
            return { habitLogs: newLogs };
          }
          return { habitLogs: [...state.habitLogs, log] };
        }),

      // Tasks
      tasks: [],
      setTasks: (tasks) => set({ tasks }),
      addTask: (task) =>
        set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),
      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),

      // Workout Sessions
      workoutSessions: [],
      setWorkoutSessions: (sessions) => set({ workoutSessions: sessions }),
      addWorkoutSession: (session) =>
        set((state) => ({
          workoutSessions: [...state.workoutSessions, session],
        })),
      updateWorkoutSession: (id, updates) =>
        set((state) => ({
          workoutSessions: state.workoutSessions.map((s) =>
            s.id === id ? { ...s, ...updates } : s
          ),
        })),

      // Exercises
      exercises: [],
      setExercises: (exercises) => set({ exercises }),
      addExercise: (exercise) =>
        set((state) => ({ exercises: [...state.exercises, exercise] })),

      // Gym Schedule
      gymSchedule: [],
      setGymSchedule: (schedule) => set({ gymSchedule: schedule }),

      // Settings
      settings: {
        weightUnit: 'kg',
        theme: 'system',
        weekStartsOn: 1,
        notificationsEnabled: true,
      },
      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),

      // UI State
      selectedCategories: [],
      setSelectedCategories: (categories) => set({ selectedCategories: categories }),
      toggleCategorySelection: (categoryId) =>
        set((state) => {
          const exists = state.selectedCategories.includes(categoryId);
          return {
            selectedCategories: exists
              ? state.selectedCategories.filter((id) => id !== categoryId)
              : [...state.selectedCategories, categoryId],
          };
        }),

      // Date range for analytics
      analyticsDateRange: {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0],
      },
      setAnalyticsDateRange: (range) => set({ analyticsDateRange: range }),

      // Sync status
      pendingSyncCount: 0,
      setPendingSyncCount: (count) => set({ pendingSyncCount: count }),
      lastSyncTime: null,
      setLastSyncTime: (time) => set({ lastSyncTime: time }),
    }),
    {
      name: 'grow-habits-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        categories: state.categories,
        habits: state.habits,
        habitLogs: state.habitLogs,
        tasks: state.tasks,
        exercises: state.exercises,
        gymSchedule: state.gymSchedule,
        settings: state.settings,
        lastSyncTime: state.lastSyncTime,
      }),
    }
  )
);

export default useStore;
