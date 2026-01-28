import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setOrders } from './Reducers';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import { TableColumns } from './utils/formsFields';
import { LogoutUser } from '../../Components/LogoutUser';
import type { OrdersListResponse } from './utils/types';
import CommonDateTime from '../../Components/CommonDateTime';

const OrderManagement: React.FC = () => {
  const { accessToken, orders, limit } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [orderStatus, setOrderStatus] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [startDate, endDate] = dateRange || [];

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<OrdersListResponse>(
      'GET',
      ApiUrls.ORDERS,
      {
        page: currentPage,
        limit: limit,
        orderStatus: orderStatus === '' ? null : orderStatus,
        search: search === '' ? null : search.trim(),
        userId: userId === '' ? null : userId,
        fromDate: startDate ? CommonDateTime(startDate.toISOString() as moment.MomentInput, 'YYYY-MM-DD') : null,
        toDate: endDate ? CommonDateTime(endDate.toISOString() as moment.MomentInput, 'YYYY-MM-DD') : null,
      },
      setLoading,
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
        setLoading(false);
        dispatch(setOrders({}));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, limit, orderStatus, search, userId, endDate, accessToken, dispatch, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  return (
    <div className="w-full relative">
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
        statusOrder
        setOrderStatus={setOrderStatus}
        AllowUserFilter
        userId={userId}
        setUserId={setUserId}
        AllowDateFilter
        dateRange={dateRange}
        setDateRange={setDateRange}
        loading={loading}
        AddButtonTitle=""
      />
    </div>
  );
};

export default OrderManagement;
