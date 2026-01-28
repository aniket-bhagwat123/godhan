import React, { useCallback, useEffect, useState } from 'react';
import { CommonImages, PrivateRoutesLinks } from '../../utils/static';
import { useAppSelector } from '../../redux/appSelector';
import TableLayout from '../../Components/TableLayout';
import { TableColumns } from '../OrderManagement/utils/formsFields';
import CommonScrollbars from '../../Components/CommonScrollbars';
import { Link, useNavigate } from 'react-router-dom';
import type { OrdersListResponse } from '../OrderManagement/utils/types';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import { ApiUrls } from './utils/apis';
import { setOrders } from '../OrderManagement/Reducers';
import { LogoutUser } from '../../Components/LogoutUser';
import type { DashboardApiResponse, DashboardData } from './utils/types';
import { formatIndianNumber } from '../../Components/formatIndianNumber';

const Dashboard: React.FC = () => {
  const { orders, accessToken, limit } = useAppSelector();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [orderStatus, setOrderStatus] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [orderloading, setOrderLoading] = useState<boolean>(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>({
    totalUsers: 0,
    totalProducts: 0,
    totalProductOrders: 0,
    totalAmount: 0,
  });

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<OrdersListResponse>(
      'GET',
      ApiUrls.ORDERS,
      {
        page: currentPage,
        limit: limit,
        orderStatus: orderStatus === '' ? null : orderStatus,
        search: search === '' ? null : search.trim(),
      },
      setOrderLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        dispatch(
          setOrders({
            list: res.data.orders,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setOrderLoading(false);
        dispatch(setOrders({}));
      }
    });
  }, [currentPage, search, limit, orderStatus, accessToken, dispatch, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const DashboardApiCalling = useCallback(() => {
    CommonApiRequest<DashboardApiResponse>('GET', ApiUrls.DASHBOARD, {}, setLoading, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }).then((res) => {
      if (res.status === 200) {
        setDashboardData(res.data as unknown as DashboardData);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
      }
    });
  }, [accessToken, dispatch, navigate]);

  useEffect(() => {
    DashboardApiCalling();
  }, [DashboardApiCalling]);

  const DashboardSkeleton = () => {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="rounded-[12px] border border-gray-300 p-5 flex justify-between items-start bg-gray-100"
          >
            <div className="w-full">
              {/* Title */}
              <div className="h-[16px] w-[120px] bg-gray-200 rounded mb-2" />

              {/* Value */}
              <div className="h-[26px] w-[80px] bg-gray-300 rounded mb-2" />

              {/* Link text */}
              <div className="h-[14px] w-[100px] bg-gray-200 rounded" />
            </div>

            {/* Icon Circle */}
            <div className="h-[45px] w-[45px] bg-gray-300 rounded-full ml-4" />
          </div>
        ))}
      </div>
    );
  };

  return (
    <CommonScrollbars style={{ height: 40 }} className="float-left w-full h-full p-[0px_10px_0px_0px]">
      <div className="min-h-screen float-left w-full" id="dashboard">
        <div className="float-left w-full bg-white p-[14px_14px_18px] rounded-[8px] ml-[10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)] mb-[20px]">
          {/* Header */}
          <h1 className="text-[18px] text-[#000] inter-medium mb-3">Today's Data</h1>
          {/* Top Cards */}
          {loading ? (
            <DashboardSkeleton />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-[12px] bg-[#FFE8ED] border border-[#FFE8ED] p-5 flex justify-between items-start">
                <div>
                  <p className="text-[15px] text-[#000] mb-1">Total Users</p>
                  <h2 className="text-2xl inter-medium text-gray-800">{dashboardData?.totalUsers}</h2>
                  <Link to={PrivateRoutesLinks.USERS} className="text-sm !text-[#847A7A] mt-1">
                    View all users
                  </Link>
                </div>
                <div
                  className={`text-white bg-[#FF3865] h-[45px] w-[45px] flex justify-center items-center p-3 rounded-full`}
                >
                  <img src={CommonImages.icons.user_dashboard} alt="categories" />
                </div>
              </div>
              <div className="rounded-[12px] bg-[#E5EEFF] border border-[#E5EEFF] p-5 flex justify-between items-start">
                <div>
                  <p className="text-[15px] text-[#000] mb-1">Total Products</p>
                  <h2 className="text-2xl inter-medium text-gray-800">{dashboardData?.totalProducts}</h2>
                  <Link to={PrivateRoutesLinks.PRODUCT} className="text-sm !text-[#847A7A] mt-1">
                    View all products
                  </Link>
                </div>
                <div
                  className={`text-white bg-[#4087FC] h-[45px] w-[45px] flex justify-center items-center text-2xl p-3 rounded-full`}
                >
                  <img src={CommonImages.icons.PRODUCT_DASHBOARD} alt="products" />
                </div>
              </div>
              <div className="rounded-[12px] bg-[#EEE5FF] border border-[#EEE5FF] p-5 flex justify-between items-start">
                <div>
                  <p className="text-[15px] text-[#000] mb-1">Total Orders</p>
                  <h2 className="text-2xl inter-medium text-gray-800">{dashboardData?.totalProductOrders}</h2>
                  <Link to={PrivateRoutesLinks.ORDER_MANAGEMENT} className="text-sm !text-[#847A7A] mt-1">
                    View all orders
                  </Link>
                </div>
                <div
                  className={`text-white bg-[#7B2DDB] h-[45px] w-[45px] flex justify-center items-center text-2xl p-3 rounded-full`}
                >
                  <img src={CommonImages.icons.ORDER_DASHBOARD} alt="orders" />
                </div>
              </div>
              <div className="rounded-[12px] bg-[#D8F0E2] border border-[#D8F0E2] p-5 flex justify-between items-start">
                <div>
                  <p className="text-[15px] text-[#000] mb-1">Total Payment</p>
                  {/* <h2 className="text-2xl inter-medium text-gray-800">
                      {formatIndianNumber(dashboardData?.totalAmount || 0)}
                    </h2> */}
                  <div className="relative group max-w-[140px]">
                    <h2
                      className="
          text-2xl inter-medium text-gray-800
          truncate whitespace-nowrap overflow-hidden
          cursor-pointer
        "
                    >
                      {formatIndianNumber(dashboardData?.totalAmount || 0)}
                    </h2>

                    {/* Tooltip */}
                    <div
                      className="
          absolute left-1/2 top-full mt-2
          -translate-x-1/2
          hidden group-hover:block
          bg-black text-white text-sm
          px-3 py-1 rounded
          whitespace-nowrap
          z-50
        "
                    >
                      {formatIndianNumber(dashboardData?.totalAmount || 0)}
                    </div>
                  </div>

                  <p className="text-sm text-[#847A7A] mt-1">View all Payment</p>
                </div>
                <div
                  className={`text-white bg-[#44CB7A] h-[45px] w-[45px] flex justify-center items-center text-2xl p-3 rounded-full`}
                >
                  <img src={CommonImages.icons.PAYMENT_DASHBOARD} alt="payment" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Recently Orders */}
        <div className="float-left w-full bg-white p-[14px_14px_18px] rounded-[8px] ml-[10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)]">
          <div className="float-left w-full">
            <h2 className="text-[18px] text-[#000] inter-medium mb-3">Recently Orders</h2>
            <TableLayout
              searchAllow={true}
              searchHints={'Order Id'}
              columns={TableColumns}
              data={orders?.list || []}
              pagination={orders?.pagination}
              onPageChange={(page) => {
                setCurrentPage(page);
              }}
              style={{ height: 142 }}
              showNewFilter
              setSearch={setSearch}
              AddButtonTitle=""
              statusOrder
              setOrderStatus={setOrderStatus}
              loading={orderloading}
            />
          </div>
        </div>
      </div>
    </CommonScrollbars>
  );
};

export default Dashboard;
