import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { startOfDay, endOfDay, parseISO, eachDayOfInterval, format } from 'date-fns';

// GET analytics data
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const type = searchParams.get('type') || 'habits'; // habits, workouts, tasks

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'startDate and endDate are required' },
        { status: 400 }
      );
    }

    const start = startOfDay(parseISO(startDate));
    const end = endOfDay(parseISO(endDate));
    const dateRange = eachDayOfInterval({ start, end });

    if (type === 'habits') {
      // Get all habit logs in the date range
      const logs = await prisma.habitLog.findMany({
        where: {
          date: {
            gte: start,
            lte: end,
          },
        },
        include: {
          habit: {
            include: {
              category: true,
            },
          },
        },
      });

      // Get all active habits
      const habits = await prisma.habit.findMany({
        where: { isActive: true },
        include: { category: true },
      });

      // Calculate daily stats
      const dailyStats = dateRange.map((date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayLogs = logs.filter(
          (log) => format(log.date, 'yyyy-MM-dd') === dateStr
        );

        const totalPossible = habits.reduce((acc, h) => acc + h.maxPoints, 0);
        const totalEarned = dayLogs.reduce((acc, l) => acc + l.pointsEarned, 0);
        const completed = dayLogs.filter((l) => l.status === 'completed').length;
        const partial = dayLogs.filter((l) => l.status === 'partial').length;

        return {
          date: dateStr,
          totalPossible,
          totalEarned,
          percentage: totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0,
          completed,
          partial,
          missed: habits.length - completed - partial,
        };
      });

      // Calculate category stats
      const categoryStats = {};
      habits.forEach((habit) => {
        const catId = habit.categoryId || 'uncategorized';
        const catName = habit.category?.name || 'Uncategorized';
        const catColor = habit.category?.color || '#6b7280';

        if (!categoryStats[catId]) {
          categoryStats[catId] = {
            id: catId,
            name: catName,
            color: catColor,
            totalPossible: 0,
            totalEarned: 0,
            days: {},
          };
        }

        categoryStats[catId].totalPossible += habit.maxPoints * dateRange.length;
      });

      logs.forEach((log) => {
        const catId = log.habit.categoryId || 'uncategorized';
        const dateStr = format(log.date, 'yyyy-MM-dd');

        if (categoryStats[catId]) {
          categoryStats[catId].totalEarned += log.pointsEarned;
          if (!categoryStats[catId].days[dateStr]) {
            categoryStats[catId].days[dateStr] = 0;
          }
          categoryStats[catId].days[dateStr] += log.pointsEarned;
        }
      });

      // Calculate habit streaks
      const habitStats = await Promise.all(
        habits.map(async (habit) => {
          const habitLogs = logs
            .filter((l) => l.habitId === habit.id)
            .sort((a, b) => new Date(b.date) - new Date(a.date));

          let streak = 0;
          let currentDate = new Date();
          currentDate.setHours(0, 0, 0, 0);

          for (const log of habitLogs) {
            if (log.status !== 'completed') break;
            const logDate = new Date(log.date);
            logDate.setHours(0, 0, 0, 0);
            const diffDays = Math.floor(
              (currentDate - logDate) / (1000 * 60 * 60 * 24)
            );
            if (diffDays === streak) {
              streak++;
            } else {
              break;
            }
          }

          const totalEarned = habitLogs.reduce((acc, l) => acc + l.pointsEarned, 0);
          const totalPossible = habit.maxPoints * dateRange.length;

          return {
            id: habit.id,
            name: habit.name,
            category: habit.category?.name || 'Uncategorized',
            categoryColor: habit.category?.color || '#6b7280',
            streak,
            totalEarned,
            totalPossible,
            percentage: totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0,
          };
        })
      );

      return NextResponse.json({
        dailyStats,
        categoryStats: Object.values(categoryStats),
        habitStats,
        summary: {
          totalDays: dateRange.length,
          averageCompletion:
            dailyStats.reduce((acc, d) => acc + d.percentage, 0) / dailyStats.length,
          totalPointsEarned: dailyStats.reduce((acc, d) => acc + d.totalEarned, 0),
          totalPointsPossible: dailyStats.reduce((acc, d) => acc + d.totalPossible, 0),
        },
      });
    }

    if (type === 'workouts') {
      const sessions = await prisma.workoutSession.findMany({
        where: {
          date: {
            gte: start,
            lte: end,
          },
        },
        include: {
          exercises: {
            include: {
              exercise: true,
              sets: true,
            },
          },
        },
        orderBy: { date: 'asc' },
      });

      // Calculate workout stats
      const dailyStats = sessions.map((session) => ({
        date: format(session.date, 'yyyy-MM-dd'),
        status: session.status,
        totalWeight: session.totalWeight || 0,
        duration: session.duration || 0,
        exerciseCount: session.exercises.length,
      }));

      // Exercise progress
      const exerciseProgress = {};
      sessions.forEach((session) => {
        session.exercises.forEach((we) => {
          const exName = we.exercise.name;
          if (!exerciseProgress[exName]) {
            exerciseProgress[exName] = [];
          }
          const maxWeight = Math.max(...we.sets.map((s) => s.weight || 0));
          const totalVolume = we.sets.reduce(
            (acc, s) => acc + (s.weight || 0) * (s.reps || 0),
            0
          );
          exerciseProgress[exName].push({
            date: format(session.date, 'yyyy-MM-dd'),
            maxWeight,
            totalVolume,
          });
        });
      });

      return NextResponse.json({
        dailyStats,
        exerciseProgress,
        summary: {
          totalSessions: sessions.filter((s) => s.status === 'completed').length,
          missedSessions: sessions.filter((s) => s.status === 'missed').length,
          totalWeight: sessions.reduce((acc, s) => acc + (s.totalWeight || 0), 0),
          averageDuration:
            sessions.length > 0
              ? sessions.reduce((acc, s) => acc + (s.duration || 0), 0) / sessions.length
              : 0,
        },
      });
    }

    if (type === 'tasks') {
      const tasks = await prisma.task.findMany({
        where: {
          OR: [
            {
              dueDate: {
                gte: start,
                lte: end,
              },
            },
            {
              completedAt: {
                gte: start,
                lte: end,
              },
            },
          ],
        },
        include: {
          category: true,
        },
      });

      const completed = tasks.filter((t) => t.isCompleted);
      const pending = tasks.filter((t) => !t.isCompleted);

      // Daily completion rate
      const dailyStats = dateRange.map((date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayCompleted = completed.filter(
          (t) => t.completedAt && format(t.completedAt, 'yyyy-MM-dd') === dateStr
        );
        const dayDue = tasks.filter(
          (t) => t.dueDate && format(t.dueDate, 'yyyy-MM-dd') === dateStr
        );

        return {
          date: dateStr,
          completed: dayCompleted.length,
          due: dayDue.length,
        };
      });

      return NextResponse.json({
        dailyStats,
        summary: {
          totalTasks: tasks.length,
          completed: completed.length,
          pending: pending.length,
          completionRate: tasks.length > 0 ? (completed.length / tasks.length) * 100 : 0,
        },
      });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
