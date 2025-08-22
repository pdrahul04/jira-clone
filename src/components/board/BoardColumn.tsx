import React from 'react';
import { useDrop } from 'react-dnd';
import { TaskCard } from '../task/TaskCard';
import type { Task, TaskStatus } from '../../types';

interface BoardColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onTaskDrop: (taskId: string, newStatus: TaskStatus) => void;
  onTaskEdit?: (task: Task) => void;
  onTaskDelete?: (id: string) => void;
}

export const BoardColumn: React.FC<BoardColumnProps> = ({
  title,
  status,
  tasks,
  onTaskDrop,
  onTaskEdit,
  onTaskDelete,
}) => {
  const [{ isOver }, drop] = useDrop({
    accept: 'TASK',
    drop: (item: { id: string; status: TaskStatus }) => {
      if (item.status !== status) {
        onTaskDrop(item.id, status);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  const getColumnColor = (status: TaskStatus) => {
    switch (status) {
      case 'todo': return '#3b82f6';
      case 'in-progress': return '#f59e0b';
      case 'done': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div
      style={{
        background: 'white',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        minWidth: '280px',
        maxWidth: '320px',
        display: 'flex',
        flexDirection: 'column',
        height: 'fit-content',
        maxHeight: '70vh',
      }}
    >
      {/* Column Header */}
      <div
        style={{
          padding: '16px',
          borderBottom: '1px solid #f3f4f6',
          borderTop: `3px solid ${getColumnColor(status)}`,
          background: '#fafafa',
          borderRadius: '8px 8px 0 0',
        }}
      >
        <h3 style={{ margin: 0, color: '#1f2937', fontSize: '16px', fontWeight: '600' }}>
          {title} ({tasks.length})
        </h3>
      </div>

      {/* Column Content */}
      <div
        ref={drop as any}
        style={{
          padding: '16px',
          flex: 1,
          overflowY: 'auto',
          minHeight: '200px',
          background: isOver ? '#dbeafe' : 'transparent',
          border: isOver ? '2px dashed #3b82f6' : '2px dashed transparent',
          transition: 'all 0.2s ease',
        }}
      >
        {tasks.length === 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '150px',
              color: '#9ca3af',
              textAlign: 'center',
              fontStyle: 'italic',
            }}
          >
            No tasks
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onTaskEdit}
              onDelete={onTaskDelete}
            />
          ))
        )}
      </div>
    </div>
  );
};