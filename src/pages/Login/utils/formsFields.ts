import type { Field } from '../../../Components/ReusableForm';

export const Loginfields: Field[] = [
  { name: 'email', label: 'Email Address', type: 'email', required: true },
  { name: 'password', label: 'Password', type: 'password', required: true },
  { name: 'remember', label: 'Remember me', type: 'Remember_forgot_password' },
];
