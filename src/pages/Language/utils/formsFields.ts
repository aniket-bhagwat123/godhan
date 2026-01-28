import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const fields: Field[] = [
  { name: 'language', label: 'Language', type: 'text', required: true },
  { name: 'code', label: 'Language Code', type: 'text', required: true },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Language', key: 'language' as keyof ListTypes, type: 'text' },
  { label: 'Language Code', key: 'code' as keyof ListTypes, type: 'text' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];
