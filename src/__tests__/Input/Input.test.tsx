import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { Input } from '../../components/common/Input';

describe('Input Component', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  it('renders with label and value', () => {
    render(
      <Input
        label="Project Name"
        name="name"
        value="Test Project"
        onChange={mockOnChange}
      />
    );

    expect(screen.getByLabelText('Project Name')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Project')).toBeInTheDocument();
  });

  it('shows required indicator when required', () => {
    render(
      <Input
        label="Project Name"
        name="name"
        value=""
        onChange={mockOnChange}
        required
      />
    );

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('displays error message', () => {
    render(
      <Input
        label="Project Name"
        name="name"
        value=""
        onChange={mockOnChange}
        error="This field is required"
      />
    );

    expect(screen.getByText('This field is required')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('calls onChange when user types', async () => {
    // Set up user-event with newer API
    const user = userEvent.setup();
    
    render(
      <Input
        label="Project Name"
        name="name"
        value=""
        onChange={mockOnChange}
      />
    );

    const input = screen.getByLabelText('Project Name');
    await user.type(input, 'New Project');

    expect(mockOnChange).toHaveBeenCalledTimes(11); // One for each character
    expect(mockOnChange).toHaveBeenLastCalledWith('New Project');
  });

  it('is disabled when disabled prop is true', () => {
    render(
      <Input
        label="Project Name"
        name="name"
        value=""
        onChange={mockOnChange}
        disabled
      />
    );

    expect(screen.getByLabelText('Project Name')).toBeDisabled();
  });
});