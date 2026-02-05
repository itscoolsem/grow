import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET single habit
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const habit = await prisma.habit.findUnique({
      where: { id },
      include: {
        category: true,
        logs: {
          orderBy: { date: 'desc' },
          take: 30,
        },
        notes: {
          orderBy: { date: 'desc' },
          take: 10,
        },
      },
    });

    if (!habit) {
      return NextResponse.json(
        { error: 'Habit not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(habit);
  } catch (error) {
    console.error('Error fetching habit:', error);
    return NextResponse.json(
      { error: 'Failed to fetch habit' },
      { status: 500 }
    );
  }
}

// PUT update habit
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description, maxPoints, categoryId, isActive, reminderTime } = body;

    const habit = await prisma.habit.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(maxPoints && { maxPoints }),
        ...(categoryId !== undefined && { categoryId: categoryId || null }),
        ...(isActive !== undefined && { isActive }),
        ...(reminderTime !== undefined && { reminderTime }),
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(habit);
  } catch (error) {
    console.error('Error updating habit:', error);
    return NextResponse.json(
      { error: 'Failed to update habit' },
      { status: 500 }
    );
  }
}

// DELETE habit
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await prisma.habit.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting habit:', error);
    return NextResponse.json(
      { error: 'Failed to delete habit' },
      { status: 500 }
    );
  }
}
