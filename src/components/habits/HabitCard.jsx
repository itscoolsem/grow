'use client';

import { useState } from 'react';
import { FiMoreVertical, FiEdit2, FiTrash2, FiMessageSquare } from 'react-icons/fi';
import Card from '@/components/ui/Card';
import Slider from '@/components/ui/Slider';
import ProgressRing from '@/components/ui/ProgressRing';
import Badge from '@/components/ui/Badge';

export default function HabitCard({
  habit,
  log,
  category,
  onUpdatePoints,
  onEdit,
  onDelete,
  onAddNote,
}) {
  const [showMenu, setShowMenu] = useState(false);
  const [points, setPoints] = useState(log?.pointsEarned || 0);

  const percentage = habit.maxPoints > 0
    ? (points / habit.maxPoints) * 100
    : 0;

  const getStatus = () => {
    if (points === 0) return 'pending';
    if (points >= habit.maxPoints) return 'completed';
    return 'partial';
  };

  const status = getStatus();

  const handlePointsChange = (newPoints) => {
    setPoints(newPoints);
    onUpdatePoints?.(habit.id, newPoints);
  };

  const statusColors = {
    completed: 'border-l-green-500',
    partial: 'border-l-yellow-500',
    pending: 'border-l-gray-300',
    missed: 'border-l-red-500',
  };

  return (
    <Card className={`border-l-4 ${statusColors[status]} relative`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-medium text-gray-900 dark:text-white truncate">
              {habit.name}
            </h3>
            {category && (
              <Badge
                variant="primary"
                size="sm"
                style={{ backgroundColor: category.color + '20', color: category.color }}
              >
                {category.name}
              </Badge>
            )}
          </div>
          {habit.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
              {habit.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ProgressRing
            progress={percentage}
            size={48}
            strokeWidth={4}
            color={status === 'completed' ? '#22c55e' : status === 'partial' ? '#eab308' : '#6366f1'}
          />

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <FiMoreVertical className="w-5 h-5" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-20">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onEdit?.(habit);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <FiEdit2 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onAddNote?.(habit);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <FiMessageSquare className="w-4 h-4" />
                    Add Note
                  </button>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onDelete?.(habit.id);
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <FiTrash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Slider
          value={points}
          onChange={handlePointsChange}
          min={0}
          max={habit.maxPoints}
          step={1}
        />
      </div>

      {status === 'completed' && (
        <div className="mt-2 text-center text-sm text-green-600 dark:text-green-400 font-medium">
          Completed!
        </div>
      )}
    </Card>
  );
}
