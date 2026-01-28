import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setAppVersions } from './Reducers';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import type { AppVersionListResponse, DeleteAppVersionResponse, ListTypes } from './utils/types';
import { TableColumns } from './utils/formsFields';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../Components/LogoutUser';
import FormModal from '../../Components/FormModal';
import type { FormModalStateProps } from '../../utils/types';
import { fields } from './utils/formsFields';
import { Trash } from 'lucide-react';

const AppVersions: React.FC = () => {
  const { appVersions, accessToken, limit } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [FormModalState, setFormModalState] = useState<FormModalStateProps>({
    open: false,
    title: '',
    buttonText: '',
    data: {},
  });

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<AppVersionListResponse>(
      'GET',
      ApiUrls.APP_VERSION_LIST,
      {
        page: currentPage,
        limit: limit,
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
          setAppVersions({
            list: res.data.list,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setAppVersions({}));
      }
    });
  }, [currentPage, limit, dispatch, accessToken, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  // Common table action buttons with functions
  const renderBody = (row: ListTypes) => {
    if (!row._id) return null;

    const handleDelete = async () => {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: 'Delete App Version',
        description: 'Are you sure you want to delete this app version?',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes, Delete') {
          setPermissionLoading?.(true);
          CommonApiRequest<DeleteAppVersionResponse>(
            'DELETE',
            ApiUrls.DELETE_APP_VERSION + `/${row._id}`,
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

  // Add and update category fucntion
  const handleSubmit = (data: Record<string, unknown>) => {
    const updatePayload = { ...data, versionNumber: Number(data.versionNumber) };
    CommonApiRequest<AppVersionListResponse>('POST', ApiUrls.ADD_APP_VERSION, updatePayload, setFormLoading, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }).then((res) => {
      if (res.status === 200) {
        AddUpdateModalClose();
        ListingApiCalling();
        toast.success(res.message);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        toast.error(res.data.message);
        setFormLoading(false);
      }
    });
  };

  // Add update modal open function
  const AddUpdateModalOpen = () => {
    setFormModalState({ open: true, title: 'Add Version', buttonText: 'Add Version', data: {} });
  };

  // modal close function
  const AddUpdateModalClose = () => {
    setFormModalState({ open: false, title: '', buttonText: '', data: {} });
  };

  return (
    <div className="w-full relative">
      <TableLayout
        columns={TableColumns}
        data={appVersions?.list || []}
        pagination={appVersions?.pagination}
        onPageChange={(page) => {
          setCurrentPage(page);
        }}
        action
        actionBody={renderBody}
        style={{ height: 142 }}
        showNewFilter
        AddButtonTitle="Add Version"
        loading={loading}
        AllowCollapsible
        ButtonOnClick={() => AddUpdateModalOpen()}
      />

      {FormModalState?.open && (
        <FormModal
          open={FormModalState.open}
          onClose={() => AddUpdateModalClose()}
          title={FormModalState.title}
          buttonText={FormModalState.buttonText}
          data={FormModalState.data}
          loading={formLoading}
          fields={fields}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

export default AppVersions;
