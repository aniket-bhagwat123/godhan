import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setLanguage } from './Reducers';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import type { DeleteLanguageResponse, LanguageListResponse, ListTypes } from './utils/types';
import { fields, TableColumns } from './utils/formsFields';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../Components/LogoutUser';
import type { FormModalStateProps } from '../../utils/types';
import FormModal from '../../Components/FormModal';
import { removeFields } from '../../utils/removeFields';

const Language: React.FC = () => {
  const { languages, accessToken, limit } = useAppSelector();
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
    CommonApiRequest<LanguageListResponse>(
      'GET',
      ApiUrls.LANGUAGE,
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
          setLanguage({
            list: res.data.languages,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setLanguage({}));
      }
    });
  }, [currentPage, limit, search, dispatch, isActive, accessToken, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const renderBody = (row: ListTypes) => {
    if (!row._id) return null;

    const handleDelete = async () => {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: 'Delete Language',
        description: 'Are you sure you want to delete this language?',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes, Delete') {
          setPermissionLoading?.(true);
          CommonApiRequest<DeleteLanguageResponse>(
            'DELETE',
            ApiUrls.DELETE_LANGUAGE + `/${row._id}`,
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
                toast.success(res.data.message);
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
          Edit
        </span>
        <span className="text-[#D9D9D9]">|</span>
        <span className="text-center cursor-pointer text-[var(--mainBg-color)]" onClick={handleDelete}>
          Delete
        </span>
      </div>
    );
  };

  // Add and update language fucntion
  const handleSubmit = (data: Record<string, unknown>) => {
    const isEdit = FormModalState?.title === 'Edit Language';
    const { _id } = FormModalState?.data as { _id: string };

    let filteredData;
    if (isEdit) {
      filteredData = removeFields(data, ['createdAt', 'updatedAt', 'deletedAt', '_id']);
    }

    CommonApiRequest<LanguageListResponse>(
      isEdit ? 'PUT' : 'POST',
      isEdit ? `${ApiUrls.UPDATE_LANGUAGE}/${_id}` : ApiUrls.ADD_LANGUAGE,
      isEdit ? filteredData : data,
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
        toast.error(res.message);
        setFormLoading(false);
      }
    });
  };

  // Add update modal open function
  const AddUpdateModalOpen = (modal_type: string, data?: ListTypes) => {
    if (modal_type === 'edit') {
      setFormModalState({ open: true, title: 'Edit Language', buttonText: 'Edit Language', data: data });
    } else {
      setFormModalState({ open: true, title: 'Add Language', buttonText: 'Add Language', data: {} });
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
        searchHints={'Language'}
        columns={TableColumns}
        data={languages?.list || []}
        pagination={languages?.pagination}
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
        AddButtonTitle="Add Language"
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
          fields={fields}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

export default Language;
