import { useState, useEffect, useCallback } from 'react';
import type { Project } from '../types';
import { projectStorage } from '../utils/storage/projectStorage';

interface UseProjectReturn {
  project: Project | null;
  isLoading: boolean;
  error: string | null;
  refreshProject: () => Promise<void>;
  clearError: () => void;
}

export const useProject = (projectId: string): UseProjectReturn => {
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load single project
  const loadProject = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const loadedProject = projectStorage.getProjectById(projectId);
      
      if (!loadedProject) {
        throw new Error(`Project with ID "${projectId}" not found`);
      }
      
      setProject(loadedProject);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load project');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // Load on mount and when projectId changes
  useEffect(() => {
    loadProject();
  }, [loadProject]);

  // Refresh project
  const refreshProject = useCallback(async (): Promise<void> => {
    await loadProject();
  }, [loadProject]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    project,
    isLoading,
    error,
    refreshProject,
    clearError,
  };
};