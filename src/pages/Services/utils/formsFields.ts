import type { Column } from '../../../Components/TableLayout';
import type { SelectOptionType } from '../../Product/utils/types';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Image', key: 'imageUrl' as keyof ListTypes, type: 'imageDisplay' },
  { label: 'Service Name', key: 'serviceTitle' as keyof ListTypes, type: 'text' },
  {
    label: 'Service Description',
    key: 'serviceDescription' as keyof ListTypes,
    type: 'text',
    setwidth: 500,
    collapsible: true,
  },
  {
    label: 'Helper Category',
    key: 'helperCategoryId' as keyof ListTypes,
    type: 'getObjectFromName',
    value: 'HelperCategoryName',
  },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];

export const fieldsManage = (options: SelectOptionType[]) => [
  { name: 'serviceTitle', label: 'Service Name', type: 'text', required: true },
  { name: 'serviceDescription', label: 'Service Description', type: 'textarea', required: true, limit: 500 },
  {
    name: 'helperCategoryId',
    label: 'Helper Category',
    type: 'select',
    options: options,
    required: true,
  },
  { name: 'profilePic', label: 'Picture', type: 'image', required: false },
  { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];
