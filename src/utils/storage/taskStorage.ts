import { CreateTaskRequest, Task, TaskStatus } from '../../types';
import { storage } from './localStorage';

const TASKS_KEY = 'jira_tasks';

export const taskStorage = {
  // Get all tasks
  getAllTasks: (): Task[] => {
    try {
      const tasks = storage.get<Task[]>(TASKS_KEY) || [];
      return tasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
      }));
    } catch (error) {
      console.error('Error loading tasks:', error);
      return [];
    }
  },

  // Get tasks by project
  getTasksByProject: (projectId: string): Task[] => {
    const tasks = taskStorage.getAllTasks();
    return tasks.filter(task => task.projectId === projectId);
  },

  // Get tasks by project
  getTaskById: (taskId: string): Task[] => {
    const tasks = taskStorage.getAllTasks();
    return tasks.filter(task => task.id === taskId);
  },

  // Save all tasks
  saveAllTasks: (tasks: Task[]): void => {
    storage.set(TASKS_KEY, tasks);
  },

  // Create task
  createTask: (data: CreateTaskRequest): Task => {
    const tasks = taskStorage.getAllTasks();
    
    const newTask: Task = {
      id: Date.now().toString(),
      title: data.title,
      description: data.description,
      status: 'todo',
      projectId: data.projectId,
      type: data.type || 'task',
      priority: data.priority || 'medium',
      assigneeId: data.assigneeId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updatedTasks = [...tasks, newTask];
    taskStorage.saveAllTasks(updatedTasks);
    return newTask;
  },

  // Update task
  updateTask: (id: string, updates: Partial<Task>): Task => {
    const tasks = taskStorage.getAllTasks();
    const index = tasks.findIndex(t => t.id === id);
    
    if (index === -1) {
      throw new Error('Task not found');
    }

    const updatedTask = { ...tasks[index], ...updates, updatedAt: new Date() };
    tasks[index] = updatedTask;
    taskStorage.saveAllTasks(tasks);
    return updatedTask;
  },

  // Move task
  moveTask: (id: string, newStatus: TaskStatus): Task => {
    return taskStorage.updateTask(id, { status: newStatus });
  },

  // Delete task
  deleteTask: (id: string): void => {
    const tasks = taskStorage.getAllTasks();
    const filtered = tasks.filter(t => t.id !== id);
    taskStorage.saveAllTasks(filtered);
  },
};