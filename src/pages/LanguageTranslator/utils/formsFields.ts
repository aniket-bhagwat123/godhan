import type { Field } from '../../../Components/ReusableForm';

export const fields: Field[] = [
  { name: 'language', label: 'Language', type: 'text', required: true },
  { name: 'code', label: 'Language Code', type: 'text', required: true },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];
