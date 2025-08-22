import React from 'react';
import { useParams } from 'react-router-dom';

export const ProjectPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();

  return (
    <div className="page-container">
      <h1>Project Details</h1>
      <p>Project ID: {projectId}</p>
      <p>Project board will go here in later steps!</p>
    </div>
  );
};