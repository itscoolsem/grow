'use client';

import { useState, useEffect } from 'react';
import { Button, Input, Textarea, Select } from '@/components/ui';
import useStore from '@/store/useStore';

export default function HabitForm({ habit, onSubmit, onCancel }) {
  const { categories } = useStore();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    maxPoints: 1,
    categoryId: '',
    reminderTime: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (habit) {
      setFormData({
        name: habit.name || '',
        description: habit.description || '',
        maxPoints: habit.maxPoints || 1,
        categoryId: habit.categoryId || '',
        reminderTime: habit.reminderTime || '',
      });
    }
  }, [habit]);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (formData.maxPoints < 1) {
      newErrors.maxPoints = 'Max points must be at least 1';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        ...formData,
        maxPoints: parseInt(formData.maxPoints, 10),
      });
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const categoryOptions = categories.map((cat) => ({
    value: cat.id,
    label: cat.name,
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Habit Name"
        placeholder="e.g., Drink 5 liters of water"
        value={formData.name}
        onChange={(e) => handleChange('name', e.target.value)}
        error={errors.name}
        required
      />

      <Textarea
        label="Description (optional)"
        placeholder="Describe your habit..."
        value={formData.description}
        onChange={(e) => handleChange('description', e.target.value)}
        rows={2}
      />

      <Input
        label="Max Points"
        type="number"
        min="1"
        max="100"
        value={formData.maxPoints}
        onChange={(e) => handleChange('maxPoints', e.target.value)}
        error={errors.maxPoints}
        helperText="Points needed for full completion"
      />

      <Select
        label="Category (optional)"
        value={formData.categoryId}
        onChange={(e) => handleChange('categoryId', e.target.value)}
        options={categoryOptions}
        placeholder="Select a category"
      />

      <Input
        label="Reminder Time (optional)"
        type="time"
        value={formData.reminderTime}
        onChange={(e) => handleChange('reminderTime', e.target.value)}
      />

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} fullWidth>
          Cancel
        </Button>
        <Button type="submit" fullWidth>
          {habit ? 'Update' : 'Create'} Habit
        </Button>
      </div>
    </form>
  );
}
