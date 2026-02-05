// Database utility functions
import { openDB } from 'idb';

const DB_NAME = 'grow-habits-offline';
const DB_VERSION = 1;

// Initialize IndexedDB for offline support
export async function initOfflineDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Habits store
      if (!db.objectStoreNames.contains('habits')) {
        const habitsStore = db.createObjectStore('habits', { keyPath: 'id' });
        habitsStore.createIndex('categoryId', 'categoryId');
      }

      // Habit logs store
      if (!db.objectStoreNames.contains('habitLogs')) {
        const logsStore = db.createObjectStore('habitLogs', { keyPath: 'id' });
        logsStore.createIndex('habitId', 'habitId');
        logsStore.createIndex('date', 'date');
      }

      // Categories store
      if (!db.objectStoreNames.contains('categories')) {
        db.createObjectStore('categories', { keyPath: 'id' });
      }

      // Tasks store
      if (!db.objectStoreNames.contains('tasks')) {
        const tasksStore = db.createObjectStore('tasks', { keyPath: 'id' });
        tasksStore.createIndex('categoryId', 'categoryId');
        tasksStore.createIndex('dueDate', 'dueDate');
      }

      // Workout sessions store
      if (!db.objectStoreNames.contains('workoutSessions')) {
        const workoutsStore = db.createObjectStore('workoutSessions', { keyPath: 'id' });
        workoutsStore.createIndex('date', 'date');
      }

      // Exercises store
      if (!db.objectStoreNames.contains('exercises')) {
        db.createObjectStore('exercises', { keyPath: 'id' });
      }

      // Pending sync store (for offline changes)
      if (!db.objectStoreNames.contains('pendingSync')) {
        const syncStore = db.createObjectStore('pendingSync', { keyPath: 'id', autoIncrement: true });
        syncStore.createIndex('type', 'type');
        syncStore.createIndex('timestamp', 'timestamp');
      }
    },
  });
}

// Generic offline storage operations
export async function saveOffline(storeName, data) {
  const db = await initOfflineDB();
  await db.put(storeName, data);
}

export async function getOffline(storeName, id) {
  const db = await initOfflineDB();
  return db.get(storeName, id);
}

export async function getAllOffline(storeName) {
  const db = await initOfflineDB();
  return db.getAll(storeName);
}

export async function deleteOffline(storeName, id) {
  const db = await initOfflineDB();
  await db.delete(storeName, id);
}

// Add to pending sync queue
export async function addToPendingSync(type, action, data) {
  const db = await initOfflineDB();
  await db.add('pendingSync', {
    type,
    action,
    data,
    timestamp: new Date().toISOString(),
  });
}

// Get all pending sync items
export async function getPendingSync() {
  const db = await initOfflineDB();
  return db.getAll('pendingSync');
}

// Clear pending sync after successful sync
export async function clearPendingSync(ids) {
  const db = await initOfflineDB();
  const tx = db.transaction('pendingSync', 'readwrite');
  await Promise.all(ids.map(id => tx.store.delete(id)));
  await tx.done;
}
