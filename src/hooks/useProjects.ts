import { useState, useEffect, useCallback } from 'react';
import type { Project, CreateProjectRequest } from '../types';
import { projectStorage } from '../utils/storage/projectStorage';

interface UseProjectsReturn {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  createProject: (projectData: CreateProjectRequest) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
  archiveProject: (id: string, isActive: boolean) => Promise<Project>;
  refreshProjects: () => Promise<void>;
  clearError: () => void;
}

export const useProjects = (): UseProjectsReturn => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load projects on mount
  const loadProjects = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate network delay for realistic loading
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const loadedProjects = projectStorage.getAllProjects();
      setProjects(loadedProjects);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // Create new project
  const createProject = useCallback(async (projectData: CreateProjectRequest): Promise<Project> => {
    try {
      setError(null);
      const newProject = projectStorage.createProject(projectData);
      
      // Update local state
      setProjects(prev => [...prev, newProject]);
      
      return newProject;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create project';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  // Update existing project
  const updateProject = useCallback(async (
    id: string, 
    updates: Partial<Project>
  ): Promise<Project> => {
    try {
      setError(null);
      const updatedProject = projectStorage.updateProject(id, updates);
      
      // Update local state
      setProjects(prev => 
        prev.map(project => 
          project.id === id ? updatedProject : project
        )
      );
      
      return updatedProject;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update project';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  // Delete project
  const deleteProject = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null);
      projectStorage.deleteProject(id);
      
      // Update local state
      setProjects(prev => prev.filter(project => project.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete project';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  // Archive/unarchive project
  const archiveProject = useCallback(async (
    id: string, 
    isActive: boolean
  ): Promise<Project> => {
    try {
      setError(null);
      const updatedProject = projectStorage.archiveProject(id, isActive);
      
      // Update local state
      setProjects(prev => 
        prev.map(project => 
          project.id === id ? updatedProject : project
        )
      );
      
      return updatedProject;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to archive project';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  // Refresh projects from storage
  const refreshProjects = useCallback(async (): Promise<void> => {
    await loadProjects();
  }, [loadProjects]);

  // Clear error state
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    projects,
    isLoading,
    error,
    createProject,
    updateProject,
    deleteProject,
    archiveProject,
    refreshProjects,
    clearError,
  };
};