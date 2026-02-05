'use client';

import { useState, useMemo } from 'react';
import { FiChevronLeft, FiChevronRight, FiCheck, FiX, FiCircle } from 'react-icons/fi';
import Header from '@/components/layout/Header';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui';
import useStore from '@/store/useStore';
import {
  formatDate,
  formatDisplayDate,
  getMonthDays,
  addDaysToDate,
  DAY_NAMES,
  SHORT_DAY_NAMES,
} from '@/utils/dates';
import {
  startOfMonth,
  endOfMonth,
  addMonths,
  subMonths,
  format,
  isSameMonth,
  isSameDay,
  getDay,
} from 'date-fns';

export default function CalendarPage() {
  const {
    habits,
    habitLogs,
    tasks,
    workoutSessions,
    setCurrentDate,
  } = useStore();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const todayStr = formatDate(new Date());

  // Get calendar days
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const startDay = getDay(monthStart);

    // Adjust for Monday start (0 = Monday, 6 = Sunday)
    const adjustedStartDay = startDay === 0 ? 6 : startDay - 1;

    const days = [];

    // Add empty days for padding
    for (let i = 0; i < adjustedStartDay; i++) {
      days.push(null);
    }

    // Add month days
    const monthDays = getMonthDays(currentMonth);
    monthDays.forEach((day) => {
      days.push(day);
    });

    return days;
  }, [currentMonth]);

  // Get data for selected date
  const selectedDateStr = formatDate(selectedDate);
  const selectedDayData = useMemo(() => {
    const dayLogs = habitLogs.filter((l) => l.date === selectedDateStr);
    const dayTasks = tasks.filter((t) => {
      if (t.dueDate) {
        return t.dueDate.split('T')[0] === selectedDateStr;
      }
      if (t.completedAt) {
        return t.completedAt.split('T')[0] === selectedDateStr;
      }
      return false;
    });
    const dayWorkout = workoutSessions.find((s) => s.date === selectedDateStr);

    // Calculate habit stats
    const activeHabits = habits.filter((h) => h.isActive !== false);
    const completed = dayLogs.filter((l) => l.status === 'completed').length;
    const partial = dayLogs.filter((l) => l.status === 'partial').length;

    return {
      habits: {
        total: activeHabits.length,
        completed,
        partial,
        logs: dayLogs,
      },
      tasks: dayTasks,
      workout: dayWorkout,
    };
  }, [selectedDateStr, habits, habitLogs, tasks, workoutSessions]);

  // Get day status for calendar
  const getDayStatus = (date) => {
    if (!date) return null;
    const dateStr = formatDate(date);

    const dayLogs = habitLogs.filter((l) => l.date === dateStr);
    const activeHabits = habits.filter((h) => h.isActive !== false);
    const dayWorkout = workoutSessions.find((s) => s.date === dateStr);
    const dayTasks = tasks.filter((t) => {
      if (!t.dueDate) return false;
      return t.dueDate.split('T')[0] === dateStr;
    });

    // Calculate habit completion
    const totalPossible = activeHabits.reduce((acc, h) => acc + h.maxPoints, 0);
    const totalEarned = dayLogs.reduce((acc, l) => acc + (l.pointsEarned || 0), 0);
    const percentage = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;

    return {
      habitPercentage: percentage,
      hasWorkout: dayWorkout?.status === 'completed',
      missedWorkout: dayWorkout?.status === 'missed',
      hasTasks: dayTasks.length > 0,
      completedTasks: dayTasks.filter((t) => t.isCompleted).length,
      totalTasks: dayTasks.length,
    };
  };

  const handlePrevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleSelectDate = (date) => {
    setSelectedDate(date);
    setCurrentDate(formatDate(date));
  };

  return (
    <>
      <Header title="Calendar" showDate={false} />
      <PageContainer>
        {/* Month Navigation */}
        <Card className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handlePrevMonth}
              className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <FiChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <button
              onClick={handleNextMonth}
              className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <FiChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {SHORT_DAY_NAMES.slice(1).concat(SHORT_DAY_NAMES[0]).map((day) => (
              <div
                key={day}
                className="text-center text-xs font-medium text-gray-500 py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const dateStr = formatDate(day);
              const isToday = dateStr === todayStr;
              const isSelected = isSameDay(day, selectedDate);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const status = getDayStatus(day);

              return (
                <button
                  key={dateStr}
                  onClick={() => handleSelectDate(day)}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center p-1 transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : isToday
                      ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                      : isCurrentMonth
                      ? 'hover:bg-gray-100 dark:hover:bg-gray-700'
                      : 'text-gray-400'
                  }`}
                >
                  <span className="text-sm font-medium">{day.getDate()}</span>
                  {status && (
                    <div className="flex gap-0.5 mt-0.5">
                      {status.habitPercentage >= 80 && (
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      )}
                      {status.habitPercentage > 0 && status.habitPercentage < 80 && (
                        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                      )}
                      {status.hasWorkout && (
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      )}
                      {status.missedWorkout && (
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs text-gray-500">Good day</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              <span className="text-xs text-gray-500">Partial</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="text-xs text-gray-500">Workout</span>
            </div>
          </div>
        </Card>

        {/* Selected Day Details */}
        <Card>
          <CardTitle>
            {isSameDay(selectedDate, new Date())
              ? 'Today'
              : formatDisplayDate(selectedDate)}
          </CardTitle>

          {/* Habits Summary */}
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Habits
              </span>
              <span className="text-sm text-gray-500">
                {selectedDayData.habits.completed}/{selectedDayData.habits.total}
              </span>
            </div>
            <div className="flex gap-2">
              <Badge variant="success" size="sm">
                {selectedDayData.habits.completed} completed
              </Badge>
              {selectedDayData.habits.partial > 0 && (
                <Badge variant="warning" size="sm">
                  {selectedDayData.habits.partial} partial
                </Badge>
              )}
            </div>
          </div>

          {/* Workout */}
          {selectedDayData.workout && (
            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Workout
                </span>
                <Badge
                  variant={
                    selectedDayData.workout.status === 'completed'
                      ? 'success'
                      : 'danger'
                  }
                  size="sm"
                >
                  {selectedDayData.workout.status}
                </Badge>
              </div>
              {selectedDayData.workout.totalWeight > 0 && (
                <p className="text-sm text-gray-500 mt-1">
                  {selectedDayData.workout.totalWeight.toLocaleString()} kg lifted
                </p>
              )}
            </div>
          )}

          {/* Tasks */}
          {selectedDayData.tasks.length > 0 && (
            <div className="mt-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Tasks ({selectedDayData.tasks.filter((t) => t.isCompleted).length}/
                {selectedDayData.tasks.length})
              </span>
              <div className="mt-2 space-y-2">
                {selectedDayData.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                  >
                    {task.isCompleted ? (
                      <FiCheck className="w-4 h-4 text-green-500" />
                    ) : (
                      <FiCircle className="w-4 h-4 text-gray-400" />
                    )}
                    <span
                      className={`text-sm flex-1 ${
                        task.isCompleted
                          ? 'line-through text-gray-400'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {selectedDayData.habits.total === 0 &&
            selectedDayData.tasks.length === 0 &&
            !selectedDayData.workout && (
              <p className="mt-4 text-center text-gray-500 py-4">
                No activities recorded for this day
              </p>
            )}
        </Card>
      </PageContainer>
    </>
  );
}
