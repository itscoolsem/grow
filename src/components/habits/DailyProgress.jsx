'use client';

import ProgressRing from '@/components/ui/ProgressRing';
import Card from '@/components/ui/Card';
import { formatDisplayDate } from '@/utils/dates';

export default function DailyProgress({ date, habits, logs, categories }) {
  const calculateStats = () => {
    let totalPoints = 0;
    let earnedPoints = 0;
    let completed = 0;
    let partial = 0;
    let missed = 0;

    habits.forEach((habit) => {
      totalPoints += habit.maxPoints;
      const log = logs.find((l) => l.habitId === habit.id);
      const points = log?.pointsEarned || 0;
      earnedPoints += points;

      if (points >= habit.maxPoints) {
        completed++;
      } else if (points > 0) {
        partial++;
      } else {
        missed++;
      }
    });

    return {
      totalPoints,
      earnedPoints,
      completed,
      partial,
      missed,
      percentage: totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0,
    };
  };

  const stats = calculateStats();

  const categoryStats = () => {
    const catStats = {};

    habits.forEach((habit) => {
      const catId = habit.categoryId || 'uncategorized';
      if (!catStats[catId]) {
        catStats[catId] = { total: 0, earned: 0 };
      }
      catStats[catId].total += habit.maxPoints;
      const log = logs.find((l) => l.habitId === habit.id);
      catStats[catId].earned += log?.pointsEarned || 0;
    });

    return Object.entries(catStats).map(([catId, data]) => {
      const category = categories.find((c) => c.id === catId);
      return {
        id: catId,
        name: category?.name || 'Uncategorized',
        color: category?.color || '#6b7280',
        ...data,
        percentage: data.total > 0 ? (data.earned / data.total) * 100 : 0,
      };
    });
  };

  return (
    <Card className="mb-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Daily Progress
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {formatDisplayDate(date)}
          </p>
        </div>
        <ProgressRing
          progress={stats.percentage}
          size={64}
          strokeWidth={6}
          color={stats.percentage >= 80 ? '#22c55e' : stats.percentage >= 50 ? '#eab308' : '#6366f1'}
        />
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
          <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
          <div className="text-xs text-green-600">Completed</div>
        </div>
        <div className="text-center p-2 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
          <div className="text-2xl font-bold text-yellow-600">{stats.partial}</div>
          <div className="text-xs text-yellow-600">Partial</div>
        </div>
        <div className="text-center p-2 rounded-lg bg-gray-100 dark:bg-gray-700">
          <div className="text-2xl font-bold text-gray-600 dark:text-gray-300">{stats.missed}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Pending</div>
        </div>
      </div>

      <div className="text-center py-2 border-t border-gray-200 dark:border-gray-700">
        <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
          {stats.earnedPoints}
        </span>
        <span className="text-gray-500 dark:text-gray-400">
          {' '}/ {stats.totalPoints} points
        </span>
      </div>

      {/* Category breakdown */}
      {categoryStats().length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            By Category
          </h3>
          <div className="space-y-2">
            {categoryStats().map((cat) => (
              <div key={cat.id} className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="flex-1 text-sm text-gray-600 dark:text-gray-400">
                  {cat.name}
                </span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {cat.earned}/{cat.total}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
