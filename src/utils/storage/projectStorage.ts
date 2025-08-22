import { CreateProjectRequest, Project } from '../../types';
import { storage } from './localStorage';

// Storage keys
const STORAGE_KEYS = {
  PROJECTS: 'jira_clone_projects',
  PROJECT_COUNTER: 'jira_clone_project_counter',
} as const;

// Data version for future migrations
const DATA_VERSION = 1;

interface StoredProjects {
  version: number;
  projects: Project[];
  lastUpdated: string;
}

// Project storage service
export const projectStorage = {
  // Get all projects
  getAllProjects: (): Project[] => {
    try {
      const data = storage.get<StoredProjects>(STORAGE_KEYS.PROJECTS);
      
      if (!data) {
        return [];
      }

      // Handle data migration if needed
      if (data.version !== DATA_VERSION) {
        console.warn('Data version mismatch, might need migration');
        // Could implement migration logic here
      }

      // Convert stored dates back to Date objects
      return data.projects.map(project => ({
        ...project,
        createdAt: new Date(project.createdAt),
        updatedAt: new Date(project.updatedAt),
      }));
    } catch (error) {
      console.error('Error loading projects:', error);
      return [];
    }
  },

  // Get project by ID
  getProjectById: (id: string): Project | null => {
    const projects = projectStorage.getAllProjects();
    return projects.find(project => project.id === id) || null;
  },

  // Get project by key (for validation)
  getProjectByKey: (key: string): Project | null => {
    const projects = projectStorage.getAllProjects();
    return projects.find(project => project.key.toLowerCase() === key.toLowerCase()) || null;
  },

  // Save all projects
  saveAllProjects: (projects: Project[]): void => {
    const data: StoredProjects = {
      version: DATA_VERSION,
      projects,
      lastUpdated: new Date().toISOString(),
    };

    storage.set(STORAGE_KEYS.PROJECTS, data);
  },

  // Create new project
  createProject: (projectData: CreateProjectRequest): Project => {
    const projects = projectStorage.getAllProjects();

    // Validate unique key
    const existingProject = projectStorage.getProjectByKey(projectData.key);
    if (existingProject) {
      throw new Error(`Project with key "${projectData.key}" already exists`);
    }

    // Generate unique ID
    const counter = storage.get<number>(STORAGE_KEYS.PROJECT_COUNTER) || 0;
    const newId = (counter + 1).toString();
    storage.set(STORAGE_KEYS.PROJECT_COUNTER, counter + 1);

    // Create new project
    const newProject: Project = {
      id: newId,
      name: projectData.name,
      key: projectData.key.toUpperCase(),
      type: projectData.type,
      description: projectData.description,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Add to projects array
    const updatedProjects = [...projects, newProject];
    projectStorage.saveAllProjects(updatedProjects);

    return newProject;
  },

  // Update existing project
  updateProject: (id: string, updates: Partial<Omit<Project, 'id' | 'createdAt'>>): Project => {
    const projects = projectStorage.getAllProjects();
    const projectIndex = projects.findIndex(p => p.id === id);

    if (projectIndex === -1) {
      throw new Error(`Project with ID "${id}" not found`);
    }

    // If updating key, check for conflicts
    if (updates.key) {
      const existingProject = projectStorage.getProjectByKey(updates.key);
      if (existingProject && existingProject.id !== id) {
        throw new Error(`Project with key "${updates.key}" already exists`);
      }
    }

    // Update project
    const updatedProject: Project = {
      ...projects[projectIndex],
      ...updates,
      updatedAt: new Date(),
    };

    // Update in array
    projects[projectIndex] = updatedProject;
    projectStorage.saveAllProjects(projects);

    return updatedProject;
  },

  // Delete project
  deleteProject: (id: string): void => {
    const projects = projectStorage.getAllProjects();
    const filteredProjects = projects.filter(p => p.id !== id);

    if (filteredProjects.length === projects.length) {
      throw new Error(`Project with ID "${id}" not found`);
    }

    projectStorage.saveAllProjects(filteredProjects);
  },

  // Archive/unarchive project
  archiveProject: (id: string, isActive: boolean): Project => {
    return projectStorage.updateProject(id, { isActive });
  },

  // Clear all projects (for testing/reset)
  clearAllProjects: (): void => {
    storage.remove(STORAGE_KEYS.PROJECTS);
    storage.remove(STORAGE_KEYS.PROJECT_COUNTER);
  },

  // Export projects (for backup)
  exportProjects: (): string => {
    const data = storage.get<StoredProjects>(STORAGE_KEYS.PROJECTS);
    return JSON.stringify(data, null, 2);
  },

  // Import projects (from backup)
  importProjects: (jsonData: string): void => {
    try {
      const data = JSON.parse(jsonData) as StoredProjects;
      storage.set(STORAGE_KEYS.PROJECTS, data);
    } catch (error) {
      throw new Error('Invalid project data format');
    }
  },
};