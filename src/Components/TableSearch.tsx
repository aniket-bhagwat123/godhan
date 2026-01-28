import React, { useState, type KeyboardEvent, type ChangeEvent, useEffect, useMemo } from 'react';
import { Info, Plus, Search, X } from 'lucide-react';
import { ReusableTooltip } from './ReusableTooltip';
import { TooltipProvider } from '@radix-ui/react-tooltip';
import { ApiUrls } from '../utils/mainapis';
import CommonApiRequest from './CommonApiRequest';
import type { ProductListResponse } from '../pages/Product/utils/types';
import { useAppSelector } from '../redux/appSelector';
import { LogoutUser } from './LogoutUser';
import type { AppDispatch } from '../redux/store';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { CustomSelect } from './CustomSelect';
import { setLimit } from '../pages/Login/Reducers/authSlice';
import type { UsersListResponse } from '../pages/Users/utils/types';
import type { HelperCategoryListResponse } from '../pages/HelperCategory/utils/types';
import type { ServicesListResponse } from '../pages/Services/utils/types';
import CommonSelect from './CommonSelect';
import DatePicker from 'react-datepicker';

interface SelectOption {
  value: string | number;
  label: string;
}
interface TableSearchProps {
  searchAllow?: boolean;
  searchHints?: string;
  placeholder?: string;
  onSearch: (value: string) => void; // Triggered on Enter
  onButtonClick: () => void; // Independent button click
  setIsActive?: (value: string) => void;
  statusFilter?: boolean;
  buttonText?: string;
  statusOrder?: boolean;
  setOrderStatus?: (value: string) => void;
  AllowproductFilter?: boolean;
  productId?: string;
  setProductId?: (value: string) => void;
  onPageChange?: (page: number) => void;
  AllowUserFilter?: boolean;
  userId?: string;
  setUserId?: (value: string) => void;
  statusIsApprovedByAdmin?: boolean;
  setIsApprovedByAdmin?: (value: string) => void;
  AllowHelperCategory?: boolean;
  helperCategoryId?: SelectOption[];
  setHelperCategoryId?: (value: SelectOption[]) => void;
  AllowServiceCategory?: boolean;
  setServiceCategoryId?: (value: SelectOption[]) => void;
  AllowDateFilter?: boolean;
  dateRange?: [Date | null, Date | null];
  setDateRange?: (value: [Date | null, Date | null]) => void;
}

