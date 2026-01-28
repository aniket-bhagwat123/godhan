import type { Field } from '../../../Components/ReusableForm';
import type { Column } from '../../../Components/TableLayout';
import { PrivateRoutesLinks } from '../../../utils/static';
import type { ListTypes } from './types';

export const fields: Field[] = [
  { name: 'profilePic', label: 'Picture', type: 'image', required: false },
  { name: 'fullName', label: 'Full Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'mobile', required: true },
  { name: 'password', label: 'Password', type: 'password', required: true },
  { name: 'address', label: 'Address', type: 'textarea', required: true, limit: 500 },
];

export const fieldsEdit: Field[] = [
  { name: 'profilePic', label: 'Picture', type: 'image', required: false },
  { name: 'fullName', label: 'Full Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'mobile', required: true },
  { name: 'address', label: 'Address', type: 'textarea', required: true, limit: 500 },
  // { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
];

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Image', key: 'imageUrl' as keyof ListTypes, type: 'imageDisplay' },
  {
    label: 'Full Name',
    key: 'fullName' as keyof ListTypes,
    type: 'hyper_link',
    navigateTo: PrivateRoutesLinks.USERS_DETAILS,
  },
  // { label: 'Email', key: 'email' as keyof ListTypes, type: 'text' },
  { label: 'Phone', key: 'phone' as keyof ListTypes, type: 'text' },
  // { label: 'Address', key: 'address' as keyof ListTypes, type: 'text' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status_toggle' },
];
