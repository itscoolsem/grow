'use client';

import { useState } from 'react';
import {
  FiDownload,
  FiUpload,
  FiTrash2,
  FiMoon,
  FiSun,
  FiDatabase,
  FiBell,
  FiGlobe,
} from 'react-icons/fi';
import Header from '@/components/layout/Header';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardTitle } from '@/components/ui/Card';
import { Button, Select, Modal } from '@/components/ui';
import useStore from '@/store/useStore';
import { exportToJSON, exportToCSV } from '@/utils/helpers';
import { formatDate } from '@/utils/dates';

const THEME_OPTIONS = [
  { value: 'system', label: 'System Default' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const WEIGHT_UNIT_OPTIONS = [
  { value: 'kg', label: 'Kilograms (kg)' },
  { value: 'lbs', label: 'Pounds (lbs)' },
];

const WEEK_START_OPTIONS = [
  { value: '0', label: 'Sunday' },
  { value: '1', label: 'Monday' },
];

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    habits,
    habitLogs,
    categories,
    tasks,
    workoutSessions,
    exercises,
    setHabits,
    setHabitLogs,
    setCategories,
    setTasks,
    setWorkoutSessions,
    setExercises,
  } = useStore();

  const [showClearModal, setShowClearModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importData, setImportData] = useState(null);

  const handleExportJSON = () => {
    const data = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      habits,
      habitLogs,
      categories,
      tasks,
      workoutSessions,
      exercises,
      settings,
    };
    exportToJSON(data, `grow-backup-${formatDate(new Date())}`);
  };

  const handleExportCSV = () => {
    // Export habits
    if (habits.length > 0) {
      exportToCSV(
        habits,
        `habits-${formatDate(new Date())}`,
        ['id', 'name', 'description', 'maxPoints', 'categoryId', 'createdAt']
      );
    }

    // Export habit logs
    if (habitLogs.length > 0) {
      exportToCSV(
        habitLogs,
        `habit-logs-${formatDate(new Date())}`,
        ['id', 'habitId', 'date', 'pointsEarned', 'status']
      );
    }

    // Export tasks
    if (tasks.length > 0) {
      exportToCSV(
        tasks,
        `tasks-${formatDate(new Date())}`,
        ['id', 'title', 'description', 'priority', 'dueDate', 'isCompleted', 'completedAt']
      );
    }
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result);
        setImportData(data);
        setShowImportModal(true);
      } catch (error) {
        alert('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmImport = () => {
    if (!importData) return;

    if (importData.habits) setHabits(importData.habits);
    if (importData.habitLogs) setHabitLogs(importData.habitLogs);
    if (importData.categories) setCategories(importData.categories);
    if (importData.tasks) setTasks(importData.tasks);
    if (importData.workoutSessions) setWorkoutSessions(importData.workoutSessions);
    if (importData.exercises) setExercises(importData.exercises);
    if (importData.settings) updateSettings(importData.settings);

    setShowImportModal(false);
    setImportData(null);
    alert('Data imported successfully!');
  };

  const handleClearAllData = () => {
    setHabits([]);
    setHabitLogs([]);
    setCategories([]);
    setTasks([]);
    setWorkoutSessions([]);
    setExercises([]);
    setShowClearModal(false);
    alert('All data has been cleared.');
  };

  return (
    <>
      <Header title="Settings" showDate={false} />
      <PageContainer>
        {/* Appearance */}
        <Card className="mb-4">
          <CardTitle>Appearance</CardTitle>
          <div className="space-y-4 mt-4">
            <Select
              label="Theme"
              value={settings.theme}
              onChange={(e) => updateSettings({ theme: e.target.value })}
              options={THEME_OPTIONS}
            />
          </div>
        </Card>

        {/* Units & Preferences */}
        <Card className="mb-4">
          <CardTitle>Preferences</CardTitle>
          <div className="space-y-4 mt-4">
            <Select
              label="Weight Unit"
              value={settings.weightUnit}
              onChange={(e) => updateSettings({ weightUnit: e.target.value })}
              options={WEIGHT_UNIT_OPTIONS}
            />
            <Select
              label="Week Starts On"
              value={String(settings.weekStartsOn)}
              onChange={(e) =>
                updateSettings({ weekStartsOn: parseInt(e.target.value) })
              }
              options={WEEK_START_OPTIONS}
            />
          </div>
        </Card>

        {/* Data Management */}
        <Card className="mb-4">
          <CardTitle>Data Management</CardTitle>
          <div className="space-y-3 mt-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300">
                  Habits
                </p>
                <p className="text-sm text-gray-500">{habits.length} items</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300">
                  Tasks
                </p>
                <p className="text-sm text-gray-500">{tasks.length} items</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300">
                  Workouts
                </p>
                <p className="text-sm text-gray-500">
                  {workoutSessions.length} sessions
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300">
                  Categories
                </p>
                <p className="text-sm text-gray-500">{categories.length} items</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Export / Import */}
        <Card className="mb-4">
          <CardTitle>Backup & Restore</CardTitle>
          <div className="space-y-3 mt-4">
            <Button variant="secondary" fullWidth onClick={handleExportJSON}>
              <FiDownload className="w-4 h-4 mr-2" />
              Export as JSON
            </Button>
            <Button variant="secondary" fullWidth onClick={handleExportCSV}>
              <FiDownload className="w-4 h-4 mr-2" />
              Export as CSV
            </Button>
            <label className="block">
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
              <div className="flex items-center justify-center gap-2 px-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                <FiUpload className="w-4 h-4" />
                Import from JSON
              </div>
            </label>
          </div>
        </Card>

        {/* Danger Zone */}
        <Card className="border-red-200 dark:border-red-800">
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
          <p className="text-sm text-gray-500 mt-2 mb-4">
            This action cannot be undone. All your data will be permanently
            deleted.
          </p>
          <Button
            variant="danger"
            fullWidth
            onClick={() => setShowClearModal(true)}
          >
            <FiTrash2 className="w-4 h-4 mr-2" />
            Clear All Data
          </Button>
        </Card>

        {/* App Info */}
        <div className="text-center text-sm text-gray-500 mt-6 pb-4">
          <p>Grow - Habit Tracker</p>
          <p>Version 1.0.0</p>
        </div>

        {/* Clear Data Modal */}
        <Modal
          isOpen={showClearModal}
          onClose={() => setShowClearModal(false)}
          title="Clear All Data"
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowClearModal(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleClearAllData}>
                Clear All
              </Button>
            </>
          }
        >
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to delete all your data? This action cannot be
            undone. Consider exporting your data first.
          </p>
        </Modal>

        {/* Import Modal */}
        <Modal
          isOpen={showImportModal}
          onClose={() => {
            setShowImportModal(false);
            setImportData(null);
          }}
          title="Import Data"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowImportModal(false);
                  setImportData(null);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleConfirmImport}>Import</Button>
            </>
          }
        >
          {importData && (
            <div className="space-y-2">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                The following data will be imported (existing data will be
                replaced):
              </p>
              {importData.habits && (
                <p className="text-sm">
                  - {importData.habits.length} habits
                </p>
              )}
              {importData.habitLogs && (
                <p className="text-sm">
                  - {importData.habitLogs.length} habit logs
                </p>
              )}
              {importData.categories && (
                <p className="text-sm">
                  - {importData.categories.length} categories
                </p>
              )}
              {importData.tasks && (
                <p className="text-sm">- {importData.tasks.length} tasks</p>
              )}
              {importData.workoutSessions && (
                <p className="text-sm">
                  - {importData.workoutSessions.length} workout sessions
                </p>
              )}
              {importData.exercises && (
                <p className="text-sm">
                  - {importData.exercises.length} exercises
                </p>
              )}
            </div>
          )}
        </Modal>
      </PageContainer>
    </>
  );
}
