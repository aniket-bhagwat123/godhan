import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { type AppDispatch } from '../../redux/store';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { setProduct } from './Reducers';
import TableLayout from '../../Components/TableLayout';
import { useAppSelector } from '../../redux/appSelector';
import { PrivateRoutesLinks } from '../../utils/static';
import { useNavigate } from 'react-router-dom';
import type { DeleteProductResponse, ListTypes, ProductListResponse } from './utils/types';
import { TableColumns } from './utils/formsFields';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import { LogoutUser } from '../../Components/LogoutUser';
import { SquarePen, Trash } from 'lucide-react';

const Product: React.FC = () => {
  const { product, accessToken, limit } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isActive, setIsActive] = useState<string>('');

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<ProductListResponse>(
      'GET',
      ApiUrls.PRODUCT,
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
          setProduct({
            list: res.data.products,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setProduct({}));
      }
    });
  }, [currentPage, search, limit, isActive, accessToken, dispatch, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const renderBody = (row: ListTypes) => {
    if (!row._id) return null;

    const handleDelete = async () => {
      const { promise, close, setPermissionLoading } = openAlertDialog({
        title: 'Delete Product',
        description: 'Are you sure you want to delete this product?',
        confirmText: 'Yes, Delete',
        cancelText: 'Cancel',
      });

      // Await user choice
      promise.then((clicked) => {
        if (clicked?.action === 'Yes, Delete') {
          setPermissionLoading?.(true);
          CommonApiRequest<DeleteProductResponse>('DELETE', ApiUrls.DELETE_PRODUCT + `/${row._id}`, {}, setLoading, {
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
          onClick={() => navigate(`${PrivateRoutesLinks.EDIT_PRODUCT}/${row._id}`)}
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

  return (
    <div className="w-full relative">
      <TableLayout
        searchAllow={true}
        searchHints={'Product Name, Product Description'}
        columns={TableColumns}
        data={product?.list || []}
        pagination={product?.pagination}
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
        AddButtonTitle="Add Product"
        loading={loading}
        ButtonOnClick={() => {
          navigate(PrivateRoutesLinks.ADD_PRODUCT);
        }}
      />
    </div>
  );
};

export default Product;
