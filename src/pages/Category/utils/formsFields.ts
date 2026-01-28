import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const fields: Field[] = [
  { name: 'categoryName', label: 'Category Name', type: 'text', required: true },
  { name: 'categoryDescription', label: 'Category Description', type: 'textarea', required: false, limit: 500 },
  // { name: 'technicalTags', label: 'Technical Tags', type: 'multiCreate', required: true },
  { name: 'profilePic', label: 'Picture', type: 'image', required: true },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Image', key: 'imageUrl' as keyof ListTypes, type: 'imageDisplay' },
  { label: 'Category Name', key: 'categoryName' as keyof ListTypes, type: 'text', setwidth: 350 },
  // { label: 'Category Description', key: 'categoryDescription' as keyof ListTypes, type: 'text' },
  // { label: 'Technical Tags', key: 'technicalTags' as keyof ListTypes, type: 'text' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];
