import { v4 as uuidv4 } from 'uuid';

export const generateId = () => uuidv4();

export const calculatePointsPercentage = (earned, max) => {
  if (max === 0) return 0;
  return Math.round((earned / max) * 100);
};

export const getStatusFromPoints = (earned, max) => {
  if (earned === 0) return 'missed';
  if (earned >= max) return 'completed';
  return 'partial';
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'completed':
      return 'text-green-500';
    case 'partial':
      return 'text-yellow-500';
    case 'missed':
      return 'text-red-500';
    default:
      return 'text-gray-500';
  }
};

export const getStatusBgColor = (status) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500';
    case 'partial':
      return 'bg-yellow-500';
    case 'missed':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
};

export const getPriorityColor = (priority) => {
  switch (priority) {
    case 'urgent':
      return 'text-red-600 bg-red-50';
    case 'high':
      return 'text-orange-600 bg-orange-50';
    case 'medium':
      return 'text-blue-600 bg-blue-50';
    case 'low':
      return 'text-gray-600 bg-gray-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

export const groupByCategory = (items) => {
  return items.reduce((acc, item) => {
    const categoryId = item.categoryId || 'uncategorized';
    if (!acc[categoryId]) {
      acc[categoryId] = [];
    }
    acc[categoryId].push(item);
    return acc;
  }, {});
};

export const groupByDate = (items, dateField = 'date') => {
  return items.reduce((acc, item) => {
    const date = item[dateField]?.split('T')[0] || 'unknown';
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(item);
    return acc;
  }, {});
};

export const sortByDate = (items, dateField = 'date', ascending = false) => {
  return [...items].sort((a, b) => {
    const dateA = new Date(a[dateField]);
    const dateB = new Date(b[dateField]);
    return ascending ? dateA - dateB : dateB - dateA;
  });
};

export const filterByDateRange = (items, startDate, endDate, dateField = 'date') => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return items.filter((item) => {
    const itemDate = new Date(item[dateField]);
    return itemDate >= start && itemDate <= end;
  });
};

export const calculateStreak = (logs, habitId) => {
  const habitLogs = logs
    .filter((log) => log.habitId === habitId && log.status === 'completed')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (habitLogs.length === 0) return 0;

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (const log of habitLogs) {
    const logDate = new Date(log.date);
    logDate.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((currentDate - logDate) / (1000 * 60 * 60 * 24));

    if (diffDays === streak) {
      streak++;
    } else if (diffDays > streak) {
      break;
    }
  }

  return streak;
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const formatNumber = (num) => {
  return new Intl.NumberFormat().format(num);
};

export const exportToJSON = (data, filename) => {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportToCSV = (data, filename, headers) => {
  const csvContent = [
    headers.join(','),
    ...data.map((row) => headers.map((header) => JSON.stringify(row[header] || '')).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
