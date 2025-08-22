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

// Enhanced task priority
export type TaskPriority = 'low' | 'medium' | 'high';

// Task types for different project workflows
export type TaskType = 'story' | 'task' | 'bug' | 'epic' | 'subtask';

// Enhanced task status for different project types
export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'done';

// Story points for estimation
export type StoryPoints = 1 | 2 | 3 | 5 | 8 | 13 | 21;

// Enhanced Task interface
export interface Task extends BaseEntity {
  title: string;
  description?: string;
  status: TaskStatus;
  projectId: string;
  
  // Task details
  type: TaskType;
  priority: TaskPriority;
  storyPoints?: StoryPoints;
  
  // Assignment and tracking
  assigneeId?: string;
  reporterId?: string;
  
  // Sprint management (for Scrum projects)
  sprintId?: string;
  
  // Task relationships
  parentTaskId?: string; // For subtasks
  blockingTaskIds?: string[]; // Tasks this blocks
  
  // Metadata
  labels?: string[];
  estimatedHours?: number;
  loggedHours?: number;
  dueDate?: Date;
}

// Sprint interface for Scrum projects
export interface Sprint extends BaseEntity {
  name: string;
  projectId: string;
  goal?: string;
  
  // Sprint timing
  startDate: Date;
  endDate: Date;
  
  // Sprint state
  state: 'future' | 'active' | 'closed';
  
  // Sprint metrics
  totalStoryPoints?: number;
  completedStoryPoints?: number;
}

// Task creation request
export interface CreateTaskRequest {
  title: string;
  description?: string;
  projectId: string;
  type: TaskType;
  priority?: TaskPriority;
  storyPoints?: StoryPoints;
  assigneeId?: string;
  sprintId?: string;
  parentTaskId?: string;
  labels?: string[];
  dueDate?: Date;
}

// Task update request
export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  type?: TaskType;
  priority?: TaskPriority;
  storyPoints?: StoryPoints;
  assigneeId?: string;
  sprintId?: string;
  labels?: string[];
  estimatedHours?: number;
  loggedHours?: number;
  dueDate?: Date;
}

// Task board column configuration
export interface BoardColumn {
  id: string;
  title: string;
  status: TaskStatus;
  color: string;
  order: number;
  wip?: number; // Work in progress limit
}

// Task filters
export interface TaskFilters {
  search?: string;
  assigneeId?: string;
  type?: TaskType;
  priority?: TaskPriority;
  status?: TaskStatus;
  sprintId?: string;
  labels?: string[];
  hasStoryPoints?: boolean;
}

// Drag and drop interfaces
export interface DragItem {
  id: string;
  type: string;
  sourceStatus: TaskStatus;
  sourceIndex: number;
}

export interface DropResult {
  targetStatus: TaskStatus;
  targetIndex: number;
}