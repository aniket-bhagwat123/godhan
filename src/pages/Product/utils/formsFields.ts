import type { Column } from '../../../Components/TableLayout';
import { PrivateRoutesLinks } from '../../../utils/static';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Image', key: 'imageUrl' as keyof ListTypes, type: 'imageDisplay' },
  {
    label: 'Product Name',
    key: 'productName' as keyof ListTypes,
    type: 'hyper_link',
    navigateTo: PrivateRoutesLinks.EDIT_PRODUCT,
    setwidth: 250,
  },
  // { label: 'Product Description', key: 'productDescription' as keyof ListTypes, type: 'textDescription' },
  { label: 'Category', key: 'categoryName' as keyof ListTypes, type: 'text' },

  { label: 'Price', key: 'variants' as keyof ListTypes, type: 'Variant_1_price' },

  { label: 'Available Stock', key: 'isStockAvailable' as keyof ListTypes, type: 'status_yes_no' },
  // { label: 'Category', key: 'categoryId' as keyof ListTypes, type: 'getObjectFromName', value: 'categoryName' },
  { label: 'Status', key: 'isActive' as keyof ListTypes, type: 'status' },
];
