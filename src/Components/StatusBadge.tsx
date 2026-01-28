import React from 'react';

export interface OrderStatusBadgeProps {
  status:
    | 'created'
    | 'delivered'
    | 'cancelled'
    | 'in-transit'
    | 'paid'
    | 'unpaid'
    | 'failed'
    | 'cash'
    | 'shipped'
    | 'success'
    | 'processed'
    | 'dispatched'
    | 'placed'
    | 'in_process'
    | 'Processing';
  backgroundNone?: boolean;
}

const statusStyles: Record<OrderStatusBadgeProps['status'], string> = {
  created: 'text-blue-600 bg-blue-100',
  placed: 'text-blue-600 bg-blue-100',
  delivered: 'text-green-600 bg-green-100',
  cancelled: 'text-red-600 bg-red-100',
  'in-transit': 'text-amber-600 bg-amber-100',
  paid: 'text-green-600 bg-green-100',
  unpaid: 'text-amber-600 bg-amber-100',
  failed: 'text-red-600 bg-red-100',
  cash: 'text-blue-600 bg-blue-100',
  shipped: 'text-amber-600 bg-amber-100',
  success: 'text-green-600 bg-green-100',
  dispatched: 'text-amber-600 bg-amber-100',
  processed: 'text-orange-600 bg-orange-100',
  in_process: 'text-orange-600 bg-orange-100',
  Processing: 'text-orange-600 bg-orange-100',
};

const RemoveBgstatusStyles: Record<OrderStatusBadgeProps['status'], string> = {
  created: 'text-blue-600',
  placed: 'text-blue-600',
  delivered: 'text-green-600',
  cancelled: 'text-red-600',
  'in-transit': 'text-amber-600',
  paid: 'text-green-600',
  unpaid: 'text-amber-600',
  failed: 'text-red-600',
  cash: 'text-blue-600',
  shipped: 'text-amber-600',
  success: 'text-green-600',
  dispatched: 'text-amber-600',
  processed: 'text-orange-600',
  in_process: 'text-orange-600',
  Processing: 'text-orange-600',
};

const StatusBadge: React.FC<OrderStatusBadgeProps> = ({ status, backgroundNone = true }) => {
  return (
    <>
      {backgroundNone ? (
        <span
          className={`px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap capitalize ${statusStyles[status]}`}
        >
          {status === 'placed' ? 'Order Received' : status.includes('_') ? status.split('_').join(' ') : status}
        </span>
      ) : (
        <span
          className={`font-semibold font-medium rounded-full whitespace-nowrap capitalize ${RemoveBgstatusStyles[status]}`}
        >
          {status === 'placed' ? 'Order Received' : status.includes('_') ? status.split('_').join(' ') : status}
        </span>
      )}
    </>
  );
};

export default StatusBadge;
