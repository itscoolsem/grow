import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET all habits
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const isActive = searchParams.get('isActive');

    const where = {};
    if (categoryId) where.categoryId = categoryId;
    if (isActive !== null) where.isActive = isActive === 'true';

    const habits = await prisma.habit.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
      },
    });

    return NextResponse.json(habits);
  } catch (error) {
    console.error('Error fetching habits:', error);
    return NextResponse.json(
      { error: 'Failed to fetch habits' },
      { status: 500 }
    );
  }
}

// POST create habit
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, description, maxPoints, categoryId, reminderTime } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    const habit = await prisma.habit.create({
      data: {
        name,
        description,
        maxPoints: maxPoints || 1,
        categoryId: categoryId || null,
        reminderTime,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(habit, { status: 201 });
  } catch (error) {
    console.error('Error creating habit:', error);
    return NextResponse.json(
      { error: 'Failed to create habit' },
      { status: 500 }
    );
  }
}
