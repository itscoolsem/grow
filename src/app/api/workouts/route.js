import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { startOfDay, parseISO } from 'date-fns';

// GET workout sessions
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where = {};
    if (date) {
      where.date = startOfDay(parseISO(date));
    } else if (startDate && endDate) {
      where.date = {
        gte: startOfDay(parseISO(startDate)),
        lte: startOfDay(parseISO(endDate)),
      };
    }

    const sessions = await prisma.workoutSession.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        exercises: {
          include: {
            exercise: true,
            sets: {
              orderBy: { setNumber: 'asc' },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Error fetching workout sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workout sessions' },
      { status: 500 }
    );
  }
}

// POST create workout session
export async function POST(request) {
  try {
    const body = await request.json();
    const { date, status, notes, exercises } = body;

    if (!date) {
      return NextResponse.json(
        { error: 'Date is required' },
        { status: 400 }
      );
    }

    const targetDate = startOfDay(parseISO(date));

    // Calculate total weight
    let totalWeight = 0;
    if (exercises) {
      exercises.forEach((ex) => {
        ex.sets?.forEach((set) => {
          if (set.weight && set.reps) {
            totalWeight += set.weight * set.reps;
          }
        });
      });
    }

    const session = await prisma.workoutSession.upsert({
      where: { date: targetDate },
      update: {
        status: status || 'pending',
        notes,
        totalWeight,
      },
      create: {
        date: targetDate,
        status: status || 'pending',
        notes,
        totalWeight,
      },
      include: {
        exercises: {
          include: {
            exercise: true,
            sets: true,
          },
        },
      },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    console.error('Error creating workout session:', error);
    return NextResponse.json(
      { error: 'Failed to create workout session' },
      { status: 500 }
    );
  }
}
