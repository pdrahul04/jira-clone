import { useState, useEffect, useCallback } from 'react';
import type { Task, CreateTaskRequest, TaskStatus } from '../types';
import { taskStorage } from '../utils/storage/taskStorage';

export const useTasks = (projectId: string) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load tasks
  const loadTasks = useCallback(async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 300)); // Simulate loading
      const projectTasks = taskStorage.getTasksByProject(projectId);
      setTasks(projectTasks);
    } catch (err) {
      setError('Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Create task
  const createTask = useCallback(async (data: CreateTaskRequest) => {
    try {
      const newTask = taskStorage.createTask(data);
      setTasks(prev => [...prev, newTask]);
      return newTask;
    } catch (err) {
      throw new Error('Failed to create task');
    }
  }, []);

  // Move task
  const moveTask = useCallback(async (id: string, newStatus: TaskStatus) => {
    try {
      const updatedTask = taskStorage.moveTask(id, newStatus);
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
      return updatedTask;
    } catch (err) {
      throw new Error('Failed to move task');
    }
  }, []);

  // Delete task
  const deleteTask = useCallback(async (id: string) => {
    try {
      taskStorage.deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      throw new Error('Failed to delete task');
    }
  }, []);

  // Get tasks by status
  const getTasksByStatus = useCallback((status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  }, [tasks]);

  return {
    tasks,
    isLoading,
    error,
    createTask,
    moveTask,
    deleteTask,
    getTasksByStatus,
  };
};