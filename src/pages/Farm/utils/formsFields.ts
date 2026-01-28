import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Image', key: 'imageUrl' as keyof ListTypes, type: 'imageDisplay' },
  { label: 'Farm Name', key: 'farmName' as keyof ListTypes, type: 'text' },
  { label: 'Full Name', key: 'fullName' as keyof ListTypes, type: 'text' },
  { label: 'Farm Address', key: 'farmAddress' as keyof ListTypes, type: 'text' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];
