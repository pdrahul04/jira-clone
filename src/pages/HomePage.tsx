import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import type { Project } from '../types';

export const HomePage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load projects when component mounts
  useEffect(() => {
    const loadProjects = async () => {
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data for now (we'll replace with real storage later)
      const mockProjects: Project[] = [
        {
          id: '1',
          name: 'Website Redesign',
          key: 'WR',
          type: 'scrum',
          description: 'Redesign company website with modern UI',
          isActive: true,
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-15'),
        },
        {
          id: '2',
          name: 'Bug Tracking',
          key: 'BT',
          type: 'task',
          description: 'Track and fix bugs',
          isActive: true,
          createdAt: new Date('2024-01-10'),
          updatedAt: new Date('2024-01-10'),
        }
      ];
      
      setProjects(mockProjects);
      setIsLoading(false);
    };

    loadProjects();
  }, []); // Empty dependency array = run once when component mounts

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="loading">Loading projects...</div>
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

      {projects.length === 0 ? (
        <div className="empty-state">
          <h2>No projects yet</h2>
          <p>Create your first project to get started!</p>
          <Link to="/create-project">
            <Button variant="primary" size="large">Create Project</Button>
          </Link>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
};

// Project card component
interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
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

  return (
    <Link to={`/project/${project.id}`} className="project-card-link">
      <div className="project-card">
        <div className="project-card-header">
          <h3>{project.name}</h3>
          <span className="project-key">{project.key}</span>
        </div>
        
        <div className="project-type">
          {getProjectTypeLabel(project.type)}
        </div>
        
        {project.description && (
          <p className="project-description">{project.description}</p>
        )}
        
        <div className="project-footer">
          <span className="project-date">
            Updated {project.updatedAt.toLocaleDateString()}
          </span>
        </div>
      </div>
    </Link>
  );
};