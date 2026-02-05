'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiPlus, FiTrash2, FiArrowLeft, FiSave } from 'react-icons/fi';
import Header from '@/components/layout/Header';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardTitle } from '@/components/ui/Card';
import { Button, Input, Select, Textarea, Modal } from '@/components/ui';
import useStore from '@/store/useStore';
import { useAPI } from '@/hooks/useFetch';
import { formatDate, formatDisplayDate } from '@/utils/dates';
import { generateId } from '@/utils/helpers';

const MUSCLE_GROUPS = [
  { value: '', label: 'All' },
  { value: 'Chest', label: 'Chest' },
  { value: 'Back', label: 'Back' },
  { value: 'Shoulders', label: 'Shoulders' },
  { value: 'Biceps', label: 'Biceps' },
  { value: 'Triceps', label: 'Triceps' },
  { value: 'Legs', label: 'Legs' },
  { value: 'Core', label: 'Core' },
  { value: 'Cardio', label: 'Cardio' },
];

function LogWorkoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dateParam = searchParams.get('date');

  const {
    workoutSessions,
    addWorkoutSession,
    updateWorkoutSession,
    exercises: storedExercises,
    addExercise,
  } = useStore();

  const { post, put } = useAPI();

  const [date] = useState(dateParam || formatDate(new Date()));
  const [notes, setNotes] = useState('');
  const [workoutExercises, setWorkoutExercises] = useState([]);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showNewExerciseModal, setShowNewExerciseModal] = useState(false);
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState('');
  const [newExercise, setNewExercise] = useState({ name: '', muscleGroup: '' });

  const existingSession = workoutSessions.find((s) => s.date === date);

  useEffect(() => {
    if (existingSession) {
      setNotes(existingSession.notes || '');
      if (existingSession.exercises) {
        setWorkoutExercises(existingSession.exercises);
      }
    }
  }, [existingSession]);

  const filteredExercises = selectedMuscleGroup
    ? storedExercises.filter((e) => e.muscleGroup === selectedMuscleGroup)
    : storedExercises;

  const handleAddExercise = (exercise) => {
    setWorkoutExercises([
      ...workoutExercises,
      {
        id: generateId(),
        exerciseId: exercise.id,
        exercise,
        order: workoutExercises.length,
        sets: [{ id: generateId(), setNumber: 1, weight: '', reps: '' }],
      },
    ]);
    setShowExerciseModal(false);
  };

  const handleRemoveExercise = (index) => {
    setWorkoutExercises(workoutExercises.filter((_, i) => i !== index));
  };

  const handleAddSet = (exerciseIndex) => {
    const updated = [...workoutExercises];
    const sets = updated[exerciseIndex].sets;
    sets.push({
      id: generateId(),
      setNumber: sets.length + 1,
      weight: sets.length > 0 ? sets[sets.length - 1].weight : '',
      reps: '',
    });
    setWorkoutExercises(updated);
  };

  const handleRemoveSet = (exerciseIndex, setIndex) => {
    const updated = [...workoutExercises];
    updated[exerciseIndex].sets = updated[exerciseIndex].sets.filter(
      (_, i) => i !== setIndex
    );
    // Renumber sets
    updated[exerciseIndex].sets.forEach((set, i) => {
      set.setNumber = i + 1;
    });
    setWorkoutExercises(updated);
  };

  const handleSetChange = (exerciseIndex, setIndex, field, value) => {
    const updated = [...workoutExercises];
    updated[exerciseIndex].sets[setIndex][field] = value;
    setWorkoutExercises(updated);
  };

  const handleCreateExercise = async () => {
    if (!newExercise.name.trim()) return;

    const exercise = {
      id: generateId(),
      name: newExercise.name,
      muscleGroup: newExercise.muscleGroup || null,
    };

    addExercise(exercise);
    setShowNewExerciseModal(false);
    setNewExercise({ name: '', muscleGroup: '' });
    handleAddExercise(exercise);

    try {
      await post('/api/exercises', exercise);
    } catch (error) {
      console.error('Failed to sync exercise:', error);
    }
  };

  const handleSave = async () => {
    // Calculate total weight
    let totalWeight = 0;
    workoutExercises.forEach((ex) => {
      ex.sets.forEach((set) => {
        const w = parseFloat(set.weight) || 0;
        const r = parseInt(set.reps) || 0;
        totalWeight += w * r;
      });
    });

    const sessionData = {
      id: existingSession?.id || generateId(),
      date,
      status: 'completed',
      notes,
      totalWeight,
      exercises: workoutExercises,
    };

    if (existingSession) {
      updateWorkoutSession(existingSession.id, sessionData);
      try {
        await put(`/api/workouts/${existingSession.id}`, sessionData);
      } catch (error) {
        console.error('Failed to sync workout:', error);
      }
    } else {
      addWorkoutSession(sessionData);
      try {
        await post('/api/workouts', sessionData);
      } catch (error) {
        console.error('Failed to sync workout:', error);
      }
    }

    router.push('/workouts');
  };

  return (
    <>
      <Header
        title="Log Workout"
        rightAction={
          <Button size="sm" onClick={handleSave}>
            <FiSave className="w-4 h-4 mr-1" />
            Save
          </Button>
        }
      />
      <PageContainer>
        {/* Date */}
        <Card className="mb-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
          <p className="font-medium text-gray-900 dark:text-white">
            {formatDisplayDate(date)}
          </p>
        </Card>

        {/* Exercises */}
        <div className="space-y-4 mb-4">
          {workoutExercises.map((we, exerciseIndex) => (
            <Card key={we.id}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {we.exercise?.name}
                  </h3>
                  {we.exercise?.muscleGroup && (
                    <p className="text-sm text-gray-500">{we.exercise.muscleGroup}</p>
                  )}
                </div>
                <button
                  onClick={() => handleRemoveExercise(exerciseIndex)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Sets */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 px-1">
                  <span className="col-span-2">Set</span>
                  <span className="col-span-4">Weight</span>
                  <span className="col-span-4">Reps</span>
                  <span className="col-span-2"></span>
                </div>
                {we.sets.map((set, setIndex) => (
                  <div key={set.id} className="grid grid-cols-12 gap-2 items-center">
                    <span className="col-span-2 text-center text-sm font-medium text-gray-700 dark:text-gray-300">
                      {set.setNumber}
                    </span>
                    <div className="col-span-4">
                      <Input
                        type="number"
                        placeholder="kg"
                        value={set.weight}
                        onChange={(e) =>
                          handleSetChange(exerciseIndex, setIndex, 'weight', e.target.value)
                        }
                        className="text-center"
                      />
                    </div>
                    <div className="col-span-4">
                      <Input
                        type="number"
                        placeholder="reps"
                        value={set.reps}
                        onChange={(e) =>
                          handleSetChange(exerciseIndex, setIndex, 'reps', e.target.value)
                        }
                        className="text-center"
                      />
                    </div>
                    <div className="col-span-2">
                      {we.sets.length > 1 && (
                        <button
                          onClick={() => handleRemoveSet(exerciseIndex, setIndex)}
                          className="p-1 text-gray-400 hover:text-red-500"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleAddSet(exerciseIndex)}
                  fullWidth
                >
                  <FiPlus className="w-4 h-4 mr-1" />
                  Add Set
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Add Exercise Button */}
        <Button
          variant="secondary"
          fullWidth
          onClick={() => setShowExerciseModal(true)}
          className="mb-4"
        >
          <FiPlus className="w-4 h-4 mr-2" />
          Add Exercise
        </Button>

        {/* Notes */}
        <Card className="mb-4">
          <Textarea
            label="Workout Notes"
            placeholder="How did it go? Any PRs?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </Card>

        {/* Exercise Selection Modal */}
        <Modal
          isOpen={showExerciseModal}
          onClose={() => setShowExerciseModal(false)}
          title="Add Exercise"
        >
          <div className="space-y-4">
            <Select
              label="Filter by Muscle Group"
              value={selectedMuscleGroup}
              onChange={(e) => setSelectedMuscleGroup(e.target.value)}
              options={MUSCLE_GROUPS}
            />

            <div className="max-h-64 overflow-y-auto space-y-2">
              {filteredExercises.length > 0 ? (
                filteredExercises.map((exercise) => (
                  <button
                    key={exercise.id}
                    onClick={() => handleAddExercise(exercise)}
                    className="w-full text-left p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <div className="font-medium text-gray-900 dark:text-white">
                      {exercise.name}
                    </div>
                    {exercise.muscleGroup && (
                      <div className="text-sm text-gray-500">{exercise.muscleGroup}</div>
                    )}
                  </button>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">
                  No exercises found. Create one below.
                </p>
              )}
            </div>

            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                setShowExerciseModal(false);
                setShowNewExerciseModal(true);
              }}
            >
              <FiPlus className="w-4 h-4 mr-2" />
              Create New Exercise
            </Button>
          </div>
        </Modal>

        {/* New Exercise Modal */}
        <Modal
          isOpen={showNewExerciseModal}
          onClose={() => setShowNewExerciseModal(false)}
          title="New Exercise"
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowNewExerciseModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateExercise}>Create</Button>
            </>
          }
        >
          <div className="space-y-4">
            <Input
              label="Exercise Name"
              placeholder="e.g., Bench Press"
              value={newExercise.name}
              onChange={(e) =>
                setNewExercise({ ...newExercise, name: e.target.value })
              }
            />
            <Select
              label="Muscle Group"
              value={newExercise.muscleGroup}
              onChange={(e) =>
                setNewExercise({ ...newExercise, muscleGroup: e.target.value })
              }
              options={MUSCLE_GROUPS.slice(1)}
              placeholder="Select muscle group"
            />
          </div>
        </Modal>
      </PageContainer>
    </>
  );
}

export default function LogWorkoutPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LogWorkoutContent />
    </Suspense>
  );
}
