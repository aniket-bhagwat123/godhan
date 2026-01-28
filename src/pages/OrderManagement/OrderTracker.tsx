import React from 'react';
import { Truck, CheckCircle, ListOrdered } from 'lucide-react';
import CommonDateTime from '../../Components/CommonDateTime';
import type { ProductOrder } from './utils/types';

type OrderStatusKey = 'placed' | 'dispatched' | 'delivered';

interface TrackingStep {
  key: OrderStatusKey;
  title: string;
  description: string;
  Icon: React.ElementType;
}

interface OrderTrackerProps {
  orderStatus: OrderStatusKey;
  data: ProductOrder;
}

const trackingSteps: TrackingStep[] = [
  {
    key: 'placed',
    title: 'Order Received',
    description: 'We have received your order',
    Icon: ListOrdered,
  },
  {
    key: 'dispatched',
    title: 'Dispatch',
    description: 'Your order is on its way',
    Icon: Truck,
  },
  {
    key: 'delivered',
    title: 'Delivered',
    description: 'Order delivered successfully',
    Icon: CheckCircle,
  },
];

const stepsOrder: OrderStatusKey[] = ['placed', 'dispatched', 'delivered'];

const isStepComplete = (stepKey: OrderStatusKey, current: OrderStatusKey) =>
  stepsOrder.indexOf(stepKey) <= stepsOrder.indexOf(current);

const OrderTracker: React.FC<OrderTrackerProps> = ({ orderStatus, data }) => {
  const getTimestampForStep = (step: OrderStatusKey) => {
    // if (step === 'placed') return data?.createdAt;
    // if (step === 'dispatched') return (data as unknown as { OrderDispatchTimeStamp: string })?.OrderDispatchTimeStamp;
    // if (step === 'delivered') return (data as unknown as { OrderDeliveredTimeStamp: string })?.OrderDeliveredTimeStamp;
    // return null;
    const dispatchTime = (data as unknown as { OrderDispatchTimeStamp: string })?.OrderDispatchTimeStamp;
    const deliveredTime = (data as unknown as { OrderDeliveredTimeStamp: string })?.OrderDeliveredTimeStamp;

    if (step === 'placed') return data?.createdAt;

    // 🔥 If direct placed → delivered, use delivered timestamp as dispatch timestamp
    if (step === 'dispatched') {
      if (dispatchTime) return dispatchTime;
      if (!dispatchTime && deliveredTime) return deliveredTime; // fallback
      return null;
    }

    if (step === 'delivered') return deliveredTime;

    return null;
  };

  return (
    <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex-1 min-w-1/2 mb-5">
      <h3 className="text-lg rounded-[7px_7px_0_0] border-gray-200 border-b p-3 text-[15px] inter-medium text-gray-800 bg-[#F1F1F6]">
        Order Tracking
      </h3>

      <div className="relative gap-3 border !border-t-0 border-gray-200 p-3 !mb-0">
        {trackingSteps.map((step, index) => {
          const isActive = step.key === orderStatus;
          const isComplete = isStepComplete(step.key, orderStatus);
          const timestamp = getTimestampForStep(step.key);

          const brandColor = 'red-500';

          return (
            <div key={step.key} className="flex relative">
              {index < trackingSteps.length - 1 && (
                <div className="absolute left-[16px] top-11 bottom-0 flex justify-center">
                  <div
                    className={`w-0.5 mt-[-4px] border border-dashed ${
                      isComplete ? `border-${brandColor}` : 'border-gray-300'
                    } h-full`}
                  />
                </div>
              )}

              <div className="flex-shrink-0 mr-4">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    isComplete ? `bg-[#ffe9e1]` : 'bg-gray-200'
                  }`}
                >
                  <step.Icon className={isComplete ? `text-${brandColor}` : 'text-gray-500'} size={18} />
                </div>
              </div>

              <div className={`flex-grow ${index === 2 ? '!pb-0' : 'pb-8'}`}>
                <h3 className={`text-[14px] ${isComplete ? 'text-gray-900 inter-medium' : 'text-gray-500'}`}>
                  {step.title}
                </h3>

                {/* 🔥 ALWAYS SHOW placed + delivered descriptions */}
                {step.key === 'placed' || step.key === 'delivered' || (step.key === 'dispatched' && !timestamp) ? (
                  <p className="text-[12px] mt-0.5 text-gray-700">{step.description}</p>
                ) : isActive ? (
                  ''
                ) : // dispatched → only when active
                // <p className="text-[12px] mt-0.5 text-gray-700">{step.description}</p>
                null}

                {/* 🔥 Timestamp for completed or active */}
                {(isComplete || isActive) && timestamp && (
                  <p className="text-xs text-gray-500 mt-1">{CommonDateTime(timestamp, 'DD MMM YYYY, hh:mm A')}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTracker;
