import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { useProjects } from '../hooks/useProjects';
import { Project } from '../types';

export const HomePage: React.FC = () => {
  const { projects, isLoading, error, deleteProject, archiveProject, clearError } = useProjects();

  const handleDeleteProject = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      try {
        await deleteProject(id);
      } catch (err) {
        // Error is handled by the hook
      }
    }
  };

  const handleArchiveProject = async (id: string, isActive: boolean) => {
    try {
      await archiveProject(id, !isActive);
    } catch (err) {
      // Error is handled by the hook
    }
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Your Projects</h1>
        <Link to="/create-project">
          <Button variant="primary">Create Project</Button>
        </Link>
      </div>

      {error && (
        <div className="error-banner">
          <div className="error-content">
            <span className="error-message">{error}</span>
            <button className="error-close" onClick={clearError}>×</button>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <h2>No projects yet</h2>
          <p>Create your first project to get started with task management!</p>
          <Link to="/create-project">
            <Button variant="primary" size="large">Create Your First Project</Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="projects-summary">
            <div className="summary-stat">
              <span className="stat-number">{projects.filter(p => p.isActive).length}</span>
              <span className="stat-label">Active Projects</span>
            </div>
            <div className="summary-stat">
              <span className="stat-number">{projects.filter(p => !p.isActive).length}</span>
              <span className="stat-label">Archived Projects</span>
            </div>
            <div className="summary-stat">
              <span className="stat-number">{projects.length}</span>
              <span className="stat-label">Total Projects</span>
            </div>
          </div>

          <div className="projects-grid">
            {projects.map((project) => (
              <ProjectCard 
                key={project.id} 
                project={project} 
                onDelete={handleDeleteProject}
                onArchive={handleArchiveProject}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Enhanced Project Card with actions
interface ProjectCardProps {
  project: Project;
  onDelete: (id: string, name: string) => void;
  onArchive: (id: string, isActive: boolean) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onDelete, onArchive }) => {
  const getProjectTypeLabel = (type: Project['type']): string => {
    switch (type) {
      case 'scrum':
        return 'Scrum Board';
      case 'task':
        return 'Task Board';
      case 'blank':
        return 'Blank Project';
    }
  };

  const getProjectTypeColor = (type: Project['type']): string => {
    switch (type) {
      case 'scrum':
        return 'project-type-scrum';
      case 'task':
        return 'project-type-task';
      case 'blank':
        return 'project-type-blank';
    }
  };

  return (
    <div className={`project-card ${!project.isActive ? 'project-card-archived' : ''}`}>
      <div className="project-card-header">
        <Link to={`/project/${project.id}`} className="project-card-title-link">
          <h3 className="project-card-title">{project.name}</h3>
        </Link>
        <span className="project-key">{project.key}</span>
      </div>
      
      <div className={`project-type ${getProjectTypeColor(project.type)}`}>
        {getProjectTypeLabel(project.type)}
      </div>
      
      {project.description && (
        <p className="project-description">{project.description}</p>
      )}
      
      <div className="project-footer">
        <div className="project-meta">
          <span className="project-date">
            Updated {project.updatedAt.toLocaleDateString()}
          </span>
          {!project.isActive && (
            <span className="project-status archived">Archived</span>
          )}
        </div>
        
        <div className="project-actions">
          <button
            className="action-btn action-btn-archive"
            onClick={() => onArchive(project.id, project.isActive)}
            title={project.isActive ? 'Archive project' : 'Restore project'}
          >
            {project.isActive ? '📦' : '📤'}
          </button>
          <button
            className="action-btn action-btn-delete"
            onClick={() => onDelete(project.id, project.name)}
            title="Delete project"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
};