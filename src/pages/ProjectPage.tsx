import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "../components/common/Button";
import { useProject } from "../hooks/useProject";
import { useProjects } from "../hooks/useProjects";
import { TaskBoard } from "../components/board/TaskBoard";

export const ProjectPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { project, isLoading, error, refreshProject } = useProject(projectId!);
  const { updateProject, deleteProject, archiveProject } = useProjects();

  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const handleDeleteProject = async () => {
    if (!project) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"? This action cannot be undone and will remove all tasks.`
    );

    if (confirmed) {
      setIsDeleting(true);
      try {
        await deleteProject(project.id);
        navigate("/");
      } catch (err) {
        console.error("Failed to delete project:", err);
        setIsDeleting(false);
      }
    }
  };

  const handleArchiveProject = async () => {
    if (!project) return;

    setIsArchiving(true);
    try {
      await archiveProject(project.id, project.isActive);
      await refreshProject(); // Refresh to show updated status
    } catch (err) {
      console.error("Failed to archive project:", err);
    } finally {
      setIsArchiving(false);
    }
  };

  const getProjectTypeInfo = (type: string) => {
    switch (type) {
      case "scrum":
        return {
          label: "Scrum Board",
          icon: "🏃‍♂️",
          description: "Agile project management with sprints and backlogs",
        };
      case "task":
        return {
          label: "Task Board",
          icon: "📋",
          description: "Simple kanban-style task management",
        };
      case "blank":
        return {
          label: "Blank Project",
          icon: "🚀",
          description: "Custom workflow and maximum flexibility",
        };
      default:
        return {
          label: "Unknown",
          icon: "❓",
          description: "Unknown project type",
        };
    }
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading project...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="page-container">
        <div className="error-state">
          <div className="error-icon">❌</div>
          <h2>Project Not Found</h2>
          <p>{error || "The requested project could not be found."}</p>
          <div className="error-actions">
            <Link to="/">
              <Button variant="primary">Back to Projects</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const projectTypeInfo = getProjectTypeInfo(project.type);

  return (
    <div className="page-container">
      {/* Project Header */}
      <div className="page-header">
        <div className="project-header-info">
          <div className="project-title-section">
            <h1 className="project-title">{project.name}</h1>
            <span className="project-key-large">{project.key}</span>
            {!project.isActive && (
              <span className="project-archived-badge">Archived</span>
            )}
          </div>
          <div className="project-breadcrumb">
            <Link to="/" className="breadcrumb-link">
              Projects
            </Link>
            <span className="breadcrumb-separator">›</span>
            <span className="breadcrumb-current">{project.name}</span>
          </div>
        </div>
        <div className="project-header-actions">
          <Button
            variant="secondary"
            onClick={handleArchiveProject}
            disabled={isArchiving}
          >
            {isArchiving
              ? "Updating..."
              : project.isActive
              ? "Archive"
              : "Restore"}
          </Button>
          <Button variant="secondary">Settings</Button>
          <Button variant="primary" disabled={!project.isActive}>
            Add Task
          </Button>
        </div>
      </div>

      {/* Project Overview */}
      <div className="project-overview">
        <div className="project-overview-header">
          <h2>Project Overview</h2>
          <div className="project-overview-actions">
            <Button
              variant="danger"
              size="small"
              onClick={handleDeleteProject}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete Project"}
            </Button>
          </div>
        </div>

        <div className="project-details-grid">
          <div className="detail-card">
            <div className="detail-header">
              <span className="detail-icon">{projectTypeInfo.icon}</span>
              <div className="detail-info">
                <span className="detail-label">Project Type</span>
                <span className="detail-value">{projectTypeInfo.label}</span>
              </div>
            </div>
            <p className="detail-description">{projectTypeInfo.description}</p>
          </div>

          <div className="detail-card">
            <div className="detail-header">
              <span className="detail-icon">📅</span>
              <div className="detail-info">
                <span className="detail-label">Created</span>
                <span className="detail-value">
                  {project.createdAt.toLocaleDateString()}
                </span>
              </div>
            </div>
            <p className="detail-description">
              {Math.floor(
                (Date.now() - project.createdAt.getTime()) /
                  (1000 * 60 * 60 * 24)
              )}{" "}
              days ago
            </p>
          </div>

          <div className="detail-card">
            <div className="detail-header">
              <span className="detail-icon">🔄</span>
              <div className="detail-info">
                <span className="detail-label">Last Updated</span>
                <span className="detail-value">
                  {project.updatedAt.toLocaleDateString()}
                </span>
              </div>
            </div>
            <p className="detail-description">
              {Math.floor(
                (Date.now() - project.updatedAt.getTime()) /
                  (1000 * 60 * 60 * 24)
              )}{" "}
              days ago
            </p>
          </div>

          <div className="detail-card">
            <div className="detail-header">
              <span className="detail-icon">
                {project.isActive ? "✅" : "📦"}
              </span>
              <div className="detail-info">
                <span className="detail-label">Status</span>
                <span
                  className={`detail-value status ${
                    project.isActive ? "active" : "archived"
                  }`}
                >
                  {project.isActive ? "Active" : "Archived"}
                </span>
              </div>
            </div>
            <p className="detail-description">
              {project.isActive
                ? "Project is active and accepting new tasks"
                : "Project is archived and read-only"}
            </p>
          </div>
        </div>

        {project.description && (
          <div className="project-description-section">
            <h3>Description</h3>
            <div className="project-description-content">
              <p>{project.description}</p>
            </div>
          </div>
        )}
      </div>

      {/* Project Content - Board Preview */}
      {project.isActive ? (
        <TaskBoard projectId={project.id} />
      ) : (
        <div style={{ textAlign: "center", padding: "40px" }}>
          <h3>Project is archived</h3>
          <p>Restore the project to access the task board.</p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="project-quick-actions">
        <h3>Quick Actions</h3>
        <div className="quick-actions-grid">
          <button className="quick-action-btn" disabled={!project.isActive}>
            <span className="quick-action-icon">➕</span>
            <div className="quick-action-content">
              <span className="quick-action-title">Add Task</span>
              <span className="quick-action-desc">Create a new task</span>
            </div>
          </button>

          <button className="quick-action-btn" disabled={!project.isActive}>
            <span className="quick-action-icon">📊</span>
            <div className="quick-action-content">
              <span className="quick-action-title">View Reports</span>
              <span className="quick-action-desc">See project analytics</span>
            </div>
          </button>

          <button className="quick-action-btn">
            <span className="quick-action-icon">⚙️</span>
            <div className="quick-action-content">
              <span className="quick-action-title">Project Settings</span>
              <span className="quick-action-desc">Configure project</span>
            </div>
          </button>

          <button className="quick-action-btn" disabled={!project.isActive}>
            <span className="quick-action-icon">👥</span>
            <div className="quick-action-content">
              <span className="quick-action-title">Manage Team</span>
              <span className="quick-action-desc">Add team members</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
