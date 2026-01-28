// export default OrderDetails;
import React, { useCallback, useEffect, useState } from 'react';
import CommonScrollbars from '../../Components/CommonScrollbars';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { LogoutUser } from '../../Components/LogoutUser';
import { useAppSelector } from '../../redux/appSelector';
import type { AppDispatch } from '../../redux/store';
import type { Product, ProductOrder, ProductOrderResponse } from './utils/types';
import { toast } from 'react-toastify';
import { openAlertDialog } from '../../Components/permissionModal';
import { CommonImages, PrivateRoutesLinks } from '../../utils/static';
import CommonDateTime from '../../Components/CommonDateTime';
import OrderTracker from './OrderTracker';
import moment from 'moment';
import StatusBadge, { type OrderStatusBadgeProps } from '../../Components/StatusBadge';

// === Helper ===
const formatCurrency = (amount: number) => {
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// === Loading Skeleton ===
const LoadingSkeleton = () => {
  return (
    <div className="min-h-screen ml-[10px] animate-pulse">
      {/* Breadcrumb */}
      <div className="mb-3 text-sm text-gray-500">
        Order &gt; <span className="font-medium text-[var(--mainBg-color)]">Order Details</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Left Skeleton */}
        <div className="flex-1 lg:w-2/3 space-y-5">
          {/* Items Summary Skeleton */}
          <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
            <div className="h-6 w-40 bg-gray-200 rounded mb-5" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3 items-center border-b border-gray-200 pb-3 mb-3">
                <div className="w-16 h-16 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 bg-gray-200 rounded" />
                  <div className="h-4 w-1/3 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>

          {/* Customer Detail Skeleton */}
          <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
            <div className="h-6 w-56 bg-gray-200 rounded mb-5" />
            <div className="flex gap-3 items-center mb-3">
              <div className="w-10 h-10 rounded-full bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/2 bg-gray-200 rounded" />
                <div className="h-4 w-1/3 bg-gray-200 rounded" />
              </div>
            </div>
            <div className="h-4 w-1/3 bg-gray-200 rounded" />
          </div>
        </div>

        {/* Right Skeleton */}
        <div className="lg:w-1/3">
          <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 mb-5">
            <div className="h-6 w-40 bg-gray-200 rounded mb-5" />
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-4 w-full bg-gray-200 rounded mb-3" />
            ))}
          </div>

          <div className="bg-white p-5 rounded-lg shadow-lg border border-gray-200 h-fit w-full max-w-sm mx-auto animate-pulse">
            <div className="h-6 w-40 bg-gray-200 rounded mb-5" />

            <div className="space-y-6">
              {[1, 2, 3].map((_, index) => (
                <div key={index} className="flex">
                  {/* Circle skeleton */}
                  <div className="w-9 h-9 rounded-full bg-gray-200 mr-4" />

                  {/* Text skeleton */}
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-32 bg-gray-200 rounded" />
                    <div className="h-3 w-44 bg-gray-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// === UI Components ===
const ItemsSummaryCard: React.FC<{ items: Product[]; orderId: string; orderDate: string }> = ({
  items,
  orderId,
  orderDate,
}) => (
  <div className="bg-white p-3 rounded-lg shadow-sm">
    <div className="flex rounded-[7px_7px_0_0] justify-between items-center border-b p-3 border-gray-200 bg-[#F1F1F6]">
      <h3 className="text-[15px] inter-medium text-gray-800">Items Summary</h3>
      <div className="text-[12px] text-[#414150] flex flex-col items-end sm:flex-row sm:gap-2">
        <span className="inter-semibold">Order ID:</span>#{orderId}
        <hr className="w-[1px] h-4 bg-gray-300 border-gray-300" />
        <span className="inter-semibold">Order Date:</span>
        {CommonDateTime(orderDate as moment.MomentInput, 'DD MMM YYYY, hh:mm A')}
      </div>
    </div>

    <div className="space-y-4">
      {items.map((item) => (
        <div
          key={item._id}
          className="flex items-center gap-3 border !border-t-0 border-gray-200 last:border-b-1 p-3 !mb-0"
        >
          <img
            src={(item as { product: { imageUrl: string } }).product.imageUrl}
            alt={(item as { product: { productName: string } }).product.productName}
            className="w-16 h-16 object-cover rounded-full border border-gray-200"
          />
          <div className="flex-grow flex items-start justify-between">
            <div className="flex flex-row gap-3 w-[40%]">
              <p className="font-medium text-[14px] text-gray-800 w-[100%] break-all flex flex-col">
                <span>{(item as { product: { productName: string } }).product.productName}</span>
                <span className="text-[#847A7A] mt-1">
                  Product Variant: {(item as { selectedVariant: { size: string | number } }).selectedVariant?.size}
                </span>
              </p>
            </div>
            <div className="flex items-start gap-5 text-sm">
              <p className="text-gray-700">
                Price:{' '}
                <span className="text-red-600 font-bold">
                  ₹{(item as { selectedVariant: { price: string | number } }).selectedVariant?.price}
                </span>
                <span className="text-[#847A7A] font-bold line-through ml-2">
                  ₹{(item as { selectedVariant: { finalPrice: string | number } }).selectedVariant?.finalPrice}
                </span>
              </p>
              <p className="text-gray-700 font-bold">
                Qty: {(item as unknown as { quantity: string | number }).quantity || 1}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const CustomerShippingCards = ({
  data,
  setLoading,
  apiCalling,
}: {
  data: ProductOrder;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  apiCalling: () => void;
}) => {
  const { accessToken } = useAppSelector();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const upateOrderStatus = (value: string) => {
    if (value !== '') {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: `Order ${value}`,
        description: `Are you sure you want to ${value} this  Order?`,
        confirmText: 'Yes',
        cancelText: 'Cancel',
      });

      let updatePayload = {};

      if (value === 'delivered') {
        updatePayload = {
          orderStatus: value,
          OrderDeliveredTimeStamp: new Date().toISOString(),
        };
      } else {
        updatePayload = {
          orderStatus: value,
          OrderDispatchTimeStamp: new Date().toISOString(),
        };
      }

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes') {
          setPermissionLoading?.(true);
          CommonApiRequest<ProductOrderResponse>(
            'PUT',
            `${ApiUrls.UPDATE_ORDERS}/${data._id}`,
            updatePayload,
            setLoading,
            { headers: { Authorization: `Bearer ${accessToken}` } }
          ).then((res) => {
            if (res.status === 200) {
              apiCalling();
              toast.success(res.message);
              close();
            } else if (res.status === 401) {
              LogoutUser(dispatch, navigate, res.message as string);
            } else {
              toast.error(res.message);
              setLoading(false);
              close();
            }
          });
        }
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex-1 min-w-1/2">
        <div className="flex rounded-[7px_7px_0_0] justify-between items-center border-b p-3 border-gray-200 bg-[#F1F1F6]">
          <h3 className="text-[15px] inter-medium text-gray-800">Customer Details & Payment Method</h3>
          <div className="text-[12px] text-[#414150] flex flex-col items-end sm:flex-row sm:gap-2">
            <span className="inter-semibold">Transaction ID :</span>
            {data.paymentLinkId}
          </div>
        </div>

        <div className="flex flex-col space-y-4">
          <div className="flex justify-between items-center gap-3 bg-white p-3 rounded-[0px_0px_7px_7px] border border-t-0 border-gray-200">
            <div className="flex items-center gap-2 justify-between text-sm">
              {/* <img
                src={CommonImages.icons.sampleImage} // sample image
                alt={data.firstName}
                className="w-10 h-10 rounded-full object-cover"
              /> */}
              <div className="flex flex-col">
                <p className="font-medium text-sm text-gray-800 mb-[2px]">
                  {data.firstName} {data.lastName}
                </p>
                <p className="text-xs text-gray-500">{data.mobileNumber}</p>
              </div>
            </div>
            <div className="flex flex-col justify-between text-sm">
              <p className="text-gray-600 text-sm mb-[4px] flex items-center gap-2">
                Payment Method:{' '}
                <span className="font-bolder text-gray-800 text-orange-600 capitalize">
                  {/* {data.paymentMethod?.split('_').join(' ')} */}
                  {/* Razorpay */}
                  <img src={CommonImages.icons.razorPay} alt="razorpay" width={100} />
                </span>
              </p>

              <p className="text-gray-600 text-sm flex items-center gap-2">
                Payment Status:
                <StatusBadge backgroundNone={false} status={data.paymentStatus as OrderStatusBadgeProps['status']} />
              </p>
            </div>
          </div>

          <div
            className={`flex ${data.orderStatus !== 'delivered' && data.orderStatus !== 'cancelled' && data.orderStatus !== 'Processing' ? 'justify-between' : 'justify-end'} text-sm`}
          >
            <p className="text-gray-600 text-sm">
              Order Status:{' '}
              <StatusBadge backgroundNone={false} status={data.orderStatus as OrderStatusBadgeProps['status']} />
            </p>

            {data.orderStatus !== 'delivered' &&
              data.orderStatus !== 'cancelled' &&
              data.orderStatus !== 'Processing' && (
                <p className="text-gray-600 text-sm">
                  Delivery Status:
                  <span className="font-semibold capitalize">
                    <select
                      className="border border-gray-300 rounded-md px-2 py-1 ml-2"
                      value={data.orderStatus}
                      onChange={(e) => upateOrderStatus(e.target.value)}
                    >
                      <option value="">Select Status</option>
                      <option value="placed" disabled>
                        Order Received
                      </option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </span>
                </p>
              )}
          </div>
        </div>
      </div>

      <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex-1 min-w-1/2 mb-5">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-3 mb-4 border-gray-200">Shipping Address</h3>
        <div className="space-y-1 text-sm text-gray-600">
          <p className="font-medium text-gray-800">
            {data?.shippingAddress?.fullName}, {data?.shippingAddress?.addressLine1},{' '}
            {data?.shippingAddress?.addressLine2}
          </p>
        </div>
      </div>
    </div>
  );
};

const OrderSummaryCard = ({ summary }: { summary: ProductOrder }) => {
  const totalshippingCharges = summary?.products.reduce((sum, item) => sum + (item.shippingCharges || 0), 0);

  const subtotal = summary?.products.reduce((sum, item) => {
    const price = item?.selectedVariant?.price || 0;
    const qty = item?.quantity || 1;
    return sum + price * qty;
  }, 0);

  // GST calculated on selectedVariant.price
  const totalgst = summary?.products.reduce((sum, item) => {
    const price = item?.selectedVariant?.price || 0;
    const gst = item?.product?.gst || 0; // GST in %
    const qty = item?.quantity || 1;

    return sum + (price * qty * gst) / 100;
  }, 0);

  const PaybalAmount = totalshippingCharges + totalgst + subtotal;

  return (
    <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex-1 min-w-1/2 mb-5">
      <h3 className="text-lg rounded-[7px_7px_0_0] justify-between items-center border-b p-3 text-[15px] inter-medium text-gray-800 border-gray-200 bg-[#F1F1F6]">
        Order Summary
      </h3>

      <div className="space-y-3 text-sm text-gray-600">
        <div className="flex justify-between items-center gap-3 border !border-t-0 border-gray-200 last:border-b-1 p-3 !mb-0">
          <span>Subtotal</span>
          <span className="font-medium text-gray-800">₹{formatCurrency(subtotal)}</span>
        </div>

        <div className="flex justify-between items-center gap-3 border !border-t-0 border-gray-200 last:border-b-1 p-3 !mb-0">
          <span>Shipping Charges</span>
          <span className="font-medium text-gray-800">₹{formatCurrency(totalshippingCharges)}</span>
        </div>

        <div className="flex justify-between items-center gap-3 border !border-t-0 border-gray-200 last:border-b-1 p-3 !mb-0">
          <span>GST</span>
          <span className="font-medium text-gray-800">₹{totalgst}</span>
          {/* % */}
        </div>

        <div className="flex justify-between items-center gap-3 border !border-t-0 border-gray-200 last:border-b-1 p-3 !mb-0 text-base font-bold text-gray-900">
          <span>Total Amount Payable</span>
          <span>₹{formatCurrency(PaybalAmount)}</span>
        </div>
      </div>
    </div>
  );
};

// === Main Component ===
const OrderDetails: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [productDetails, setproductDetails] = useState<ProductOrder | null>(null);
  const { accessToken } = useAppSelector();
  const params = useParams<{ id: string }>();

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<ProductOrderResponse>('GET', `${ApiUrls.GET_ORDERS_DETAILS}/${params.id}`, {}, setLoading, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).then((res) => {
      if (res.status === 200) {
        setproductDetails(res.data.productOrder as ProductOrder);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        setproductDetails(null);
      }
    });
  }, [accessToken, dispatch, navigate, params.id]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  // === Show Loading Skeleton ===
  if (loading) return <LoadingSkeleton />;

  if (!productDetails) return null;

  const { products, orderId, createdAt } = productDetails;

  return (
    <div className="min-h-screen ml-[10px]">
      <div className="mb-3 text-sm text-gray-500">
        <Link to={PrivateRoutesLinks.ORDER_MANAGEMENT} className="!text-[#000000]">
          Order
        </Link>
        {' > '}
        <span className="font-medium text-[var(--mainBg-color)]">Order Details</span>
      </div>

      <CommonScrollbars style={{ height: 57 }}>
        <div className="flex flex-col lg:flex-row gap-5">
          <div className="flex-1 lg:w-2/3 space-y-5">
            <ItemsSummaryCard items={products} orderId={orderId} orderDate={createdAt} />
            <CustomerShippingCards data={productDetails} setLoading={setLoading} apiCalling={ListingApiCalling} />
          </div>

          <div className="lg:w-1/3">
            <OrderSummaryCard summary={productDetails} />
            <OrderTracker orderStatus={productDetails?.orderStatus} data={productDetails} />
          </div>
        </div>
      </CommonScrollbars>
    </div>
  );
};

export default OrderDetails;
