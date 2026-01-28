import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setTranslations } from './Reducers';
import TableLayout, { type Column } from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { PrivateRoutesLinks } from '../../utils/static';
import { useNavigate } from 'react-router-dom';
import type { DeleteTranslationResponse, ListTypes, TranslationListResponse } from './utils/types';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { removeFields } from '../../utils/removeFields';
import type { LanguageListResponse } from '../Language/utils/types';
import { setAllLanguages } from '../Language/Reducers';
import { LogoutUser } from '../../Components/LogoutUser';

const LanguageTranslator: React.FC = () => {
  const { translations, languagesAll, accessToken, limit } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isActive, setIsActive] = useState<string>('');

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<TranslationListResponse>(
      'GET',
      ApiUrls.TRANSLATIONS,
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
          setTranslations({
            list: res.data.translations,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setTranslations({}));
      }
    });
  }, [currentPage, limit, search, dispatch, isActive, accessToken, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const LanguageApiCalling = () => {
    CommonApiRequest<LanguageListResponse>(
      'GET',
      ApiUrls.LANGUAGE,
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
        dispatch(setAllLanguages(res.data.languages));
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        dispatch(setAllLanguages([]));
      }
    });
  };

  useEffect(() => {
    LanguageApiCalling();
  }, [LanguageApiCalling, dispatch]);

  const renderBody = (row: ListTypes) => {
    if (!row._id) return null;

    const handleDelete = async () => {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: 'Delete Translation',
        description: 'Are you sure you want to delete this translation?',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes, Delete') {
          setPermissionLoading?.(true);
          CommonApiRequest<DeleteTranslationResponse>(
            'DELETE',
            ApiUrls.DELETE_TRANSLATIONS + `/${row._id}`,
            {},
            setLoading,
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
                setLoading(false);
                setPermissionLoading?.(false);
                setTimeout(() => {
                  close();
                }, 500);
              }
            })
            .catch((err) => {
              setLoading(false);
              toast.error(err.message || 'Something went wrong');
            });
        }
      });
    };

    return (
      <div style={{ display: 'flex', justifyContent: 'left', columnGap: '8px' }}>
        <span
          className="text-center cursor-pointer text-[var(--Table-Header-Button-Bg)]"
          onClick={() => navigate(`${PrivateRoutesLinks.EDIT_LANGUAGE_TRANSLATOR}/${row._id}`)}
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

  const filteredTableColumns = translations?.list
    ? removeFields(translations?.list[0], ['createdAt', 'updatedAt', 'deletedAt', '_id'])
    : [];
  const TableColumns: Column<ListTypes>[] = filteredTableColumns
    ? Object.keys(filteredTableColumns).map((key) => ({ label: key, key: key as keyof ListTypes, type: 'text' }))
    : [];

  const getLanguageByCode = (code: string) => {
    return languagesAll?.find((item) => item.code === code)?.language;
  };

  const TableColumnsCollapsible = TableColumns.map((item) =>
    item.key !== 'en'
      ? { ...item, label: getLanguageByCode(item.key as string), collapsible: true }
      : { ...item, label: getLanguageByCode(item.key as string), collapsible: false }
  );

  return (
    <div className="w-full relative">
      <TableLayout
        searchAllow={true}
        searchHints={'Language'}
        AllowCollapsible
        columns={TableColumnsCollapsible}
        data={translations?.list || []}
        pagination={translations?.pagination}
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
        AddButtonTitle="Add Translator"
        loading={loading}
        ButtonOnClick={() => {
          navigate(PrivateRoutesLinks.ADD_LANGUAGE_TRANSLATOR);
        }}
      />
    </div>
  );
};

export default LanguageTranslator;
