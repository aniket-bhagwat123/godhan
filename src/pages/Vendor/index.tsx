import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import type { ListTypes, UsersListResponse } from './utils/types';
import { fields, fieldsEdit, PermissionModalFields, TableColumns } from './utils/formsFields';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../Components/LogoutUser';
import type { FormModalStateProps } from '../../utils/types';
import FormModal from '../../Components/FormModal';
import { setVendorUsers } from './Reducers';
import { Check, X } from 'lucide-react';

const VendorUsers: React.FC = () => {
  const { vendorUsers, accessToken, limit } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isActive, setIsActive] = useState<string>('');
  const [isApprovedByAdmin, setIsApprovedByAdmin] = useState<string>('');
  const [helperCategoryId, setHelperCategoryId] = useState<{ value: string; label: string }[]>([]);
  const [serviceCategoryId, setServiceCategoryId] = useState<{ value: string; label: string }[]>([]);
  const [FormModalState, setFormModalState] = useState<FormModalStateProps>({
    open: false,
    title: '',
    buttonText: '',
    data: {},
  });

  const ListingApiCalling = useCallback(() => {
    const payload = {
      page: currentPage,
      limit: limit,
      search: search.trim(),
      isActive: isActive === '' ? null : isActive === 'active' ? true : false,
      roleName: 'vendor',
    };

    if (isApprovedByAdmin !== '') {
      (payload as Record<string, unknown>).isApprovedByAdmin = isApprovedByAdmin;
    }
    if (helperCategoryId.length > 0) {
      (payload as Record<string, unknown>).helperCategoryId = helperCategoryId?.map((item) => item.value).toString();
    }
    if (serviceCategoryId.length > 0) {
      (payload as Record<string, unknown>).serviceListId = serviceCategoryId?.map((item) => item.value).toString();
    }

    CommonApiRequest<UsersListResponse>('GET', ApiUrls.USERS, payload, setLoading, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }).then((res) => {
      if (res.status === 200) {
        dispatch(
          setVendorUsers({
            list: res.data.users,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setVendorUsers({}));
      }
    });
  }, [
    currentPage,
    limit,
    search,
    isActive,
    isApprovedByAdmin,
    helperCategoryId,
    serviceCategoryId,
    accessToken,
    dispatch,
    navigate,
  ]);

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

  // Common table action buttons with functions
  const renderBody = (row: ListTypes) => {
    if (!row._id) return null;

    const handleVendorUpdate = (row: ListTypes, action: string) => {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: action === 'approve' ? 'Approve Vendor' : 'Reject Vendor',
        description: 'Are you sure you want to ' + (action === 'approve' ? 'approve' : 'reject') + ' this vendor?',
        confirmText: 'Yes',
        cancelText: 'Cancel',
        fields: action === 'reject' ? PermissionModalFields : [],
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes') {
          setPermissionLoading?.(true);
          const Payload = {
            isApprovedByAdmin: action === 'approve' ? 'approval' : 'rejected',
          };

          if (clicked?.values?.vendorRejectReason && action === 'reject') {
            (Payload as Record<string, unknown>).vendorRejectReason = clicked?.values?.vendorRejectReason;
          } else {
            (Payload as Record<string, unknown>).vendorRejectReason = '';
          }

          CommonApiRequest<UsersListResponse>('PUT', `${ApiUrls.UPDATE_USERS}/${row?._id}`, Payload, setFormLoading, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }).then((res) => {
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
      <div style={{ display: 'flex', justifyContent: 'left', columnGap: '8px' }}>
        {row?.isApprovedByAdmin === 'null' ? (
          <div className="flex gap-2 items-center justify-center">
            <button
              className="group bg-[#00ca68] text-white rounded-[6px] flex justify-between gap-x-[5px]
             px-[7px] py-[5px] pr-[10px] transition-all duration-300
             text-[14px] items-center
             hover:opacity-80"
              onClick={() => handleVendorUpdate(row, 'approve')}
            >
              <Check className="h-4 w-4" />
              Approve
            </button>

            <button
              className="group bg-[#f0583f] text-white rounded-[6px] flex justify-between gap-x-[5px]
             px-[7px] py-[5px] pr-[10px] transition-all duration-300
             text-[14px] items-center
             hover:opacity-80"
              onClick={() => handleVendorUpdate(row, 'reject')}
            >
              <X className="h-4 w-4" />
              Reject
            </button>
          </div>
        ) : (
          <>
            {row?.isApprovedByAdmin === 'approval' ? (
              <span className="!min-w-[80px] bg-[#eaf8f4] text-[#00ca68] px-5 py-[6px] rounded-full">Approved</span>
            ) : row?.isApprovedByAdmin === 'false' ? (
              <span className="!min-w-[80px] bg-orange-100 text-amber-600 px-5 py-[6px] rounded-full">In Process</span>
            ) : (
              <span className="!min-w-[80px] bg-[#ffeeed] text-red-600 px-5 py-[6px] rounded-full">Rejected</span>
            )}
          </>
        )}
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
        data={vendorUsers?.list || []}
        pagination={vendorUsers?.pagination}
        onPageChange={(page) => {
          setCurrentPage(page);
        }}
        action
        actionBody={renderBody}
        style={{ height: 142 }}
        showNewFilter
        setSearch={setSearch}
        statusFilter
        setIsActive={setIsActive}
        statusIsApprovedByAdmin
        setIsApprovedByAdmin={setIsApprovedByAdmin}
        AllowHelperCategory
        helperCategoryId={helperCategoryId}
        setHelperCategoryId={setHelperCategoryId}
        AllowServiceCategory
        setServiceCategoryId={setServiceCategoryId}
        AddButtonTitle=""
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

export default VendorUsers;
