'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  FiPlus,
  FiCheck,
  FiCircle,
  FiFilter,
  FiCalendar,
  FiTrash2,
} from 'react-icons/fi';
import Header from '@/components/layout/Header';
import PageContainer from '@/components/layout/PageContainer';
import Card from '@/components/ui/Card';
import { Button, Badge, Modal, Input, Textarea, Select, EmptyState } from '@/components/ui';
import useStore from '@/store/useStore';
import { useAPI } from '@/hooks/useFetch';
import {
  formatDate,
  formatDisplayDate,
  formatTime,
  isDateToday,
} from '@/utils/dates';
import { generateId, getPriorityColor } from '@/utils/helpers';

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Tasks' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'today', label: 'Due Today' },
  { value: 'overdue', label: 'Overdue' },
];

export default function TasksPage() {
  const {
    tasks,
    setTasks,
    addTask,
    updateTask,
    deleteTask,
    categories,
  } = useStore();

  const { post, put, del } = useAPI();
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('pending');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    priority: 'medium',
    dueDate: '',
    dueTime: '',
  });

  const todayStr = formatDate(new Date());

  const filteredTasks = useMemo(() => {
    let filtered = [...tasks];

    switch (filter) {
      case 'pending':
        filtered = filtered.filter((t) => !t.isCompleted);
        break;
      case 'completed':
        filtered = filtered.filter((t) => t.isCompleted);
        break;
      case 'today':
        filtered = filtered.filter(
          (t) => t.dueDate && t.dueDate.split('T')[0] === todayStr && !t.isCompleted
        );
        break;
      case 'overdue':
        filtered = filtered.filter(
          (t) =>
            t.dueDate &&
            t.dueDate.split('T')[0] < todayStr &&
            !t.isCompleted
        );
        break;
    }

    // Sort by due date, then priority
    return filtered.sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) {
        return a.isCompleted ? 1 : -1;
      }
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [tasks, filter, todayStr]);

  const handleToggleComplete = async (task) => {
    const isCompleted = !task.isCompleted;
    updateTask(task.id, {
      isCompleted,
      completedAt: isCompleted ? new Date().toISOString() : null,
    });

    try {
      await put(`/api/tasks/${task.id}`, { isCompleted });
    } catch (error) {
      console.error('Failed to sync task:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const taskData = {
      ...formData,
      categoryId: formData.categoryId || null,
    };

    if (editingTask) {
      updateTask(editingTask.id, taskData);
      try {
        await put(`/api/tasks/${editingTask.id}`, taskData);
      } catch (error) {
        console.error('Failed to sync task update:', error);
      }
    } else {
      const newTask = {
        id: generateId(),
        ...taskData,
        isCompleted: false,
        createdAt: new Date().toISOString(),
      };
      addTask(newTask);
      try {
        await post('/api/tasks', taskData);
      } catch (error) {
        console.error('Failed to sync task:', error);
      }
    }

    resetForm();
  };

  const handleDelete = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    deleteTask(taskId);
    try {
      await del(`/api/tasks/${taskId}`);
    } catch (error) {
      console.error('Failed to sync task deletion:', error);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      categoryId: task.categoryId || '',
      priority: task.priority || 'medium',
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      dueTime: task.dueTime || '',
    });
    setShowTaskModal(true);
  };

  const resetForm = () => {
    setShowTaskModal(false);
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      categoryId: '',
      priority: 'medium',
      dueDate: '',
      dueTime: '',
    });
  };

  const getCategory = (categoryId) => {
    return categories.find((c) => c.id === categoryId);
  };

  const isOverdue = (task) => {
    if (!task.dueDate || task.isCompleted) return false;
    return task.dueDate.split('T')[0] < todayStr;
  };

  const isDueToday = (task) => {
    if (!task.dueDate || task.isCompleted) return false;
    return task.dueDate.split('T')[0] === todayStr;
  };

  return (
    <>
      <Header title="Tasks" />
      <PageContainer>
        {/* Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4 scrollbar-hide">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === opt.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              {opt.label}
              {opt.value === 'pending' && (
                <span className="ml-1">
                  ({tasks.filter((t) => !t.isCompleted).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Task List */}
        {filteredTasks.length > 0 ? (
          <div className="space-y-2">
            {filteredTasks.map((task) => {
              const category = getCategory(task.categoryId);
              const overdue = isOverdue(task);
              const dueToday = isDueToday(task);

              return (
                <Card
                  key={task.id}
                  className={`${
                    task.isCompleted ? 'opacity-60' : ''
                  } ${overdue ? 'border-l-4 border-l-red-500' : ''}`}
                  padding="sm"
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleComplete(task)}
                      className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        task.isCompleted
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'border-gray-300 dark:border-gray-600 hover:border-indigo-500'
                      }`}
                    >
                      {task.isCompleted && <FiCheck className="w-3 h-3" />}
                    </button>

                    <div className="flex-1 min-w-0" onClick={() => handleEdit(task)}>
                      <div className="flex items-center gap-2">
                        <p
                          className={`font-medium ${
                            task.isCompleted
                              ? 'line-through text-gray-400'
                              : 'text-gray-900 dark:text-white'
                          }`}
                        >
                          {task.title}
                        </p>
                        <Badge
                          variant={
                            task.priority === 'urgent'
                              ? 'danger'
                              : task.priority === 'high'
                              ? 'warning'
                              : 'default'
                          }
                          size="sm"
                        >
                          {task.priority}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {category && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: category.color + '20',
                              color: category.color,
                            }}
                          >
                            {category.name}
                          </span>
                        )}
                        {task.dueDate && (
                          <span
                            className={`flex items-center gap-1 text-xs ${
                              overdue
                                ? 'text-red-500'
                                : dueToday
                                ? 'text-orange-500'
                                : 'text-gray-500'
                            }`}
                          >
                            <FiCalendar className="w-3 h-3" />
                            {overdue
                              ? 'Overdue'
                              : dueToday
                              ? 'Today'
                              : formatDisplayDate(task.dueDate)}
                            {task.dueTime && ` at ${formatTime(task.dueTime)}`}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-1 text-gray-400 hover:text-red-500"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={FiCheck}
            title={filter === 'completed' ? 'No completed tasks' : 'No tasks'}
            description={
              filter === 'pending'
                ? 'All caught up! Add a new task to stay productive.'
                : 'No tasks match the current filter.'
            }
            action={() => setShowTaskModal(true)}
            actionLabel="Add Task"
          />
        )}

        {/* FAB */}
        <button
          onClick={() => {
            setEditingTask(null);
            setShowTaskModal(true);
          }}
          className="fixed bottom-20 right-4 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-transform z-30"
        >
          <FiPlus className="w-6 h-6" />
        </button>

        {/* Task Modal */}
        <Modal
          isOpen={showTaskModal}
          onClose={resetForm}
          title={editingTask ? 'Edit Task' : 'New Task'}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title"
              placeholder="What needs to be done?"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />

            <Textarea
              label="Description (optional)"
              placeholder="Add details..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={2}
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Priority"
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
                options={PRIORITY_OPTIONS}
              />

              <Select
                label="Category"
                value={formData.categoryId}
                onChange={(e) =>
                  setFormData({ ...formData, categoryId: e.target.value })
                }
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                placeholder="None"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Due Date"
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
              />

              <Input
                label="Due Time"
                type="time"
                value={formData.dueTime}
                onChange={(e) =>
                  setFormData({ ...formData, dueTime: e.target.value })
                }
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={resetForm} fullWidth>
                Cancel
              </Button>
              <Button type="submit" fullWidth>
                {editingTask ? 'Update' : 'Create'} Task
              </Button>
            </div>
          </form>
        </Modal>
      </PageContainer>
    </>
  );
}
