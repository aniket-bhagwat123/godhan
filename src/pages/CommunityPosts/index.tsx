import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import { LogoutUser } from '../../Components/LogoutUser';
import { TableColumns } from './utils/fromsFields';
import { ApiUrls } from './utils/apis';
import type { DeleteCommunityPostResponse, ListTypes, PostListApiResponse } from './utils/types';
import { setPosts } from './Reducers';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { Trash } from 'lucide-react';

const CommunityPosts: React.FC = () => {
  const { posts, accessToken, limit } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isActive, setIsActive] = useState<string>('');
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [userId, setUserId] = useState<string>('');

  console.log('formLoading', formLoading);

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<PostListApiResponse>(
      'GET',
      ApiUrls.POST,
      {
        page: currentPage,
        limit: limit,
        isActive: isActive === '' ? null : isActive === 'active' ? true : false,
        userId: userId,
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
          setPosts({
            list: res.data.posts,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setPosts({}));
      }
    });
  }, [currentPage, limit, isActive, userId, accessToken, dispatch, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const handleToggleStatus = (row: ListTypes) => {
    const { promise, close, setPermissionLoading } = openAlertDialog({
      title: row?.isActive ? 'Deactivate Post' : 'Activate Post',
      description: 'Are you sure you want to ' + (row?.isActive ? 'deactivate' : 'activate') + ' this post?',
      confirmText: 'Yes',
      cancelText: 'Cancel',
    });

    // Await user choice
    promise.then((clicked) => {
      if (clicked?.action === 'Yes') {
        setPermissionLoading?.(true);
        CommonApiRequest<PostListApiResponse>(
          'PUT',
          `${ApiUrls.UPDATE_POST}/${row?.id}`,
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

  // Common table action buttons with functions
  const renderBody = (row: ListTypes) => {
    if (!row.id) return null;

    const handleDelete = async () => {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: 'Delete Community Post',
        description: 'Are you sure you want to delete this community post?',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes, Delete') {
          setPermissionLoading?.(true);
          CommonApiRequest<DeleteCommunityPostResponse>(
            'DELETE',
            ApiUrls.DELETE_POST + `/${row.id}`,
            {},
            setFormLoading,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          )
            .then((res) => {
              if (res.status === 200) {
                ListingApiCalling();
                toast.success(res.message);
                close();
              } else if (res.status === 401) {
                LogoutUser(dispatch, navigate, res.message as string);
              } else {
                toast.error(res.message || res.data.message);
                setFormLoading(false);
                setPermissionLoading?.(false);
                setTimeout(() => {
                  close();
                }, 500);
              }
            })
            .catch((err) => {
              setFormLoading(false);
              toast.error(err.message || 'Something went wrong');
            });
        }
      });
    };

    return (
      <div style={{ display: 'flex', justifyContent: 'left', columnGap: '8px' }}>
        <span className="text-center cursor-pointer text-[var(--mainBg-color)]" onClick={handleDelete}>
          <Trash className="h-[20px] w-[20px]" />
        </span>
      </div>
    );
  };

  return (
    <div className="w-full relative">
      <TableLayout
        columns={TableColumns}
        data={posts?.list || []}
        pagination={posts?.pagination}
        onPageChange={(page) => {
          setCurrentPage(page);
        }}
        action
        actionBody={renderBody}
        style={{ height: 142 }}
        showNewFilter
        statusFilter
        setIsActive={setIsActive}
        AddButtonTitle=""
        statusToggle
        handleToggleStatus={handleToggleStatus}
        AllowUserFilter
        setUserId={setUserId}
        userId={userId}
        loading={loading}
      />
    </div>
  );
};

export default CommunityPosts;
