import React, { useState, useEffect } from 'react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { TextArea } from '../common/TextArea';
import { Select } from '../common/Select';
import type { 
  Task, 
  TaskType, 
  TaskPriority, 
  StoryPoints,
  CreateTaskRequest 
} from '../../types';
import styles from './TaskCreateModal.module.css';

interface TaskCreateModalProps {
  projectId: string;
  projectType: 'task' | 'scrum' | 'blank';
  task?: Task; // For editing
  onClose: () => void;
  onSubmit: (taskData: CreateTaskRequest) => void;
}

export const TaskCreateModal: React.FC<TaskCreateModalProps> = ({
  projectId,
  projectType,
  task,
  onClose,
  onSubmit,
}) => {
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    type: task?.type || 'task' as TaskType,
    priority: task?.priority || 'medium' as TaskPriority,
    storyPoints: task?.storyPoints || undefined,
    assigneeId: task?.assigneeId || '',
    labels: task?.labels?.join(', ') || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Task type options based on project type
  const getTaskTypeOptions = () => {
    const baseOptions = [
      { value: 'task', label: 'Task', description: 'General work item' },
      { value: 'bug', label: 'Bug', description: 'Something that needs fixing' },
    ];

    if (projectType === 'scrum') {
      return [
        { value: 'story', label: 'Story', description: 'User story with business value' },
        { value: 'epic', label: 'Epic', description: 'Large work item spanning multiple sprints' },
        ...baseOptions,
        { value: 'subtask', label: 'Subtask', description: 'Part of a larger task' },
      ];
    }

    return baseOptions;
  };

  const priorityOptions = [
    { value: 'lowest', label: 'Lowest', description: 'Can wait' },
    { value: 'low', label: 'Low', description: 'Not urgent' },
    { value: 'medium', label: 'Medium', description: 'Normal priority' },
    { value: 'high', label: 'High', description: 'Important' },
    { value: 'highest', label: 'Highest', description: 'Urgent' },
  ];

  const storyPointOptions = [
    { value: '1', label: '1 - XS', description: 'Very small task' },
    { value: '2', label: '2 - S', description: 'Small task' },
    { value: '3', label: '3 - M', description: 'Medium task' },
    { value: '5', label: '5 - L', description: 'Large task' },
    { value: '8', label: '8 - XL', description: 'Very large task' },
    { value: '13', label: '13 - XXL', description: 'Huge task' },
    { value: '21', label: '21 - Epic', description: 'Should be broken down' },
  ];

  // Handle form field changes
  const handleFieldChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (formData.title.length > 200) {
      newErrors.title = 'Title must be less than 200 characters';
    }

    if (formData.description && formData.description.length > 2000) {
      newErrors.description = 'Description must be less than 2000 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const taskData: CreateTaskRequest = {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        projectId,
        type: formData.type,
        priority: formData.priority,
        storyPoints: formData.storyPoints ? Number(formData.storyPoints) as StoryPoints : undefined,
        assigneeId: formData.assigneeId || undefined,
        labels: formData.labels 
          ? formData.labels.split(',').map(l => l.trim()).filter(Boolean)
          : undefined,
      };

      onSubmit(taskData);
    } catch (error) {
      console.error('Error submitting task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle click outside modal
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div className={styles.modalBackdrop} onClick={handleBackdropClick}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>{task ? 'Edit Task' : 'Create New Task'}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formRow}>
            <Input
              label="Task Title"
              name="title"
              value={formData.title}
              onChange={(value) => handleFieldChange('title', value)}
              placeholder="Enter task title"
              error={errors.title}
              required
            />
          </div>

          <div className={styles.formRow}>
            <TextArea
              label="Description"
              name="description"
              value={formData.description}
              onChange={(value) => handleFieldChange('description', value)}
              placeholder="Describe the task (optional)"
              error={errors.description}
              rows={4}
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formColumns}>
              <Select
                label="Task Type"
                name="type"
                value={formData.type}
                onChange={(value) => handleFieldChange('type', value)}
                options={getTaskTypeOptions()}
                error={errors.type}
                required
              />

              <Select
                label="Priority"
                name="priority"
                value={formData.priority}
                onChange={(value) => handleFieldChange('priority', value)}
                options={priorityOptions}
                error={errors.priority}
                required
              />
            </div>
          </div>

          {projectType === 'scrum' && (
            <div className={styles.formRow}>
              <div className={styles.formColumns}>
                <Select
                  label="Story Points"
                  name="storyPoints"
                  value={formData.storyPoints?.toString() || ''}
                  onChange={(value) => handleFieldChange('storyPoints', value)}
                  options={storyPointOptions}
                  placeholder="Estimate complexity"
                />

                <Input
                  label="Assignee"
                  name="assigneeId"
                  value={formData.assigneeId}
                  onChange={(value) => handleFieldChange('assigneeId', value)}
                  placeholder="Who will work on this?"
                />
              </div>
            </div>
          )}

          <div className={styles.formRow}>
            <Input
              label="Labels"
              name="labels"
              value={formData.labels}
              onChange={(value) => handleFieldChange('labels', value)}
              placeholder="Add labels separated by commas"
            />
            <p className={styles.fieldHelp}>
              Use labels to categorize and filter tasks (e.g., frontend, backend, urgent)
            </p>
          </div>

          <div className={styles.modalActions}>
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting || !formData.title.trim()}
            >
              {isSubmitting 
                ? (task ? 'Updating...' : 'Creating...') 
                : (task ? 'Update Task' : 'Create Task')
              }
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};