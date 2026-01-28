import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Helper Category Name', key: 'HelperCategoryName' as keyof ListTypes, type: 'text' },
  {
    label: 'Helper Category Description',
    key: 'HelperCategoryDescription' as keyof ListTypes,
    type: 'text',
    setwidth: 500,
    collapsible: true,
  },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];

export const fields: Field[] = [
  { name: 'HelperCategoryName', label: 'Helper Category Name', type: 'text', required: true },
  {
    name: 'HelperCategoryDescription',
    label: 'Helper Category Description',
    type: 'textarea',
    required: true,
    limit: 500,
  },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];
