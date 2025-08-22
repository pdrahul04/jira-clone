// Base entity that all our data will extend
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// The 3 project types we'll support
export type ProjectType = 'task' | 'scrum' | 'blank';

// Main project interface
export interface Project extends BaseEntity {
  name: string;           // "Website Redesign"
  key: string;            // "WR" (for task IDs like WR-1, WR-2)
  type: ProjectType;      // task, scrum, or blank
  description?: string;   // Optional description
  isActive: boolean;      // Can archive projects
}

// Task statuses for our boards
export type TaskStatus = 'todo' | 'in-progress' | 'done';

// Basic task interface (we'll expand this later)
export interface Task extends BaseEntity {
  title: string;
  description?: string;
  status: TaskStatus;
  projectId: string;      // Which project this belongs to
  assigneeId?: string;    // Who's working on it
}

// For creating new projects
export interface CreateProjectRequest {
  name: string;
  key: string;
  type: ProjectType;
  description?: string;
}