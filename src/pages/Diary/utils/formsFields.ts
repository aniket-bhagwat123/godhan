import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Image', key: 'imageUrl' as keyof ListTypes, type: 'imageDisplay' },
  { label: 'Category', key: 'category' as keyof ListTypes, type: 'text' },
  { label: 'Farm Name', key: 'farmID' as keyof ListTypes, type: 'getObjectFromName', value: 'farmName' },
  { label: 'Other Details', key: 'otherDetails' as keyof ListTypes, type: 'text' },
  { label: 'Amount', key: 'amount' as keyof ListTypes, type: 'text' },
  { label: 'Date', key: 'date' as keyof ListTypes, type: 'date' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];
