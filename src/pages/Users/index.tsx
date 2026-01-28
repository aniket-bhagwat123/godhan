import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setUsers } from './Reducers';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import type { ListTypes, UsersListResponse } from './utils/types';
import { TableColumns } from './utils/formsFields';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../Components/LogoutUser';

const Users: React.FC = () => {
  const { users, accessToken, limit } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isActive, setIsActive] = useState<string>('');
  console.log('formLoading', formLoading);

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<UsersListResponse>(
      'GET',
      ApiUrls.USERS,
      {
        page: currentPage,
        limit: limit,
        search: search.trim(),
        isActive: isActive === '' ? null : isActive === 'active' ? true : false,
        roleName: 'user',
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
          setUsers({
            list: res.data.users,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setUsers({}));
      }
    });
  }, [currentPage, limit, search, dispatch, isActive, accessToken, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const handleToggleStatus = (row: ListTypes) => {
    const { promise, close, setPermissionLoading } = openAlertDialog({
      title: row?.isActive ? 'Deactivate User' : 'Activate User',
      description: 'Are you sure you want to ' + (row?.isActive ? 'deactivate' : 'activate') + ' this user?',
      confirmText: 'Yes',
      cancelText: 'Cancel',
    });

    // Await user choice
    promise.then((clicked) => {
      if (clicked?.action === 'Yes') {
        setPermissionLoading?.(true);
        CommonApiRequest<UsersListResponse>(
          'PUT',
          `${ApiUrls.UPDATE_USERS}/${row?._id}`,
          {
            isActive: !row?.isActive,
          },
          setFormLoading,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        ).then((res) => {
          if (res.status === 200) {
            ListingApiCalling();
            close();
            toast.success(res.message);
          } else if (res.status === 401) {
            LogoutUser(dispatch, navigate, res.message as string);
          } else {
            toast.error(res.message);
            setFormLoading(false);
          }
        });
      }
    });
  };

  return (
    <div className="w-full relative">
      <TableLayout
        searchAllow={true}
        searchHints={'Full Name'}
        columns={TableColumns}
        data={users?.list || []}
        pagination={users?.pagination}
        onPageChange={(page) => {
          setCurrentPage(page);
        }}
        style={{ height: 142 }}
        showNewFilter
        setSearch={setSearch}
        statusFilter
        setIsActive={setIsActive}
        AddButtonTitle=""
        loading={loading}
        statusToggle
        handleToggleStatus={handleToggleStatus}
      />
    </div>
  );
};

export default Users;
