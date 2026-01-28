import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Breed Name', key: 'breedName' as keyof ListTypes, type: 'text' },
  { label: 'Type', key: 'type' as keyof ListTypes, type: 'text_capitalize' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];

export const fields: Field[] = [
  {
    name: 'type',
    label: 'Type',
    type: 'select',
    options: [
      { label: 'Cow', value: 'cow' },
      { label: 'Buffalo', value: 'buffalo' },
    ],
    required: true,
  },
  { name: 'breedName', label: 'Breed Name', type: 'text', required: true },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];
