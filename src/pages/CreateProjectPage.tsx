import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { TextArea } from '../components/common/TextArea';
import { Select } from '../components/common/Select';
import { validateForm, projectValidationRules } from '../utils/validation';
import { useProjects } from '../hooks/useProjects';
import { ProjectFormErrors, ProjectFormState } from '../types/forms';
import { ProjectType } from '../types';

export const CreateProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const { createProject } = useProjects();

  // Form state
  const [formData, setFormData] = useState<ProjectFormState>({
    name: '',
    key: '',
    type: '' as ProjectType,
    description: '',
  });

  const [errors, setErrors] = useState<ProjectFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Project type options
  const projectTypeOptions = [
    {
      value: 'scrum',
      label: 'Scrum Board',
      description: 'Agile project management with sprints and backlogs'
    },
    {
      value: 'task',
      label: 'Task Board',
      description: 'Simple kanban-style task management'
    },
    {
      value: 'blank',
      label: 'Blank Project',
      description: 'Start from scratch with maximum flexibility'
    }
  ];

  // Auto-generate project key from name
  const generateProjectKey = (name: string): string => {
    return name
      .toUpperCase()
      .replace(/[^A-Z0-9\s]/g, '')
      .split(/\s+/)
      .map(word => word.charAt(0))
      .join('')
      .slice(0, 10);
  };

  // Handle form field changes
  const handleFieldChange = (field: keyof ProjectFormState, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      // Auto-generate key when name changes
      ...(field === 'name' && { key: generateProjectKey(value) })
    }));

    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate form
      const validation = validateForm(formData, projectValidationRules);
      
      if (!validation.isValid) {
        setErrors(validation.errors as ProjectFormErrors);
        return;
      }

      // Create project using the hook
      const newProject = await createProject({
        name: formData.name,
        key: formData.key,
        type: formData.type,
        description: formData.description || undefined,
      });

      // Redirect to the new project
      navigate(`/project/${newProject.id}`);
    } catch (error) {
      // Error is handled by the hook, but we can show form-specific errors
      if (error instanceof Error && error.message.includes('already exists')) {
        setErrors({ key: error.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Create New Project</h1>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="project-form">
          <div className="form-section">
            <h2 className="form-section-title">Project Details</h2>
            
            <Input
              label="Project Name"
              name="name"
              value={formData.name}
              onChange={(value) => handleFieldChange('name', value)}
              placeholder="Enter project name"
              error={errors.name}
              required
            />

            <Input
              label="Project Key"
              name="key"
              value={formData.key}
              onChange={(value) => handleFieldChange('key', value)}
              placeholder="PROJ"
              error={errors.key}
              required
            />
            <p className="form-help">
              Short identifier for your project (e.g., MYPROJ). Will be used in task IDs like MYPROJ-1, MYPROJ-2.
            </p>

            <Select
              label="Project Type"
              name="type"
              value={formData.type}
              onChange={(value) => handleFieldChange('type', value as ProjectType)}
              options={projectTypeOptions}
              placeholder="Choose project type"
              error={errors.type}
              required
            />

            <TextArea
              label="Description"
              name="description"
              value={formData.description}
              onChange={(value) => handleFieldChange('description', value)}
              placeholder="Describe your project (optional)"
              error={errors.description}
              rows={4}
            />
          </div>

          {formData.type && (
            <div className="form-section">
              <h3 className="form-section-title">Project Type Features</h3>
              <div className="project-type-info">
                {formData.type === 'scrum' && (
                  <div className="type-info type-info-scrum">
                    <h4>🏃‍♂️ Scrum Board Features</h4>
                    <ul>
                      <li>Product backlog management</li>
                      <li>Sprint planning and tracking</li>
                      <li>Sprint burndown charts</li>
                      <li>Sprint retrospectives</li>
                      <li>User story estimation</li>
                    </ul>
                  </div>
                )}
                
                {formData.type === 'task' && (
                  <div className="type-info type-info-task">
                    <h4>📋 Task Board Features</h4>
                    <ul>
                      <li>Simple kanban-style board</li>
                      <li>To Do, In Progress, Done columns</li>
                      <li>Drag and drop task management</li>
                      <li>Perfect for small teams</li>
                      <li>No complex sprint planning</li>
                    </ul>
                  </div>
                )}
                
                {formData.type === 'blank' && (
                  <div className="type-info type-info-blank">
                    <h4>🚀 Blank Project Features</h4>
                    <ul>
                      <li>Start with empty project</li>
                      <li>Configure workflows as needed</li>
                      <li>Add custom columns and statuses</li>
                      <li>Maximum flexibility</li>
                      <li>Build your own process</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="form-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting || !formData.name || !formData.key || !formData.type}
            >
              {isSubmitting ? 'Creating Project...' : 'Create Project'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};