'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FiPlus,
  FiCheck,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiCalendar,
} from 'react-icons/fi';
import Header from '@/components/layout/Header';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardTitle, CardContent } from '@/components/ui/Card';
import { Button, Badge, Modal, Textarea, EmptyState } from '@/components/ui';
import useStore from '@/store/useStore';
import { useAPI } from '@/hooks/useFetch';
import {
  formatDate,
  formatDisplayDate,
  formatDayName,
  getWeekDays,
  addDaysToDate,
  subtractDaysFromDate,
  SHORT_DAY_NAMES,
} from '@/utils/dates';
import { generateId } from '@/utils/helpers';

export default function WorkoutsPage() {
  const {
    workoutSessions,
    setWorkoutSessions,
    addWorkoutSession,
    updateWorkoutSession,
    gymSchedule,
    exercises,
  } = useStore();

  const { post, put, loading } = useAPI();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diff);
    return monday;
  });
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [showLogModal, setShowLogModal] = useState(false);
  const [showMissedModal, setShowMissedModal] = useState(false);
  const [missedReason, setMissedReason] = useState('');

  const weekDays = getWeekDays(currentWeekStart, 1);
  const todayStr = formatDate(new Date());

  const selectedSession = workoutSessions.find(
    (s) => s.date === selectedDate
  );

  const handlePrevWeek = () => {
    setCurrentWeekStart(subtractDaysFromDate(currentWeekStart, 7));
  };

  const handleNextWeek = () => {
    setCurrentWeekStart(addDaysToDate(currentWeekStart, 7));
  };

  const handleMarkCompleted = async () => {
    const sessionData = {
      id: selectedSession?.id || generateId(),
      date: selectedDate,
      status: 'completed',
    };

    if (selectedSession) {
      updateWorkoutSession(selectedSession.id, { status: 'completed' });
      try {
        await put(`/api/workouts/${selectedSession.id}`, { status: 'completed' });
      } catch (error) {
        console.error('Failed to sync workout:', error);
      }
    } else {
      addWorkoutSession(sessionData);
      try {
        await post('/api/workouts', sessionData);
      } catch (error) {
        console.error('Failed to sync workout:', error);
      }
    }
  };

  const handleMarkMissed = async () => {
    const sessionData = {
      id: selectedSession?.id || generateId(),
      date: selectedDate,
      status: 'missed',
      missedReason,
    };

    if (selectedSession) {
      updateWorkoutSession(selectedSession.id, {
        status: 'missed',
        missedReason,
      });
      try {
        await put(`/api/workouts/${selectedSession.id}`, {
          status: 'missed',
          missedReason,
        });
      } catch (error) {
        console.error('Failed to sync workout:', error);
      }
    } else {
      addWorkoutSession(sessionData);
      try {
        await post('/api/workouts', sessionData);
      } catch (error) {
        console.error('Failed to sync workout:', error);
      }
    }
    setShowMissedModal(false);
    setMissedReason('');
  };

  const getStatusForDate = (date) => {
    const dateStr = formatDate(date);
    const session = workoutSessions.find((s) => s.date === dateStr);
    return session?.status || null;
  };

  const isRestDay = (date) => {
    const dayOfWeek = date.getDay();
    const schedule = gymSchedule.find((s) => s.dayOfWeek === dayOfWeek);
    return schedule?.isRestDay || dayOfWeek === 0; // Sunday default rest day
  };

  return (
    <>
      <Header title="Workouts" />
      <PageContainer>
        {/* Week Navigation */}
        <Card className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handlePrevWeek}
              className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <FiChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-medium text-gray-900 dark:text-white">
              {formatDisplayDate(currentWeekStart)} -{' '}
              {formatDisplayDate(addDaysToDate(currentWeekStart, 6))}
            </span>
            <button
              onClick={handleNextWeek}
              className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <FiChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Week Days */}
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day, index) => {
              const dateStr = formatDate(day);
              const status = getStatusForDate(day);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;
              const restDay = isRestDay(day);

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`flex flex-col items-center py-2 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : isToday
                      ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <span className="text-xs font-medium mb-1">
                    {SHORT_DAY_NAMES[(index + 1) % 7]}
                  </span>
                  <span className="text-sm font-semibold">{day.getDate()}</span>
                  <div className="mt-1">
                    {status === 'completed' ? (
                      <FiCheck className="w-4 h-4 text-green-500" />
                    ) : status === 'missed' ? (
                      <FiX className="w-4 h-4 text-red-500" />
                    ) : restDay ? (
                      <span className="text-xs text-gray-400">Rest</span>
                    ) : (
                      <div className="w-4 h-4" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Selected Day Details */}
        <Card className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle>{formatDayName(selectedDate)}</CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {formatDisplayDate(selectedDate)}
              </p>
            </div>
            {selectedSession?.status && (
              <Badge
                variant={
                  selectedSession.status === 'completed'
                    ? 'success'
                    : selectedSession.status === 'missed'
                    ? 'danger'
                    : 'default'
                }
              >
                {selectedSession.status}
              </Badge>
            )}
          </div>

          {isRestDay(new Date(selectedDate)) ? (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">Rest Day</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                Take it easy and recover!
              </p>
            </div>
          ) : (
            <>
              {/* Quick Actions */}
              <div className="flex gap-2 mb-4">
                <Button
                  onClick={handleMarkCompleted}
                  variant={selectedSession?.status === 'completed' ? 'secondary' : 'primary'}
                  fullWidth
                  disabled={selectedSession?.status === 'completed'}
                >
                  <FiCheck className="w-4 h-4 mr-2" />
                  {selectedSession?.status === 'completed' ? 'Completed' : 'Mark Complete'}
                </Button>
                <Button
                  onClick={() => setShowMissedModal(true)}
                  variant="outline"
                  fullWidth
                  disabled={selectedSession?.status === 'missed'}
                >
                  <FiX className="w-4 h-4 mr-2" />
                  Missed
                </Button>
              </div>

              {/* Log Workout Link */}
              <Link href={`/workouts/log?date=${selectedDate}`}>
                <Button variant="secondary" fullWidth>
                  <FiPlus className="w-4 h-4 mr-2" />
                  Log Exercises
                </Button>
              </Link>

              {/* Session Details */}
              {selectedSession?.exercises?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Exercises
                  </h4>
                  <div className="space-y-2">
                    {selectedSession.exercises.map((ex, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                      >
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {ex.exercise?.name || ex.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          {ex.sets?.length || 0} sets
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedSession?.notes && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Notes
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedSession.notes}
                  </p>
                </div>
              )}
            </>
          )}
        </Card>

        {/* Weekly Stats */}
        <Card>
          <CardTitle>This Week</CardTitle>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {workoutSessions.filter(
                  (s) =>
                    s.status === 'completed' &&
                    weekDays.some((d) => formatDate(d) === s.date)
                ).length}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Completed
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {workoutSessions.filter(
                  (s) =>
                    s.status === 'missed' &&
                    weekDays.some((d) => formatDate(d) === s.date)
                ).length}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Missed
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-600">
                {6 -
                  workoutSessions.filter(
                    (s) =>
                      (s.status === 'completed' || s.status === 'missed') &&
                      weekDays.some((d) => formatDate(d) === s.date)
                  ).length}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Remaining
              </div>
            </div>
          </div>
        </Card>

        {/* Missed Reason Modal */}
        <Modal
          isOpen={showMissedModal}
          onClose={() => {
            setShowMissedModal(false);
            setMissedReason('');
          }}
          title="Mark as Missed"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowMissedModal(false);
                  setMissedReason('');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleMarkMissed}>Confirm</Button>
            </>
          }
        >
          <Textarea
            label="Reason (optional)"
            placeholder="Why did you miss this workout?"
            value={missedReason}
            onChange={(e) => setMissedReason(e.target.value)}
            rows={3}
          />
        </Modal>
      </PageContainer>
    </>
  );
}
