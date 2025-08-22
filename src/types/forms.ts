import { ProjectType } from ".";

// Form validation result
export interface ValidationResult {
    isValid: boolean;
    errors: Record<string, string>;  // { fieldName: errorMessage }
  }
  
  // Form field validation rules
  export interface ValidationRule {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    custom?: (value: string) => string | null;  // Custom validation function
  }
  
  // Form field configuration
  export interface FormField {
    name: string;
    label: string;
    type: 'text' | 'textarea' | 'select';
    placeholder?: string;
    rules?: ValidationRule;
    options?: { value: string; label: string }[];  // For select fields
  }
  
  // Project creation form state
  export interface ProjectFormState {
    name: string;
    key: string;
    type: ProjectType;
    description: string;
  }
  
  // Project creation form errors
  export interface ProjectFormErrors {
    name?: string;
    key?: string;
    type?: string;
    description?: string;
  }