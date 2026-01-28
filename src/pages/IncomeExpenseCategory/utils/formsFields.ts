import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Category Name', key: 'categoryName' as keyof ListTypes, type: 'text' },
  { label: 'Type', key: 'type' as keyof ListTypes, type: 'text_capitalize' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];

export const fields: Field[] = [
  {
    name: 'type',
    label: 'Type',
    type: 'select',
    options: [
      { label: 'Income', value: 'income' },
      { label: 'Expense', value: 'expense' },
    ],
    required: true,
  },
  { name: 'categoryName', label: 'Category Name', type: 'text', required: true },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];
