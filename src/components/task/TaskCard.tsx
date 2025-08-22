import React from 'react';
import { useDrag } from 'react-dnd';
import type { Task } from '../../types';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'TASK',
    item: { id: task.id, status: task.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div
      ref={drag as any}
      style={{
        opacity: isDragging ? 0.5 : 1,
        background: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: '6px',
        padding: '12px',
        marginBottom: '8px',
        cursor: 'move',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>
          {task.title}
        </div>
        <div
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: getPriorityColor(task.priority),
          }}
          title={`Priority: ${task.priority}`}
        />
      </div>
      
      {task.description && (
        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
          {task.description.length > 60 ? `${task.description.slice(0, 60)}...` : task.description}
        </div>
      )}
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase' }}>
          {task.type}
        </span>
        
        <div style={{ display: 'flex', gap: '4px' }}>
          {onEdit && (
            <button
              onClick={() => onEdit(task)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                fontSize: '12px',
              }}
            >
              ✏️
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(task.id)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                fontSize: '12px',
              }}
            >
              🗑️
            </button>
          )}
        </div>
      </div>
    </div>
  );
};