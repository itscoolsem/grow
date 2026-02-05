'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FiSettings, FiWifi, FiWifiOff, FiCalendar } from 'react-icons/fi';
import useStore from '@/store/useStore';
import { formatDisplayDate } from '@/utils/dates';

export default function Header({ title, showDate = true, rightAction }) {
  const { isOnline, currentDate, pendingSyncCount } = useStore();

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 safe-area-top">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h1>
          {!isOnline && (
            <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-full">
              <FiWifiOff className="w-3 h-3" />
              Offline
            </span>
          )}
          {pendingSyncCount > 0 && isOnline && (
            <span className="text-xs text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-full">
              Syncing {pendingSyncCount}...
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {showDate && (
            <Link
              href="/calendar"
              className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <FiCalendar className="w-4 h-4" />
              <span className="hidden sm:inline">{formatDisplayDate(currentDate)}</span>
            </Link>
          )}
          {rightAction || (
            <Link
              href="/settings"
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <FiSettings className="w-5 h-5" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
