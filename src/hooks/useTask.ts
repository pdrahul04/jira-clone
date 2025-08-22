import { useState, useEffect, useCallback } from 'react';
import type { Task } from '../types';
import { taskStorage } from '../utils/storage/taskStorage';

interface UseTaskReturn {
  task: Task | null;
  isLoading: boolean;
  error: string | null;
  refreshTask: () => Promise<void>;
  clearError: () => void;
}

export const useTask = (taskId: string): UseTaskReturn => {
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load single task
  const loadTask = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const loadedTask = taskStorage.getTaskById(taskId);
      
      if (!loadedTask) {
        throw new Error(`Task with ID "${taskId}" not found`);
      }
      
     // setTask(loadedTask);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load task');
    } finally {
      setIsLoading(false);
    }
  }, [taskId]);

  // Load on mount and when taskId changes
  useEffect(() => {
    loadTask();
  }, [loadTask]);

  // Refresh task
  const refreshTask = useCallback(async (): Promise<void> => {
    await loadTask();
  }, [loadTask]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    task,
    isLoading,
    error,
    refreshTask,
    clearError,
  };
};