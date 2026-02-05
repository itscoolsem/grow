import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { startOfDay, endOfDay, parseISO } from 'date-fns';

// GET habit logs
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const habitId = searchParams.get('habitId');
    const date = searchParams.get('date');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where = {};
    if (habitId) where.habitId = habitId;
    if (date) {
      const targetDate = parseISO(date);
      where.date = {
        gte: startOfDay(targetDate),
        lte: endOfDay(targetDate),
      };
    } else if (startDate && endDate) {
      where.date = {
        gte: startOfDay(parseISO(startDate)),
        lte: endOfDay(parseISO(endDate)),
      };
    }

    const logs = await prisma.habitLog.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        habit: {
          select: {
            name: true,
            maxPoints: true,
            categoryId: true,
          },
        },
      },
    });

    return NextResponse.json(logs);
  } catch (error) {
    console.error('Error fetching habit logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch habit logs' },
      { status: 500 }
    );
  }
}

// POST create/update habit log (upsert)
export async function POST(request) {
  try {
    const body = await request.json();
    const { habitId, date, pointsEarned } = body;

    if (!habitId || !date) {
      return NextResponse.json(
        { error: 'habitId and date are required' },
        { status: 400 }
      );
    }

    const targetDate = startOfDay(parseISO(date));

    // Get the habit to determine max points
    const habit = await prisma.habit.findUnique({
      where: { id: habitId },
    });

    if (!habit) {
      return NextResponse.json(
        { error: 'Habit not found' },
        { status: 404 }
      );
    }

    // Determine status based on points
    let status = 'pending';
    if (pointsEarned >= habit.maxPoints) {
      status = 'completed';
    } else if (pointsEarned > 0) {
      status = 'partial';
    }

    const log = await prisma.habitLog.upsert({
      where: {
        habitId_date: {
          habitId,
          date: targetDate,
        },
      },
      update: {
        pointsEarned,
        status,
      },
      create: {
        habitId,
        date: targetDate,
        pointsEarned,
        status,
      },
      include: {
        habit: true,
      },
    });

    return NextResponse.json(log);
  } catch (error) {
    console.error('Error creating/updating habit log:', error);
    return NextResponse.json(
      { error: 'Failed to save habit log' },
      { status: 500 }
    );
  }
}
