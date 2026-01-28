import type { Column } from '../../../Components/TableLayout';
import type { ListTypes } from './types';

export const TableColumns: Column<ListTypes>[] = [
  { label: 'Order Id', key: '_id' as keyof ListTypes, type: 'hyperlink_orders' },
  { label: 'Date Time', key: 'createdAt' as keyof ListTypes, type: 'date_time' },
  { label: 'Full Name', key: 'fullName' as keyof ListTypes, type: 'fullName(firstName + lastName)' },
  { label: 'Order Status', key: 'orderStatus' as keyof ListTypes, type: 'order_status' },
  { label: 'Payment Status', key: 'paymentStatus' as keyof ListTypes, type: 'payment_status' },
  { label: 'Amount', key: 'amount' as keyof ListTypes, type: 'amount' },
];
