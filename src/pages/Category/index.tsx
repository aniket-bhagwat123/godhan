import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setCategory } from './Reducers';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import type { CategoryListResponse, DeleteCategoryResponse, ListTypes } from './utils/types';
import { TableColumns } from './utils/formsFields';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../Components/LogoutUser';
import FormModal from '../../Components/FormModal';
import type { FormModalStateProps } from '../../utils/types';
import { fields } from './utils/formsFields';
import { removeFields } from '../../utils/removeFields';
import { SquarePen, Trash } from 'lucide-react';

const Category: React.FC = () => {
  const { category, accessToken, limit } = useAppSelector();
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
    CommonApiRequest<CategoryListResponse>(
      'GET',
      ApiUrls.CATEGORY,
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
          setCategory({
            list: res.data.categories,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setCategory({}));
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
        title: 'Delete Category',
        description: 'Are you sure you want to delete this category?',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes, Delete') {
          setPermissionLoading?.(true);
          CommonApiRequest<DeleteCategoryResponse>(
            'DELETE',
            ApiUrls.DELETE_CATEGORY + `/${row._id}`,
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

  // Add and update category fucntion
  const handleSubmit = (data: Record<string, unknown>) => {
    const { profilePic } = data as { profilePic: { _id: string; fileUrl: string; originalName: string } };

    if (profilePic) {
      data.imageId = profilePic?._id;
      data.imageUrl = profilePic?.fileUrl;
      data.imageTitle = profilePic?.originalName;
    }

    const isEdit = FormModalState?.title === 'Edit Category';
    const { _id } = FormModalState?.data as { _id: string };

    if (isEdit) {
      data.parentId = '';
    }

    const filteredData = removeFields(data, ['createdAt', 'updatedAt', 'deletedAt', '_id', 'profilePic']);

    CommonApiRequest<CategoryListResponse>(
      isEdit ? 'PUT' : 'POST',
      isEdit ? `${ApiUrls.UPDATE_CATEGORY}/${_id}` : ApiUrls.ADD_CATEGORY,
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
      setFormModalState({ open: true, title: 'Edit Category', buttonText: 'Edit Category', data: data });
    } else {
      setFormModalState({ open: true, title: 'Add Category', buttonText: 'Add Category', data: {} });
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
        searchHints={'Category Name'}
        columns={TableColumns}
        data={category?.list || []}
        pagination={category?.pagination}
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
        AddButtonTitle="Add Category"
        loading={loading}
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
          fields={
            FormModalState?.title === 'Add Category' ? fields?.filter((field) => field.label !== 'Status') : fields
          }
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

export default Category;
