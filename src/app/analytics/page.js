'use client';

import { useState, useMemo } from 'react';
import { FiTrendingUp, FiCalendar, FiTarget, FiAward } from 'react-icons/fi';
import Header from '@/components/layout/Header';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardTitle } from '@/components/ui/Card';
import { Button, Badge, Select } from '@/components/ui';
import {
  LineProgressChart,
  BarProgressChart,
  StackedBarChart,
} from '@/components/analytics/ProgressChart';
import useStore from '@/store/useStore';
import {
  formatDate,
  formatDisplayDate,
  getDateRange,
  subtractDaysFromDate,
} from '@/utils/dates';

const TIME_RANGES = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

const CHART_TYPES = [
  { value: 'overview', label: 'Overview' },
  { value: 'habits', label: 'Habits' },
  { value: 'categories', label: 'Categories' },
  { value: 'workouts', label: 'Workouts' },
];

export default function AnalyticsPage() {
  const {
    habits,
    habitLogs,
    categories,
    workoutSessions,
    tasks,
    selectedCategories,
    setSelectedCategories,
    toggleCategorySelection,
  } = useStore();

  const [timeRange, setTimeRange] = useState('30');
  const [chartType, setChartType] = useState('overview');

  const today = new Date();
  const startDate = subtractDaysFromDate(today, parseInt(timeRange));
  const dateRange = getDateRange(startDate, today);

  // Calculate habit stats for date range
  const habitStats = useMemo(() => {
    const activeHabits = habits.filter((h) => h.isActive !== false);

    const dailyData = dateRange.map((date) => {
      const dateStr = formatDate(date);
      const dayLogs = habitLogs.filter((l) => l.date === dateStr);

      const totalPossible = activeHabits.reduce((acc, h) => acc + h.maxPoints, 0);
      const totalEarned = dayLogs.reduce((acc, l) => acc + (l.pointsEarned || 0), 0);
      const completed = dayLogs.filter((l) => l.status === 'completed').length;
      const partial = dayLogs.filter((l) => l.status === 'partial').length;

      return {
        date: dateStr,
        totalPossible,
        totalEarned,
        percentage: totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : 0,
        completed,
        partial,
        missed: activeHabits.length - completed - partial,
      };
    });

    // Summary stats
    const totalPointsEarned = dailyData.reduce((acc, d) => acc + d.totalEarned, 0);
    const totalPointsPossible = dailyData.reduce((acc, d) => acc + d.totalPossible, 0);
    const averageCompletion = totalPointsPossible > 0
      ? Math.round((totalPointsEarned / totalPointsPossible) * 100)
      : 0;
    const bestDay = dailyData.reduce(
      (best, day) => (day.percentage > best.percentage ? day : best),
      dailyData[0] || { percentage: 0 }
    );

    return {
      dailyData,
      totalPointsEarned,
      totalPointsPossible,
      averageCompletion,
      bestDay,
    };
  }, [habits, habitLogs, dateRange]);

  // Calculate category stats
  const categoryStats = useMemo(() => {
    const stats = {};

    habits.forEach((habit) => {
      const catId = habit.categoryId || 'uncategorized';
      const category = categories.find((c) => c.id === catId);

      if (!stats[catId]) {
        stats[catId] = {
          id: catId,
          name: category?.name || 'Uncategorized',
          color: category?.color || '#6b7280',
          totalPossible: 0,
          totalEarned: 0,
          habits: [],
        };
      }

      stats[catId].habits.push(habit);
      stats[catId].totalPossible += habit.maxPoints * dateRange.length;

      const habitLgsForRange = habitLogs.filter(
        (l) =>
          l.habitId === habit.id &&
          dateRange.some((d) => formatDate(d) === l.date)
      );
      stats[catId].totalEarned += habitLgsForRange.reduce(
        (acc, l) => acc + (l.pointsEarned || 0),
        0
      );
    });

    return Object.values(stats).map((s) => ({
      ...s,
      percentage: s.totalPossible > 0 ? Math.round((s.totalEarned / s.totalPossible) * 100) : 0,
    }));
  }, [habits, habitLogs, categories, dateRange]);

  // Calculate workout stats
  const workoutStats = useMemo(() => {
    const sessionsInRange = workoutSessions.filter((s) =>
      dateRange.some((d) => formatDate(d) === s.date)
    );

    const completed = sessionsInRange.filter((s) => s.status === 'completed').length;
    const missed = sessionsInRange.filter((s) => s.status === 'missed').length;
    const totalWeight = sessionsInRange.reduce((acc, s) => acc + (s.totalWeight || 0), 0);

    const dailyData = dateRange.map((date) => {
      const dateStr = formatDate(date);
      const session = workoutSessions.find((s) => s.date === dateStr);
      return {
        date: dateStr,
        completed: session?.status === 'completed' ? 1 : 0,
        weight: session?.totalWeight || 0,
      };
    });

    return {
      completed,
      missed,
      totalWeight,
      dailyData,
      completionRate: sessionsInRange.length > 0
        ? Math.round((completed / sessionsInRange.length) * 100)
        : 0,
    };
  }, [workoutSessions, dateRange]);

  // Data for stacked chart
  const stackedHabitData = habitStats.dailyData.map((d) => ({
    date: d.date,
    completed: d.completed,
    partial: d.partial,
    missed: d.missed,
  }));

  return (
    <>
      <Header title="Analytics" />
      <PageContainer>
        {/* Time Range Selector */}
        <div className="flex gap-2 mb-4">
          <Select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            options={TIME_RANGES}
            className="flex-1"
          />
          <Select
            value={chartType}
            onChange={(e) => setChartType(e.target.value)}
            options={CHART_TYPES}
            className="flex-1"
          />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card padding="sm">
            <div className="flex items-center gap-2 text-indigo-600 mb-1">
              <FiTarget className="w-4 h-4" />
              <span className="text-xs font-medium">Avg Completion</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {habitStats.averageCompletion}%
            </div>
          </Card>

          <Card padding="sm">
            <div className="flex items-center gap-2 text-green-600 mb-1">
              <FiAward className="w-4 h-4" />
              <span className="text-xs font-medium">Points Earned</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {habitStats.totalPointsEarned}
            </div>
          </Card>

          <Card padding="sm">
            <div className="flex items-center gap-2 text-orange-600 mb-1">
              <FiTrendingUp className="w-4 h-4" />
              <span className="text-xs font-medium">Best Day</span>
            </div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {habitStats.bestDay?.percentage || 0}%
            </div>
            <div className="text-xs text-gray-500">
              {habitStats.bestDay?.date
                ? formatDisplayDate(habitStats.bestDay.date)
                : '-'}
            </div>
          </Card>

          <Card padding="sm">
            <div className="flex items-center gap-2 text-purple-600 mb-1">
              <FiCalendar className="w-4 h-4" />
              <span className="text-xs font-medium">Workouts</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {workoutStats.completed}
            </div>
            <div className="text-xs text-gray-500">
              completed this period
            </div>
          </Card>
        </div>

        {/* Charts */}
        {chartType === 'overview' && (
          <>
            <Card className="mb-4">
              <CardTitle>Daily Completion Rate</CardTitle>
              <LineProgressChart
                data={habitStats.dailyData}
                dataKey="percentage"
                color="#6366f1"
              />
            </Card>

            <Card className="mb-4">
              <CardTitle>Habit Status Breakdown</CardTitle>
              <StackedBarChart
                data={stackedHabitData}
                bars={[
                  { dataKey: 'completed', name: 'Completed', color: '#22c55e' },
                  { dataKey: 'partial', name: 'Partial', color: '#eab308' },
                  { dataKey: 'missed', name: 'Missed', color: '#ef4444' },
                ]}
              />
            </Card>
          </>
        )}

        {chartType === 'habits' && (
          <>
            <Card className="mb-4">
              <CardTitle>Points Earned Per Day</CardTitle>
              <BarProgressChart
                data={habitStats.dailyData}
                dataKey="totalEarned"
                color="#6366f1"
              />
            </Card>

            {/* Individual Habit Performance */}
            <Card>
              <CardTitle>Habit Performance</CardTitle>
              <div className="space-y-3 mt-4">
                {habits
                  .filter((h) => h.isActive !== false)
                  .map((habit) => {
                    const habitLogsInRange = habitLogs.filter(
                      (l) =>
                        l.habitId === habit.id &&
                        dateRange.some((d) => formatDate(d) === l.date)
                    );
                    const totalEarned = habitLogsInRange.reduce(
                      (acc, l) => acc + (l.pointsEarned || 0),
                      0
                    );
                    const totalPossible = habit.maxPoints * dateRange.length;
                    const percentage = totalPossible > 0
                      ? Math.round((totalEarned / totalPossible) * 100)
                      : 0;

                    return (
                      <div key={habit.id} className="flex items-center gap-3">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              {habit.name}
                            </span>
                            <span className="text-sm text-gray-500">{percentage}%</span>
                          </div>
                          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-600 rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </Card>
          </>
        )}

        {chartType === 'categories' && (
          <Card>
            <CardTitle>Category Performance</CardTitle>
            <div className="space-y-4 mt-4">
              {categoryStats.map((cat) => (
                <div key={cat.id}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {cat.name}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {cat.totalEarned}/{cat.totalPossible} pts ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${cat.percentage}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {chartType === 'workouts' && (
          <>
            <Card className="mb-4">
              <CardTitle>Workout Summary</CardTitle>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">
                    {workoutStats.completed}
                  </div>
                  <div className="text-sm text-green-600">Completed</div>
                </div>
                <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div className="text-3xl font-bold text-red-600">
                    {workoutStats.missed}
                  </div>
                  <div className="text-sm text-red-600">Missed</div>
                </div>
              </div>
            </Card>

            <Card>
              <CardTitle>Total Weight Lifted</CardTitle>
              <BarProgressChart
                data={workoutStats.dailyData}
                dataKey="weight"
                color="#22c55e"
              />
              <div className="text-center mt-4">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {workoutStats.totalWeight.toLocaleString()}
                </span>
                <span className="text-gray-500 ml-1">kg total</span>
              </div>
            </Card>
          </>
        )}
      </PageContainer>
    </>
  );
}
