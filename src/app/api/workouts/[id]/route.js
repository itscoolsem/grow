import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET single workout session
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const session = await prisma.workoutSession.findUnique({
      where: { id },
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

    if (!session) {
      return NextResponse.json(
        { error: 'Workout session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error('Error fetching workout session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workout session' },
      { status: 500 }
    );
  }
}

// PUT update workout session
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, missedReason, notes, duration, totalWeight } = body;

    const session = await prisma.workoutSession.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(missedReason !== undefined && { missedReason }),
        ...(notes !== undefined && { notes }),
        ...(duration !== undefined && { duration }),
        ...(totalWeight !== undefined && { totalWeight }),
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

    return NextResponse.json(session);
  } catch (error) {
    console.error('Error updating workout session:', error);
    return NextResponse.json(
      { error: 'Failed to update workout session' },
      { status: 500 }
    );
  }
}

// DELETE workout session
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await prisma.workoutSession.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting workout session:', error);
    return NextResponse.json(
      { error: 'Failed to delete workout session' },
      { status: 500 }
    );
  }
}
