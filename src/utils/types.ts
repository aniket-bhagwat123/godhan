export type FieldType =
  | 'text'
  | 'textarea'
  | 'image'
  | 'multiCreate'
  | 'imageMultiple'
  | 'multiCreateWithKey'
  | 'toggle'
  | 'select'
  | 'password'
  | 'email'
  | 'mobile'
  | 'number'
  | 'radio'
  | 'variants'
  | 'activeStatus'
  | 'editor';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string | number }[]; // for select, etc.
  defaultValue?: string | number | string[] | number[];
}

export interface ResetFormInputs {
  password: string;
  confirmPassword: string;
}

export interface SignupFormInputs {
  name: string;
  email: string;
  password: string;
}

export interface LoginFormInputs {
  email: string;
  password: string;
}

export interface FormModalStateProps {
  open: boolean;
  title: string;
  buttonText: string;
  data?: object;
}

export interface FormModalProps {
  open: boolean;
  title: string;
  buttonText: string;
  data?: object;
  onClose: () => void;
  loading?: boolean;
  fields: Field[];
  onSubmit: (data: Record<string, unknown>) => void;
}