const TableSearch: React.FC<TableSearchProps> = ({
  searchAllow,
  searchHints,
  placeholder = 'Search...',
  onSearch,
  onButtonClick,
  setIsActive,
  statusFilter = false,
  buttonText = 'Action',
  statusOrder = false,
  setOrderStatus,
  AllowproductFilter = false,
  productId,
  setProductId,
  onPageChange,
  AllowUserFilter = false,
  userId,
  setUserId,
  statusIsApprovedByAdmin = false,
  setIsApprovedByAdmin,
  AllowHelperCategory = false,
  helperCategoryId,
  setHelperCategoryId,
  AllowServiceCategory = false,
  setServiceCategoryId,
  AllowDateFilter = false,
  dateRange,
  setDateRange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { accessToken, limit } = useAppSelector();
  const [loading, setLoading] = useState<boolean>(false);
  const [productOptions, setProductOptions] = useState<{ label: string; value: string }[]>([]);
  const [userOptions, setUserOptions] = useState<{ label: string; value: string }[]>([]);
  const [helperCategoryOptions, setHelperCategoryOptions] = useState<{ label: string; value: string }[]>([]);
  const [serviceCategoryOptions, setServiceCategoryOptions] = useState<{ label: string; value: string }[]>([]);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [startDate, endDate] = dateRange || [];

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim() === '') {
      onSearch('');
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch(searchTerm);
    }
  };

  const handleButtonClick = () => {
    onButtonClick();
  };

  const clearSearch = () => {
    setSearchTerm(''); // Clear the search term
    onSearch(''); // Trigger the onSearch event with an empty string
    onPageChange?.(1);
  };

  useEffect(() => {
    if (AllowHelperCategory) {
      CommonApiRequest<HelperCategoryListResponse>(
        'GET',
        ApiUrls.HELPER_CATEGORY,
        {
          page: 1,
          limit: 5000,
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
            res.data.helperCategories?.map((elm) => ({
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
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [AllowHelperCategory, accessToken]);

  useEffect(() => {
    if (AllowServiceCategory) {
      CommonApiRequest<ServicesListResponse>(
        'GET',
        ApiUrls.SERVICES,
        {
          page: 1,
          limit: 5000,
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
          setServiceCategoryOptions(
            res.data.serviceLists?.map((elm) => ({
              ...elm,
              label: elm?.serviceTitle,
              value: elm?._id,
            })) ?? []
          );
        } else if (res.status === 401) {
          LogoutUser(dispatch, navigate, res.message as string);
        } else {
          setLoading(false);
          setServiceCategoryOptions([]);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [AllowServiceCategory, accessToken]);

  useEffect(() => {
    if (AllowproductFilter) {
      CommonApiRequest<ProductListResponse>(
        'GET',
        ApiUrls.PRODUCT_ALL,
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
          setProductOptions(
            res.data.products?.map((elm) => ({
              ...elm,
              label: elm?.productName,
              value: elm?._id,
            })) ?? []
          );
        } else if (res.status === 401) {
          LogoutUser(dispatch, navigate, res.message as string);
        } else {
          setLoading(false);
          setProductOptions([]);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [AllowproductFilter, accessToken]);

  useEffect(() => {
    if (AllowUserFilter) {
      CommonApiRequest<UsersListResponse>(
        'GET',
        ApiUrls.USERS,
        {
          page: 1,
          limit: 5000,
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
          setUserOptions(
            res.data.users?.map((elm) => ({
              ...elm,
              label: `${elm?.fullName || elm?.firstName + ' ' + elm?.lastName}`,
              value: elm?._id,
            })) ?? []
          );
        } else if (res.status === 401) {
          LogoutUser(dispatch, navigate, res.message as string);
        } else {
          setLoading(false);
          setUserOptions([]);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [AllowUserFilter, accessToken]);

  const UpdateServiceOptions = useMemo(() => {
    if (helperCategoryId) {
      const helperCategoryIds = helperCategoryId?.map((item: { value: string }) => item.value);

      const updated = serviceCategoryOptions.filter((item) =>
        helperCategoryIds?.includes((item as unknown as { helperCategoryId: { _id: string } }).helperCategoryId?._id)
      );

      return updated;
    }
  }, [serviceCategoryOptions, helperCategoryId]);

  return (
    <div className="float-left w-full flex items-center gap-2 items-center justify-between mx-0 py-1 !mb-2">
      <div className="flex items-center gap-2">
        {searchAllow && (
          <div className="flex bg-[#F5F7FA] border-[1px] items-center justify-center overflow-hidden h-9 rounded-[30px] focus:w-60 transition-all duration-300 ease-in-out lg:w-70 lg:focus:w-96 overflow-hidden !border-none focus-within:border-primary relative pl-[10px]">
            <Search className="w-[30px] h-[30px] text-[#797E86] flex items-center justify-center pl-[7px] pr-[7px]" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleInputChange}
              onKeyDown={handleKeyPress}
              placeholder={placeholder}
              className="focus:outline-none w-full px-3 py-2 !pr-11 placeholder:text-[14px] text-[13px] h-full max-w-[calc(100%-30px)] pl-0"
            />
            {searchHints && (
              <div className="cursor-pointer absolute right-3 top-2.8">
                <TooltipProvider>
                  <ReusableTooltip content={searchHints} side="right" align="center">
                    <Info className="w-[15px] h-[15px] bg-[#F5F7FA]" />
                  </ReusableTooltip>
                </TooltipProvider>
              </div>
            )}

            {searchTerm && (
              <X
                className="w-[15px] h-[15px] cursor-pointer absolute right-9 top-2.6"
                style={{ color: 'var(--color-red-600)' }}
                onClick={clearSearch}
              />
            )}
          </div>
        )}

        {statusFilter && (
          <select
            name="status"
            onChange={(e) => {
              // eslint-disable-next-line @typescript-eslint/no-unused-expressions
              (setIsActive?.(e.target.value), onPageChange?.(1));
            }}
            className="common_search text-[14px] rounded-[30px] px-[9px] py-[8px] text-[#4C4C4C] border border-[#F1F1F1] cursor-pointer outline-none shadow-none"
          >
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        )}

        {statusIsApprovedByAdmin && (
          <select
            name="isApprovedByAdmin"
            onChange={(e) => {
              // eslint-disable-next-line @typescript-eslint/no-unused-expressions
              (setIsApprovedByAdmin?.(e.target.value), onPageChange?.(1));
            }}
            className="common_search text-[14px] rounded-[30px] px-[9px] py-[8px] text-[#4C4C4C] border border-[#F1F1F1] cursor-pointer outline-none shadow-none"
          >
            <option value="">Select Status</option>
            <option value="approval">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="null">Pending</option>
          </select>
        )}

        {statusOrder && (
          <select
            name="status"
            onChange={(e) => {
              // eslint-disable-next-line @typescript-eslint/no-unused-expressions
              (setOrderStatus?.(e.target.value), onPageChange?.(1));
            }}
            className="common_search text-[14px] rounded-[30px] px-[9px] py-[8px] text-[#4C4C4C] border border-[#F1F1F1] cursor-pointer outline-none shadow-none"
          >
            <option value="">Order Status</option>
            <option value="placed">Order Received</option>
            <option value="dispatched">Dispatched</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            {/* <option value="Processing">Processing</option> */}
          </select>
        )}

        {AllowproductFilter && (
          <CustomSelect
            options={productOptions}
            value={productId ?? ''}
            onChange={(val) => {
              setProductId?.(val as string);
              onPageChange?.(1);
            }}
            placeholder="Select Product"
            width={250}
            height={39}
            isDisabled={loading}
          />
        )}

        {AllowUserFilter && (
          <CustomSelect
            options={userOptions}
            value={userId ?? ''}
            onChange={(val) => {
              setUserId?.(val as string);
              onPageChange?.(1);
            }}
            placeholder="Select User"
            width={230}
            height={39}
            isDisabled={loading}
          />
        )}

        {AllowHelperCategory && (
          <CommonSelect
            label="Helper Categories"
            options={helperCategoryOptions}
            required={false}
            isMulti={true}
            width="210px"
            height="39"
            className="text-[14px]"
            onChange={(val) => {
              if (!setHelperCategoryId) return;
              setHelperCategoryId(val as SelectOption[]);
              onPageChange?.(1);
            }}
            isDisabled={loading}
            dependencyState={setServiceCategoryId}
          />
        )}

        {AllowServiceCategory && helperCategoryId?.length != 0 && (
          <CommonSelect
            label="Services"
            options={UpdateServiceOptions || []}
            required={false}
            isMulti={true}
            width="210px"
            height="39"
            className="text-[14px]"
            onChange={(val) => {
              if (!setServiceCategoryId) return;
              setServiceCategoryId(val as SelectOption[]);
              onPageChange?.(1);
            }}
            isDisabled={loading}
          />
        )}

        {AllowDateFilter && (
          <div className="date_picker_filters">
            <DatePicker
              selectsRange
              startDate={startDate}
              endDate={endDate}
              onChange={(update: [Date | null, Date | null]) => {
                setDateRange?.(update);
              }}
              maxDate={new Date()}
              isClearable
              placeholderText="Select From - To Date"
              className="datepicker_main text-[13px] rounded-[30px] px-[9px] py-[8px] text-[#4C4C4C] border border-[#F1F1F1] cursor-pointer outline-none shadow-none"
            />
          </div>
        )}
      </div>
      <div className="flex gap-2 items-center justify-end">
        <select
          name="status"
          value={limit}
          onChange={(e) => {
            dispatch(setLimit?.(e.target.value));
            onPageChange?.(1);
          }}
          className="common_search text-[14px] rounded-[30px] px-[9px] py-[8px] text-[#4C4C4C] border border-[#F1F1F1] cursor-pointer outline-none shadow-none !pr-7"
        >
          <option value="" disabled>
            Select Limit
          </option>
          <option value="10">10</option>
          <option value="20">20</option>
          <option value="50">50</option>
          <option value="100">100</option>
        </select>
        {buttonText && (
          <button
            type="button"
            onClick={handleButtonClick}
            className="flex items-center text-[14px] rounded-[6px] px-[9px] py-[6.5px] bg-[linear-gradient(to_right,var(--Table-Header-Button-Bg),#1D2439)] text-[#fff] border border-[#F8F9FD] cursor-pointer hover:!bg-[var(--text-color)] hover:!text-[#fff]"
          >
            <Plus className="w-4 h-4 mr-1" /> {buttonText}
          </button>
        )}
      </div>
    </div>
  );
};

export default TableSearch;
