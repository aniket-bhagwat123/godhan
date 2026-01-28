import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const fields: Field[] = [
  { name: 'versionNumber', label: 'Version Number', type: 'number_decimal', required: true },
  { name: 'versionUrl', label: 'Version Url', type: 'url', required: true },
  {
    name: 'platform',
    label: 'Platform',
    type: 'select',
    options: [
      { label: 'Android', value: 'android' },
      { label: 'IOS', value: 'ios' },
    ],
    required: true,
  },
  { name: 'description', label: 'Description', type: 'textarea', required: false, limit: 500 },
];

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Version Number', key: 'versionNumber' as keyof ListTypes, type: 'text', setwidth: 150 },
  { label: 'Version Url', key: 'versionUrl' as keyof ListTypes, type: 'copy_url_text', setwidth: 420 },
  { label: 'Platform', key: 'platform' as keyof ListTypes, type: 'text', platform: true },
  { label: 'Description', key: 'description' as keyof ListTypes, type: 'text', collapsible: true, setwidth: 420 },
  // { label: 'Updated', key: 'isUpdated' as keyof ListTypes, type: 'status_yes_no' },
];
