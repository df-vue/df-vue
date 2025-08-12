import { Rule, RuleType } from '../types/schema';

/**
 * Validate a single value against a set of rules
 * @param value The value to validate
 * @param rules Optional array of validation rules
 * @param model Optional form model for cross-field validation
 * @returns First error message or null if validation passes
 */
export function validateValue(value: any, rules?: Rule[], model?: Record<string, any>): string | null {
  // If no rules, validation passes
  if (!rules || rules.length === 0) {
    return null;
  }

  // Check each rule in order
  for (const rule of rules) {
    const error = validateRule(value, rule, model);
    if (error) {
      return error;
    }
  }

  return null;
}

/**
 * Validate a value against a single rule
 * @param value The value to validate
 * @param rule The rule to validate against
 * @param model Optional form model for cross-field validation
 * @returns Error message or null if validation passes
 */
function validateRule(value: any, rule: Rule, model?: Record<string, any>): string | null {
  switch (rule.type) {
    case 'required':
      if (value === null || value === undefined || value === '') {
        return rule.message || 'This field is required';
      }
      break;
    
    case 'min':
      if (typeof value === 'number' && value < (rule.value as number)) {
        return rule.message || `Value must be at least ${rule.value}`;
      }
      break;
    
    case 'max':
      if (typeof value === 'number' && value > (rule.value as number)) {
        return rule.message || `Value must be at most ${rule.value}`;
      }
      break;
    
    case 'minLength':
      if ((value?.length !== undefined) && value.length < (rule.value as number)) {
        return rule.message || `Must be at least ${rule.value} characters`;
      }
      break;
    
    case 'maxLength':
      if ((value?.length !== undefined) && value.length > (rule.value as number)) {
        return rule.message || `Must be at most ${rule.value} characters`;
      }
      break;
    
    case 'pattern':
      if (typeof value === 'string') {
        const pattern = rule.value instanceof RegExp 
          ? rule.value 
          : new RegExp(rule.value as string);
        
        if (!pattern.test(value)) {
          return rule.message || 'Invalid format';
        }
      }
      break;
    
    case 'custom':
      if (rule.validator && !rule.validator(value, model || {})) {
        return rule.message || 'Validation failed';
      }
      break;
  }

  return null;
}

/**
 * Validate an entire form model against a set of field rules
 * @param model The form model to validate
 * @param fields Map of field keys to their validation rules
 * @returns Map of field keys to their error messages, empty if all valid
 */
export function validateForm(
  model: Record<string, any>,
  fields: Record<string, Rule[]>
): Record<string, string | null> {
  const errors: Record<string, string | null> = {};
  
  for (const [key, rules] of Object.entries(fields)) {
    const error = validateValue(model[key], rules, model);
    if (error) {
      errors[key] = error;
    }
  }
  
  return errors;
}

/**
 * Check if a form has any validation errors
 * @param errors Error map from validateForm
 * @returns True if form is valid, false otherwise
 */
export function isFormValid(errors: Record<string, string | null>): boolean {
  return !Object.values(errors).some(error => error !== null);
}
