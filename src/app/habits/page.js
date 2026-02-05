'use client';

import { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiFilter, FiFolder } from 'react-icons/fi';
import Header from '@/components/layout/Header';
import PageContainer from '@/components/layout/PageContainer';
import { Button, Modal, EmptyState } from '@/components/ui';
import HabitCard from '@/components/habits/HabitCard';
import HabitForm from '@/components/habits/HabitForm';
import CategoryForm from '@/components/habits/CategoryForm';
import DailyProgress from '@/components/habits/DailyProgress';
import useStore from '@/store/useStore';
import { useAPI } from '@/hooks/useFetch';
import { formatDate } from '@/utils/dates';
import { generateId } from '@/utils/helpers';

export default function HabitsPage() {
  const {
    habits,
    setHabits,
    addHabit,
    updateHabit,
    deleteHabit,
    habitLogs,
    upsertHabitLog,
    categories,
    setCategories,
    addCategory,
    currentDate,
  } = useStore();

  const { post, put, del, loading } = useAPI();
  const [showHabitModal, setShowHabitModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const todayStr = formatDate(new Date());
  const todayLogs = habitLogs.filter((log) => log.date === todayStr);

  // Filter habits by category
  const filteredHabits = habits.filter((habit) => {
    if (habit.isActive === false) return false;
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'uncategorized') return !habit.categoryId;
    return habit.categoryId === selectedCategory;
  });

  const handleCreateHabit = async (data) => {
    const newHabit = {
      id: generateId(),
      ...data,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    // Add to local store immediately
    addHabit(newHabit);
    setShowHabitModal(false);

    // Sync with server
    try {
      await post('/api/habits', data);
    } catch (error) {
      console.error('Failed to sync habit:', error);
    }
  };

  const handleUpdateHabit = async (data) => {
    updateHabit(editingHabit.id, data);
    setShowHabitModal(false);
    setEditingHabit(null);

    try {
      await put(`/api/habits/${editingHabit.id}`, data);
    } catch (error) {
      console.error('Failed to sync habit update:', error);
    }
  };

  const handleDeleteHabit = async (habitId) => {
    if (!confirm('Are you sure you want to delete this habit?')) return;

    deleteHabit(habitId);

    try {
      await del(`/api/habits/${habitId}`);
    } catch (error) {
      console.error('Failed to sync habit deletion:', error);
    }
  };

  const handleUpdatePoints = useCallback(
    async (habitId, points) => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;

      const status =
        points >= habit.maxPoints
          ? 'completed'
          : points > 0
          ? 'partial'
          : 'pending';

      const logData = {
        id: generateId(),
        habitId,
        date: todayStr,
        pointsEarned: points,
        status,
      };

      upsertHabitLog(logData);

      try {
        await post('/api/habits/logs', {
          habitId,
          date: todayStr,
          pointsEarned: points,
        });
      } catch (error) {
        console.error('Failed to sync habit log:', error);
      }
    },
    [habits, todayStr, upsertHabitLog, post]
  );

  const handleCreateCategory = async (data) => {
    const newCategory = {
      id: generateId(),
      ...data,
      createdAt: new Date().toISOString(),
    };

    addCategory(newCategory);
    setShowCategoryModal(false);

    try {
      await post('/api/categories', data);
    } catch (error) {
      console.error('Failed to sync category:', error);
    }
  };

  const handleEditHabit = (habit) => {
    setEditingHabit(habit);
    setShowHabitModal(true);
  };

  return (
    <>
      <Header
        title="Habits"
        rightAction={
          <button
            onClick={() => setShowCategoryModal(true)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <FiFolder className="w-5 h-5" />
          </button>
        }
      />
      <PageContainer>
        {/* Daily Progress */}
        <DailyProgress
          date={todayStr}
          habits={filteredHabits}
          logs={todayLogs}
          categories={categories}
        />

        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
                style={
                  selectedCategory === cat.id
                    ? { backgroundColor: cat.color }
                    : {}
                }
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Habits List */}
        {filteredHabits.length > 0 ? (
          <div className="space-y-3">
            {filteredHabits.map((habit) => {
              const log = todayLogs.find((l) => l.habitId === habit.id);
              const category = categories.find((c) => c.id === habit.categoryId);

              return (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  log={log}
                  category={category}
                  onUpdatePoints={handleUpdatePoints}
                  onEdit={handleEditHabit}
                  onDelete={handleDeleteHabit}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={FiPlus}
            title="No habits yet"
            description="Create your first habit to start tracking your progress"
            action={() => setShowHabitModal(true)}
            actionLabel="Create Habit"
          />
        )}

        {/* Floating Action Button */}
        <button
          onClick={() => {
            setEditingHabit(null);
            setShowHabitModal(true);
          }}
          className="fixed bottom-20 right-4 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-transform z-30"
        >
          <FiPlus className="w-6 h-6" />
        </button>

        {/* Habit Modal */}
        <Modal
          isOpen={showHabitModal}
          onClose={() => {
            setShowHabitModal(false);
            setEditingHabit(null);
          }}
          title={editingHabit ? 'Edit Habit' : 'New Habit'}
        >
          <HabitForm
            habit={editingHabit}
            onSubmit={editingHabit ? handleUpdateHabit : handleCreateHabit}
            onCancel={() => {
              setShowHabitModal(false);
              setEditingHabit(null);
            }}
          />
        </Modal>

        {/* Category Modal */}
        <Modal
          isOpen={showCategoryModal}
          onClose={() => setShowCategoryModal(false)}
          title="New Category"
        >
          <CategoryForm
            onSubmit={handleCreateCategory}
            onCancel={() => setShowCategoryModal(false)}
          />
        </Modal>
      </PageContainer>
    </>
  );
}
