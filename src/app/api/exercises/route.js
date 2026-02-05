import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET all exercises
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const muscleGroup = searchParams.get('muscleGroup');

    const where = {};
    if (muscleGroup) where.muscleGroup = muscleGroup;

    const exercises = await prisma.exercise.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(exercises);
  } catch (error) {
    console.error('Error fetching exercises:', error);
    return NextResponse.json(
      { error: 'Failed to fetch exercises' },
      { status: 500 }
    );
  }
}

// POST create exercise
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, muscleGroup, description } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    const exercise = await prisma.exercise.create({
      data: {
        name,
        muscleGroup,
        description,
      },
    });

    return NextResponse.json(exercise, { status: 201 });
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Exercise with this name already exists' },
        { status: 400 }
      );
    }
    console.error('Error creating exercise:', error);
    return NextResponse.json(
      { error: 'Failed to create exercise' },
      { status: 500 }
    );
  }
}
