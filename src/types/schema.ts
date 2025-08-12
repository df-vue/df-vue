/**
 * Types for dynamic form schema
 */

// Rule types for validation
export type RuleType = 'required' | 'min' | 'max' | 'minLength' | 'maxLength' | 'pattern' | 'custom';

// Rule definition for field validation
export interface Rule {
  type: RuleType;
  value?: number | string | RegExp;
  message?: string;
  validator?: (value: any, model: Record<string, any>) => boolean;
}

// Visibility condition - either static boolean or dynamic function
export type VisibleIf = boolean | ((model: Record<string, any>) => boolean);

// Permission specification - either list of roles or function check
export type PermissionSpec = string[] | ((roles: string[]) => boolean);

// Option for select-like fields
export interface Option {
  label: string;
  value: any;
}

// Base properties for all field types
export interface FieldBase {
  key: string;
  label: string;
  placeholder?: string;
  default?: any;
  rules?: Rule[];
  visibleIf?: VisibleIf;
  permission?: PermissionSpec;
  disabled?: boolean;
}

// Input types supported by the form
export type InputType = 'text' | 'number' | 'textarea' | 'select' | 'multiselect' | 
                        'checkbox' | 'radio' | 'date' | 'datetime' | 'file' | 'autocomplete';

// Text field (text, textarea)
export interface TextField extends FieldBase {
  type: 'text' | 'textarea';
}

// Number field
export interface NumberField extends FieldBase {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
}

// Select field (single or multi)
export interface SelectField extends FieldBase {
  type: 'select' | 'multiselect';
  options: Option[];
}

// Checkbox field
export interface CheckboxField extends FieldBase {
  type: 'checkbox';
}

// Radio field
export interface RadioField extends FieldBase {
  type: 'radio';
  options: Option[];
}

// Date field (date or datetime)
export interface DateField extends FieldBase {
  type: 'date' | 'datetime';
}

// File field
export interface FileField extends FieldBase {
  type: 'file';
  accept?: string;
  multiple?: boolean;
}

// Autocomplete field
export interface AutocompleteField extends FieldBase {
  type: 'autocomplete';
  fetchOptions: (query: string) => Promise<Option[]>;
}

// Union type of all field types
export type Field = TextField | NumberField | SelectField | CheckboxField | 
                   RadioField | DateField | FileField | AutocompleteField;

// Form schema definition
export interface FormSchema {
  id?: string;
  fields: Field[];
  permission?: PermissionSpec;
}
