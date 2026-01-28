import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Image', key: 'imageUrl' as keyof ListTypes, type: 'imageDisplay' },
  { label: 'Cattle Name', key: 'cattleName' as keyof ListTypes, type: 'text' },
  { label: 'Cattle Type', key: 'cattleType' as keyof ListTypes, type: 'text' },
  { label: 'Cattle Breed', key: 'cattleBreed' as keyof ListTypes, type: 'text' },
  { label: 'Farm Name', key: 'farmID' as keyof ListTypes, type: 'getObjectFromName', value: 'farmName' },
  { label: 'Weight', key: 'weight' as keyof ListTypes, type: 'text' },
  { label: 'Year', key: 'year' as keyof ListTypes, type: 'text' },
  { label: 'Month', key: 'month' as keyof ListTypes, type: 'text' },
  { label: 'Year', key: 'year' as keyof ListTypes, type: 'text' },
  { label: 'Location', key: 'lactation' as keyof ListTypes, type: 'text' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];
