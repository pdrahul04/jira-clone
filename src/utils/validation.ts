import type { ValidationRule, ValidationResult } from '../types/forms';

// Validate a single field
export const validateField = (
  value: string,
  rules?: ValidationRule
): string | null => {
  if (!rules) return null;

  // Required validation
  if (rules.required && (!value || value.trim().length === 0)) {
    return 'This field is required';
  }

  // Skip other validations if field is empty and not required
  if (!value || value.trim().length === 0) {
    return null;
  }

  // Min length validation
  if (rules.minLength && value.length < rules.minLength) {
    return `Must be at least ${rules.minLength} characters`;
  }

  // Max length validation
  if (rules.maxLength && value.length > rules.maxLength) {
    return `Must be no more than ${rules.maxLength} characters`;
  }

  // Pattern validation
  if (rules.pattern && !rules.pattern.test(value)) {
    return 'Invalid format';
  }

  // Custom validation
  if (rules.custom) {
    return rules.custom(value);
  }

  return null;
};

// Validate entire form
export const validateForm = <T extends Record<string, any>>(
  values: T,
  rules: Record<keyof T, ValidationRule>
): ValidationResult => {
  const errors: Record<string, string> = {};

  // Validate each field
  for (const fieldName in values) {
    const fieldRules = rules[fieldName];
    const fieldValue = String(values[fieldName] || '');
    const fieldError = validateField(fieldValue, fieldRules);

    if (fieldError) {
      errors[fieldName] = fieldError;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Project-specific validation rules
export const projectValidationRules = {
  name: {
    required: true,
    minLength: 2,
    maxLength: 100,
  },
  key: {
    required: true,
    minLength: 2,
    maxLength: 10,
    pattern: /^[A-Z][A-Z0-9]*$/,  // Must start with letter, only uppercase letters and numbers
    custom: (value: string) => {
      if (value.length > 0 && value !== value.toUpperCase()) {
        return 'Project key must be uppercase';
      }
      return null;
    },
  },
  type: {
    required: true,
  },
  description: {
    maxLength: 500,
  },
} as const;