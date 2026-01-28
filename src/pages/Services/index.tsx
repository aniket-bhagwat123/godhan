import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setServices } from './Reducers';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import type { ServicesListResponse, DeleteServicesResponse, ListTypes } from './utils/types';
import { fieldsManage, TableColumns } from './utils/formsFields';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../Components/LogoutUser';
import FormModal from '../../Components/FormModal';
import type { FormModalStateProps } from '../../utils/types';
import { removeFields } from '../../utils/removeFields';
import type { SelectOptionType } from '../Product/utils/types';
import type { HelperCategoryListResponse } from '../HelperCategory/utils/types';
import { SquarePen, Trash } from 'lucide-react';

const Services: React.FC = () => {
  const { services, accessToken, limit } = useAppSelector();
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
  const [HelperCategoryOptions, setHelperCategoryOptions] = useState<SelectOptionType[]>([]);

  useEffect(() => {
    CommonApiRequest<HelperCategoryListResponse>(
      'GET',
      ApiUrls.HELPER_CATEGORY,
      {
        page: 1,
        limit: 5000,
        search: '',
        isActive: true,
      },
      setLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        setHelperCategoryOptions(
          res.data.helperCategories
            ?.filter((item) => item?.isActive)
            ?.map((elm) => ({
              ...elm,
              label: elm?.HelperCategoryName,
              value: elm?._id,
            })) ?? []
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        setHelperCategoryOptions([]);
      }
    });
  }, [accessToken, dispatch, navigate]);

  const fields = fieldsManage(HelperCategoryOptions as SelectOptionType[]);

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<ServicesListResponse>(
      'GET',
      ApiUrls.SERVICES,
      {
        page: currentPage,
        limit: limit,
        search: search.trim(),
        isActive: isActive === '' ? null : isActive === 'active' ? true : false,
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
          setServices({
            list: res.data.serviceLists,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setServices({}));
      }
    });
  }, [currentPage, limit, search, dispatch, isActive, accessToken, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  // Common table action buttons with functions
  const renderBody = (row: ListTypes) => {
    if (!row._id) return null;

    const handleDelete = async () => {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: 'Delete Service',
        description: 'Are you sure you want to delete this service?',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes, Delete') {
          setPermissionLoading?.(true);
          CommonApiRequest<DeleteServicesResponse>(
            'DELETE',
            ApiUrls.DELETE_SERVICES + `/${row._id}`,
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

  // Add and update service fucntion
  const handleSubmit = (data: Record<string, unknown>) => {
    const { profilePic } = data as { profilePic: { _id: string; fileUrl: string; originalName: string } };

    if (profilePic) {
      data.imageId = profilePic?._id;
      data.imageUrl = profilePic?.fileUrl;
      data.imageTitle = profilePic?.originalName;
    }

    const isEdit = FormModalState?.title === 'Edit Service';
    const { _id } = FormModalState?.data as { _id: string };

    const filteredData = removeFields(data, [
      'createdAt',
      'updatedAt',
      'deletedAt',
      '_id',
      'profilePic',
      'helperCategory',
      'serviceTitleLc',
    ]);

    CommonApiRequest<ServicesListResponse>(
      isEdit ? 'PUT' : 'POST',
      isEdit ? `${ApiUrls.UPDATE_SERVICES}/${_id}` : ApiUrls.ADD_SERVICES,
      filteredData,
      setFormLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        AddUpdateModalClose();
        toast.success(res.message);
        ListingApiCalling();
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        toast.error(res.message || res.data.message);
        setFormLoading(false);
      }
    });
  };

  // Add update modal open function
  const AddUpdateModalOpen = (modal_type: string, data?: ListTypes) => {
    if (modal_type === 'edit') {
      setFormModalState({ open: true, title: 'Edit Service', buttonText: 'Edit Service', data: data });
    } else {
      setFormModalState({ open: true, title: 'Add Service', buttonText: 'Add Service', data: {} });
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
        searchHints={'Service Name'}
        columns={TableColumns}
        data={services?.list || []}
        pagination={services?.pagination}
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
        AddButtonTitle="Add Service"
        loading={loading}
        ButtonOnClick={() => AddUpdateModalOpen('add')}
        AllowCollapsible
      />

      {FormModalState?.open && (
        <FormModal
          open={FormModalState.open}
          onClose={() => AddUpdateModalClose()}
          title={FormModalState.title}
          buttonText={FormModalState.buttonText}
          data={FormModalState.data}
          loading={formLoading}
          fields={
            FormModalState?.title === 'Add Service' ? fields?.filter((field) => field.label !== 'Status') : fields
          }
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

export default Services;
