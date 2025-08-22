import React, { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { BoardColumn } from './BoardColumn';
import { useTasks } from '../../hooks/useTasks';
import { Button } from '../common/Button';
import type { TaskStatus } from '../../types';

interface TaskBoardProps {
  projectId: string;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({ projectId }) => {
  const { tasks, isLoading, createTask, moveTask, deleteTask, getTasksByStatus } = useTasks(projectId);
  const [isCreating, setIsCreating] = useState(false);

  const handleQuickCreate = async () => {
    const title = prompt('Enter task title:');
    if (title) {
      setIsCreating(true);
      try {
        await createTask({
          title,
          projectId,
          type: 'task',
          priority: 'medium',
        });
      } catch (error) {
        alert('Failed to create task');
      } finally {
        setIsCreating(false);
      }
    }
  };

  const handleTaskDrop = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await moveTask(taskId, newStatus);
    } catch (error) {
      alert('Failed to move task');
    }
  };

  const handleTaskDelete = async (taskId: string) => {
    if (confirm('Delete this task?')) {
      try {
        await deleteTask(taskId);
      } catch (error) {
        alert('Failed to delete task');
      }
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        <div>Loading tasks...</div>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div style={{ padding: '20px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0 }}>📋 Task Board</h2>
          <Button onClick={handleQuickCreate} disabled={isCreating}>
            {isCreating ? 'Creating...' : '+ Add Task'}
          </Button>
        </div>

        {/* Board */}
        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto' }}>
          <BoardColumn
            title="To Do"
            status="todo"
            tasks={getTasksByStatus('todo')}
            onTaskDrop={handleTaskDrop}
            onTaskDelete={handleTaskDelete}
          />
          
          <BoardColumn
            title="In Progress"
            status="in-progress"
            tasks={getTasksByStatus('in-progress')}
            onTaskDrop={handleTaskDrop}
            onTaskDelete={handleTaskDelete}
          />
          
          <BoardColumn
            title="Done"
            status="done"
            tasks={getTasksByStatus('done')}
            onTaskDrop={handleTaskDrop}
            onTaskDelete={handleTaskDelete}
          />
        </div>
      </div>
    </DndProvider>
  );
};