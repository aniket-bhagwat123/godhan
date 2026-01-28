import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const fields: Field[] = [
  { name: 'firstName', label: 'First Name', type: 'text', required: true },
  { name: 'middleName', label: 'Middle Name', type: 'text', required: true },
  { name: 'lastName', label: 'Last Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'mobile', required: true },
  { name: 'address', label: 'Address', type: 'textarea', required: true, limit: 500 },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];

export const TableColumns: Column<ListTypes>[] = [
  { label: 'First Name', key: 'firstName' as keyof ListTypes, type: 'text' },
  { label: 'Middle Name', key: 'middleName' as keyof ListTypes, type: 'text' },
  { label: 'Last Name', key: 'lastName' as keyof ListTypes, type: 'text' },
  { label: 'Email', key: 'email' as keyof ListTypes, type: 'text' },
  { label: 'Phone', key: 'phone' as keyof ListTypes, type: 'text' },
  { label: 'Address', key: 'address' as keyof ListTypes, type: 'text' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];
