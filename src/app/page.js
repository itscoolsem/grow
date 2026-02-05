'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FiCheckSquare,
  FiActivity,
  FiList,
  FiTrendingUp,
  FiPlus,
  FiChevronRight,
} from 'react-icons/fi';
import Header from '@/components/layout/Header';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardTitle } from '@/components/ui/Card';
import ProgressRing from '@/components/ui/ProgressRing';
import Badge from '@/components/ui/Badge';
import useStore from '@/store/useStore';
import { formatDate, formatDisplayDate } from '@/utils/dates';

export default function HomePage() {
  const {
    habits,
    habitLogs,
    tasks,
    workoutSessions,
  } = useStore();

  const todayStr = formatDate(new Date());

  // Calculate today's habit stats
  const activeHabits = habits.filter((h) => h.isActive !== false);
  const todayLogs = habitLogs.filter((log) => log.date === todayStr);
  const habitStats = {
    total: activeHabits.length,
    completed: todayLogs.filter((l) => l.status === 'completed').length,
    partial: todayLogs.filter((l) => l.status === 'partial').length,
    totalPoints: activeHabits.reduce((acc, h) => acc + (h.maxPoints || 1), 0),
    earnedPoints: todayLogs.reduce((acc, l) => acc + (l.pointsEarned || 0), 0),
  };
  habitStats.percentage = habitStats.totalPoints > 0
    ? (habitStats.earnedPoints / habitStats.totalPoints) * 100
    : 0;

  // Calculate task stats
  const pendingTasks = tasks.filter((t) => !t.isCompleted);
  const todayTasks = pendingTasks.filter((t) => {
    if (!t.dueDate) return false;
    return t.dueDate.split('T')[0] === todayStr;
  });

  // Get today's workout
  const todayWorkout = workoutSessions.find((s) => s.date === todayStr);

  return (
    <>
      <Header title="Grow" />
      <PageContainer>
        {/* Greeting */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {getGreeting()}
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            {formatDisplayDate(new Date())}
          </p>
        </div>

        {/* Today's Overview */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {/* Habits Card */}
          <Link href="/habits">
            <Card hoverable className="h-full">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
                  <FiCheckSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <FiChevronRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                Habits
              </h3>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {habitStats.completed}/{habitStats.total}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {habitStats.earnedPoints} points earned
              </p>
            </Card>
          </Link>

          {/* Tasks Card */}
          <Link href="/tasks">
            <Card hoverable className="h-full">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                  <FiList className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <FiChevronRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                Tasks
              </h3>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {todayTasks.length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                due today
              </p>
            </Card>
          </Link>

          {/* Workout Card */}
          <Link href="/workouts">
            <Card hoverable className="h-full">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                  <FiActivity className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <FiChevronRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                Workout
              </h3>
              <Badge
                variant={todayWorkout?.status === 'completed' ? 'success' : 'default'}
                size="sm"
              >
                {todayWorkout?.status || 'Not started'}
              </Badge>
            </Card>
          </Link>

          {/* Analytics Card */}
          <Link href="/analytics">
            <Card hoverable className="h-full">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  <FiTrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <FiChevronRight className="w-5 h-5 text-gray-400" />
              </div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                Analytics
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                View your progress
              </p>
            </Card>
          </Link>
        </div>

        {/* Daily Progress Ring */}
        <Card className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Today&apos;s Progress</CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {habitStats.completed} of {habitStats.total} habits completed
              </p>
              <p className="text-lg font-semibold text-indigo-600 dark:text-indigo-400 mt-2">
                {habitStats.earnedPoints} / {habitStats.totalPoints} points
              </p>
            </div>
            <ProgressRing
              progress={habitStats.percentage}
              size={80}
              strokeWidth={8}
              color={
                habitStats.percentage >= 80
                  ? '#22c55e'
                  : habitStats.percentage >= 50
                  ? '#eab308'
                  : '#6366f1'
              }
            />
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Quick Actions
          </h3>
          <div className="flex gap-2 flex-wrap">
            <Link href="/habits/new">
              <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full text-sm font-medium hover:bg-indigo-700">
                <FiPlus className="w-4 h-4" />
                New Habit
              </button>
            </Link>
            <Link href="/tasks/new">
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600">
                <FiPlus className="w-4 h-4" />
                New Task
              </button>
            </Link>
            <Link href="/workouts/log">
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600">
                <FiActivity className="w-4 h-4" />
                Log Workout
              </button>
            </Link>
          </div>
        </div>

        {/* Pending Tasks Preview */}
        {todayTasks.length > 0 && (
          <Card className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <CardTitle>Due Today</CardTitle>
              <Link
                href="/tasks"
                className="text-sm text-indigo-600 dark:text-indigo-400"
              >
                View all
              </Link>
            </div>
            <div className="space-y-2">
              {todayTasks.slice(0, 3).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                >
                  <div className="w-2 h-2 rounded-full bg-orange-500" />
                  <span className="flex-1 text-sm text-gray-700 dark:text-gray-300 truncate">
                    {task.title}
                  </span>
                  {task.dueTime && (
                    <span className="text-xs text-gray-500">{task.dueTime}</span>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </PageContainer>
    </>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning!';
  if (hour < 17) return 'Good afternoon!';
  return 'Good evening!';
}
