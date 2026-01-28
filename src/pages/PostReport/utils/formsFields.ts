import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const fields: Field[] = [
  { name: 'reportText', label: 'Report Text', type: 'text', required: true },
  { name: 'description', label: 'Description', type: 'textarea', required: false, limit: 120 },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Report Text', key: 'reportText' as keyof ListTypes, type: 'text', setwidth: 350 },
  { label: 'Description', key: 'description' as keyof ListTypes, type: 'text', collapsible: true, setwidth: 420 },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];
