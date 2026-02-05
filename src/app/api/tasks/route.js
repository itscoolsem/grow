import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { startOfDay, endOfDay, parseISO } from 'date-fns';

// GET all tasks
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const isCompleted = searchParams.get('isCompleted');
    const dueDate = searchParams.get('dueDate');

    const where = {};
    if (categoryId) where.categoryId = categoryId;
    if (isCompleted !== null) where.isCompleted = isCompleted === 'true';
    if (dueDate) {
      const date = parseISO(dueDate);
      where.dueDate = {
        gte: startOfDay(date),
        lte: endOfDay(date),
      };
    }

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [
        { isCompleted: 'asc' },
        { dueDate: 'asc' },
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
      include: {
        category: true,
      },
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

// POST create task
export async function POST(request) {
  try {
    const body = await request.json();
    const { title, description, categoryId, priority, dueDate, dueTime, reminderTime } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        categoryId: categoryId || null,
        priority: priority || 'medium',
        dueDate: dueDate ? parseISO(dueDate) : null,
        dueTime,
        reminderTime,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}
