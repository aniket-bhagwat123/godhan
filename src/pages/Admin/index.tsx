import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setAdminUsers } from './Reducers';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import type { DeleteUsersResponse, ListTypes, UsersListResponse } from './utils/types';
import { fields, fieldsEdit, TableColumns } from './utils/formsFields';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../Components/LogoutUser';
import type { FormModalStateProps } from '../../utils/types';
import FormModal from '../../Components/FormModal';
import { SquarePen, Trash } from 'lucide-react';

const AdminUsers: React.FC = () => {
  const { adminUsers, accessToken, limit } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isActive, setIsActive] = useState<string>('');
  const [FormModalState, setFormModalState] = useState<FormModalStateProps>({
    open: false,
    title: '',
    buttonText: '',
    data: {},
  });

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<UsersListResponse>(
      'GET',
      ApiUrls.USERS,
      {
        page: currentPage,
        limit: limit,
        search: search.trim(),
        isActive: isActive === '' ? null : isActive === 'active' ? true : false,
        roleName: 'admin',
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
          setAdminUsers({
            list: res.data.users,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setAdminUsers({}));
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
            toast.error(res.message || res.data.message);
            setFormLoading(false);
            setPermissionLoading?.(false);
            setTimeout(() => {
              close();
            }, 500);
          }
        });
      }
    });
  };

  // Common table action buttons with functions
  const renderBody = (row: ListTypes) => {
    if (!row._id) return null;

    const handleDelete = async () => {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: 'Delete Admin',
        description: 'Are you sure you want to delete this admin?',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes, Delete') {
          setPermissionLoading?.(true);
          CommonApiRequest<DeleteUsersResponse>('DELETE', ApiUrls.DELETE_USERS + `/${row._id}`, {}, setFormLoading, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          })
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
        <span
          className="text-center cursor-pointer text-[var(--Table-Header-Button-Bg)]"
          onClick={() => AddUpdateModalOpen('edit', row)}
        >
          <SquarePen className="h-[20px] w-[20px]" />
        </span>
        <span className="text-[#D9D9D9]">|</span>
        <span className="text-center cursor-pointer text-[var(--mainBg-color)]" onClick={handleDelete}>
          <Trash className="h-[20px] w-[20px]" />
        </span>
      </div>
    );
  };

  // Add and update admin fucntion
  const handleSubmit = (data: Record<string, unknown>) => {
    const { profilePic } = data as { profilePic: { _id: string; fileUrl: string; originalName: string } };

    if (profilePic) {
      data.imageId = profilePic?._id;
      data.imageUrl = profilePic?.fileUrl;
      data.imageTitle = profilePic?.originalName;
    }

    const isEdit = FormModalState?.title === 'Edit Admin';
    const { _id } = FormModalState?.data as { _id: string };

    const payload = {
      roleName: 'admin',
      imageId: profilePic?._id ?? null,
      imageUrl: profilePic?.fileUrl ?? null,
      imageTitle: profilePic?.originalName ?? null,
      fullName: data.fullName,
      email: data.email,
      address: data.address,
      phone: '+91' + (data as { phone: string }).phone.toString(),
      ...(isEdit
        ? {
            isActive: data.isActive as boolean,
          }
        : {
            roleName: 'admin',
            password: data.password,
            email: data.email,
          }),
    };

    CommonApiRequest<UsersListResponse>(
      isEdit ? 'PUT' : 'POST',
      isEdit ? `${ApiUrls.UPDATE_USERS}/${_id}` : ApiUrls.ADD_USERS,
      payload,
      setFormLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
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
  const AddUpdateModalOpen = (modal_type: string, data?: ListTypes) => {
    if (modal_type === 'edit') {
      const UpdateData = { ...data, phone: data?.phone?.slice(3) };
      setFormModalState({ open: true, title: 'Edit Admin', buttonText: 'Edit Admin', data: UpdateData });
    } else {
      setFormModalState({ open: true, title: 'Add Admin', buttonText: 'Add Admin', data: {} });
    }
  };

  // modal close function
  const AddUpdateModalClose = () => {
    setFormModalState({ open: false, title: '', buttonText: '', data: {} });
  };

  return (
    <div className="w-full relative">
      <TableLayout
        searchAllow={true}
        searchHints={'Full Name, Email'}
        columns={TableColumns}
        data={adminUsers?.list || []}
        pagination={adminUsers?.pagination}
        onPageChange={(page) => {
          setCurrentPage(page);
        }}
        AllowCollapsible
        style={{ height: 142 }}
        action
        actionBody={renderBody}
        showNewFilter
        setSearch={setSearch}
        statusFilter
        setIsActive={setIsActive}
        AddButtonTitle="Add Admin"
        loading={loading}
        statusToggle
        handleToggleStatus={handleToggleStatus}
        ButtonOnClick={() => AddUpdateModalOpen('add')}
      />

      {FormModalState?.open && (
        <FormModal
          open={FormModalState.open}
          onClose={() => AddUpdateModalClose()}
          title={FormModalState.title}
          buttonText={FormModalState.buttonText}
          data={FormModalState.data}
          loading={formLoading}
          fields={FormModalState?.title === 'Edit Admin' ? fieldsEdit : fields}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

export default AdminUsers;
