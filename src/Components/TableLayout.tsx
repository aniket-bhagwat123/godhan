import React, { useState } from 'react';
import TableSearch from './TableSearch';
import PaginationPage from './PaginationPage';
import CommonScrollbars from './CommonScrollbars';
import { Ban, Check, CircleChevronDown, CircleChevronUp, Copy, IndianRupee, UserX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CommonImages, PrivateRoutesLinks } from '../utils/static';
import StatusBadge, { type OrderStatusBadgeProps } from './StatusBadge';
import moment from 'moment';
import CommonDateTime from './CommonDateTime';

interface DynamicRow {
  _id: string;
  [key: string]: unknown; // all other keys are dynamic
}

export interface Column<T extends object> {
  key: keyof T;
  label: string | React.ReactNode;
  type?:
    | 'text'
    | 'status'
    | 'getObjectFromName'
    | 'getObjectFromNameCheckExists'
    | 'imageDisplay'
    | 'toggle'
    | 'textDescription'
    | 'hyperlink'
    | 'hyperlink_orders'
    | 'order_status'
    | 'payment_status'
    | 'amount'
    | 'date'
    | 'fullName(firstName + lastName)'
    | 'text_capitalize'
    | 'date_time'
    | 'status_toggle'
    | 'Variant_1_price'
    | 'hyper_link'
    | 'status_yes_no'
    | 'copy_url_text';
  render?: (row: T) => React.ReactNode;
  value?: string;
  collapsible?: boolean;
  navigateTo?: string;
  setwidth?: number;
  platform?: boolean;
}

interface PaginationObject {
  total?: number | string;
  limit?: number | string;
  page?: number | string;
  totalPages?: number | string;
}

interface TableLayoutProps<T extends object> {
  searchAllow?: boolean;
  searchHints?: string;
  AllowCollapsible?: boolean;
  columns: Column<T>[];
  data: T[];
  pagination?: PaginationObject;
  onPageChange: (page: number) => void; // parent handles data fetch
  action?: boolean;
  actionBody?: (row: T) => React.ReactNode;
  style?: React.CSSProperties;
  showNewFilter?: boolean;
  AddButtonTitle?: string;
  setSearch?: (value: string) => void;
  ButtonOnClick?: () => void;
  loading?: boolean;
  statusFilter?: boolean;
  setIsActive?: (value: string) => void;
  statusOrder?: boolean;
  setOrderStatus?: (value: string) => void;
  statusToggle?: boolean;
  handleToggleStatus?: (row: T) => void;
  AllowproductFilter?: boolean;
  productId?: string;
  setProductId?: (value: string) => void;
  AllowUserFilter?: boolean;
  userId?: string;
  setUserId?: (value: string) => void;
  statusIsApprovedByAdmin?: boolean;
  setIsApprovedByAdmin?: (value: string) => void;
  AllowHelperCategory?: boolean;
  helperCategoryId?: { value: string; label: string }[];
  setHelperCategoryId?: (value: { value: string; label: string }[]) => void;
  AllowServiceCategory?: boolean;
  setServiceCategoryId?: (value: { value: string; label: string }[]) => void;
  AllowDateFilter?: boolean;
  dateRange?: [Date | null, Date | null];
  setDateRange?: (value: [Date | null, Date | null]) => void;
}

const TableLayout = <T extends object>({
  searchAllow,
  searchHints,
  AllowCollapsible = false,
  columns,
  data,
  pagination,
  onPageChange,
  action,
  actionBody = () => null,
  showNewFilter,
  setSearch,
  AddButtonTitle,
  ButtonOnClick,
  style = {},
  setIsActive,
  loading,
  statusOrder = false,
  statusFilter = false,
  setOrderStatus,
  statusToggle = false,
  handleToggleStatus,
  AllowproductFilter = false,
  productId,
  setProductId,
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
}: TableLayoutProps<T>) => {
  const total_records = Number(pagination?.total ?? 0);
  const record_limit = Number(pagination?.limit ?? 10);
  const current_page = Number(pagination?.page ?? 1);
  const [selectRowID, setSelectRowID] = React.useState<string | null>(null);

  const handlePaginationChange = (page: number) => {
    onPageChange(page);
  };

  const handleSearch = (value: string) => {
    setSearch?.(value);
    onPageChange(1);
  };

  const handleButtonClick = () => {
    ButtonOnClick?.();
  };

  const CopyButton = ({ value }: { value: string }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    };

    return (
      <div className="absolute top-[15px] left-[8px] bg-white group float-left w-auto">
        <button onClick={handleCopy} className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>

        {/* Tooltip */}
        <span
          className="
        absolute top-0 left-13 -translate-x-1/2
        text-xs px-2 py-1 rounded bg-black text-white
        opacity-0 group-hover:opacity-100
        transition whitespace-nowrap
      "
        >
          {copied ? 'Copied!' : 'Copy'}
        </span>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-[3px]">
      <div
        id="table-main"
        className="float-left w-full bg-white p-[12px] rounded-[8px] ml-[10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)]"
        style={{ height: 'calc(100vh - 118px)' }}
      >
        <div className="flex items-start justify-between gap-4 w-full float-left ">
          <div className="table-component w-full float-left">
            {showNewFilter && (
              <TableSearch
                searchAllow={searchAllow}
                placeholder="Search..."
                searchHints={searchHints}
                onSearch={handleSearch}
                statusFilter={statusFilter}
                setIsActive={setIsActive}
                statusOrder={statusOrder}
                setOrderStatus={setOrderStatus}
                onButtonClick={handleButtonClick}
                buttonText={AddButtonTitle}
                AllowproductFilter={AllowproductFilter}
                productId={productId}
                setProductId={setProductId}
                onPageChange={onPageChange}
                AllowUserFilter={AllowUserFilter}
                userId={userId}
                setUserId={setUserId}
                statusIsApprovedByAdmin={statusIsApprovedByAdmin}
                setIsApprovedByAdmin={setIsApprovedByAdmin}
                AllowHelperCategory={AllowHelperCategory}
                helperCategoryId={helperCategoryId}
                setHelperCategoryId={setHelperCategoryId}
                AllowServiceCategory={AllowServiceCategory}
                setServiceCategoryId={setServiceCategoryId}
                AllowDateFilter={AllowDateFilter}
                dateRange={dateRange}
                setDateRange={setDateRange}
              />
            )}
            <div className="float-left w-full relative">
              <CommonScrollbars
                className="table_wrapper"
                style={{
                  height: style?.height,
                }}
              >
                <table className="float-left w-full">
                  <thead className="thead_parent sticky left-0 top-0 z-[9] shadow-[0px_1px_0px_0px_#dee2e6]">
                    <tr>
                      {AllowCollapsible && (
                        <th className="text-[12px] font-medium px-[10px] py-[12px] bg-[var(--tableHeadBg-color)] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold"></th>
                      )}
                      <th
                        className={`text-[12px] w-[60px] font-medium px-[10px] py-[12px] bg-[var(--tableHeadBg-color)] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold rounded-[${AllowCollapsible ? '0' : 'tl-lg'}]`}
                      >
                        Sr No
                      </th>
                      {columns
                        ?.filter((col) => !col.collapsible)
                        .map((col, index) => {
                          if (col.type === 'textDescription') {
                            return (
                              <th
                                key={index}
                                className={`w-[35%] text-[12px] font-medium px-[10px] py-[12px] bg-[var(--tableHeadBg-color)] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold`}
                              >
                                {col.label}
                              </th>
                            );
                          } else {
                            return (
                              <th
                                key={index}
                                className={`text-[12px] font-medium px-[10px] py-[12px] bg-[var(--tableHeadBg-color)] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold`}
                                style={{ width: `${col.setwidth}px` }}
                              >
                                {col.label}
                              </th>
                            );
                          }
                        })}
                      {action && (
                        <th className="text-[12px] font-medium px-[10px] py-[12px] bg-[var(--tableHeadBg-color)] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold rounded-tr-lg">
                          Action
                        </th>
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <>
                        {[...Array(10)].map((_, i) => {
                          const totalCells =
                            (AllowCollapsible ? 1 : 0) + // collapsible icon column
                            1 + // SR NO column
                            columns.filter((col) => !col.collapsible).length +
                            (action ? 1 : 0); // Action column (only remove this one)

                          return (
                            <tr key={i} className="animate-pulse">
                              {[...Array(totalCells)].map((_, j) => (
                                <td key={j} className="text-center px-[10px] py-[12px] border-b-gray-200 !text-[12px]">
                                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </>
                    ) : data.length > 0 ? (
                      data.map((row, index) => {
                        const dynamicRow = row as DynamicRow;
                        const id = dynamicRow._id;

                        return (
                          <React.Fragment key={index}>
                            <tr className="hover:bg-gray-50 even:bg-gray-50/40 transition-colors">
                              {AllowCollapsible && (
                                <td className="w-3 px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[12px]">
                                  <button
                                    className="mt-[7px]"
                                    onClick={() => setSelectRowID((prev) => (prev === id ? null : id))}
                                  >
                                    {selectRowID === id ? (
                                      <CircleChevronUp className="h-[17px] w-[17px]" color="#464646ff" />
                                    ) : (
                                      <CircleChevronDown className="h-[17px] w-[17px]" color="#464646ff" />
                                    )}
                                  </button>
                                </td>
                              )}
                              <td className="w-3 px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[12px]">
                                {(current_page - 1) * record_limit + (index + 1)}
                              </td>
                              {columns
                                ?.filter((col) => !col.collapsible)
                                .map((col: Column<T>, index: number) => {
                                  if (col.type === 'text') {
                                    return (
                                      <td
                                        key={index}
                                        className={`
                                          px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]
                                          ${col.platform ? 'capitalize' : ''}
                                          ${col.setwidth ? `w-[${col.setwidth}px] break-all` : ''}
                                        `}
                                        style={{ width: `${col.setwidth}px` }}
                                      >
                                        {col.render
                                          ? col.render(row)
                                          : (row[col.key] ?? '') === ''
                                            ? '-'
                                            : String(row[col.key])}
                                      </td>
                                    );
                                  } else if (col.type === 'copy_url_text') {
                                    return (
                                      <td
                                        key={index}
                                        className={` 
                                         relative px-[10px] py-[12px] !pl-[35px] border-b border-b-gray-200 text-left !text-[13px]
                                          ${col.platform ? 'capitalize' : ''}
                                        `}
                                        style={{ width: `${col.setwidth}px` }}
                                      >
                                        <div className="overflow-hidden line-clamp-1 text-ellipsis whitespace-nowrap w-[340px] max-w-[340px]">
                                          {col.render
                                            ? col.render(row)
                                            : (row[col.key] ?? '') === ''
                                              ? '-'
                                              : String(row[col.key])}

                                          {/* Copy Button */}
                                          {row[col.key] && <CopyButton value={String(row[col.key])} />}
                                        </div>
                                      </td>
                                    );
                                  } else if (col.type === 'getObjectFromName') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {(() => {
                                          const cellValue = col.value
                                            ? (row[col.key] as Record<string, unknown>)?.[col.value as string]
                                            : row[col.key];

                                          return cellValue === undefined || cellValue === null || cellValue === ''
                                            ? '-'
                                            : String(cellValue);
                                        })()}
                                      </td>
                                    );
                                  } else if (col.type === 'getObjectFromNameCheckExists') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {(() => {
                                          const cellValue = col.value
                                            ? (row[col.key] as Record<string, unknown>)?.[col.value as string]
                                            : row[col.key];

                                          return cellValue === undefined || cellValue === null || cellValue === '' ? (
                                            <span className="!min-w-[80px] inline-flex gap-1 items-center text-center bg-red-200 text-red-600 px-3 py-[6px] rounded-full">
                                              <UserX className="h-[15px] w-[15px]" color="red" /> User Deleted
                                            </span>
                                          ) : (
                                            String(cellValue)
                                          );
                                        })()}
                                      </td>
                                    );
                                  } else if (col.type === 'text_capitalize') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {String(row[col.key]).charAt(0).toUpperCase() + String(row[col.key]).slice(1)}
                                      </td>
                                    );
                                  } else if (col.type === 'status') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {row[col.key] ? (
                                          <span className="!min-w-[80px] inline text-center bg-[var(--seconBg-color)] text-[var(--status-text-color)] px-5 py-[6px] rounded-full">
                                            Active
                                          </span>
                                        ) : (
                                          <span className="!min-w-[80px] inline text-center bg-red-200 text-red-600 px-3 py-[6px] rounded-full">
                                            In Active
                                          </span>
                                        )}
                                      </td>
                                    );
                                  } else if (col.type === 'status_yes_no') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {row[col.key] ? (
                                          <span className="!min-w-[80px] inline text-center bg-[var(--seconBg-color)] text-[var(--status-text-color)] px-5 py-[6px] rounded-full">
                                            Yes
                                          </span>
                                        ) : (
                                          <span className="!min-w-[80px] inline text-center bg-red-200 text-red-600 px-3 py-[6px] rounded-full">
                                            No
                                          </span>
                                        )}
                                      </td>
                                    );
                                  } else if (col.type === 'Variant_1_price') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {row[col.key] && (row[col.key] as [])?.length > 0 ? (
                                          <div className="flex items-center">
                                            <IndianRupee className="h-[13px] w-[13px]" />
                                            {(row[col.key] as [{ price: number }])[0]?.price}
                                          </div>
                                        ) : (
                                          '-'
                                        )}
                                      </td>
                                    );
                                  } else if (col.type === 'status_toggle') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        <div className="flex items-center gap-2">
                                          {row[col.key] ? (
                                            <span className="!min-w-[80px] inline text-center bg-[var(--seconBg-color)] text-[var(--status-text-color)] px-5 py-[6px] rounded-full">
                                              Active
                                            </span>
                                          ) : (
                                            <span className="!min-w-[80px] inline text-center bg-red-200 text-red-600 px-3 py-[6px] rounded-full">
                                              In Active
                                            </span>
                                          )}

                                          {statusToggle && (
                                            <button
                                              onClick={() => handleToggleStatus?.(row)}
                                              className={`w-12 h-6 flex items-center rounded-full p-1 transition-all duration-300 
                                              ${row[col.key] ? 'bg-[var(--mainBg-color)]' : 'bg-gray-300'}`}
                                            >
                                              <div
                                                className={`bg-white w-4 h-4 rounded-full shadow transform transition-all duration-300
                                                ${row[col.key] ? 'translate-x-6' : 'translate-x-0'}`}
                                              ></div>
                                            </button>
                                          )}
                                        </div>
                                      </td>
                                    );
                                  } else if (col.type === 'imageDisplay') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px] text-center"
                                      >
                                        {row[col.key] === null || row[col.key] === '' || row[col.key] === undefined ? (
                                          <img
                                            src={CommonImages.icons.sampleImage}
                                            alt={row[col.key] as string}
                                            className="w-[35px] h-[35px] object-cover rounded-[5px]"
                                          />
                                        ) : (
                                          <img
                                            src={row[col.key] as string}
                                            alt={row[col.key] as string}
                                            className="w-[35px] h-[35px] object-cover rounded-[5px]"
                                            onError={(e) => {
                                              e.currentTarget.src = CommonImages.icons.sampleImage;
                                            }}
                                          />
                                        )}
                                      </td>
                                    );
                                  } else if (col.type === 'textDescription') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {row[col.key] ? (
                                          <div
                                            dangerouslySetInnerHTML={{
                                              __html: row[col.key] as string,
                                            }}
                                          ></div>
                                        ) : (
                                          '-'
                                        )}
                                      </td>
                                    );
                                  } else if (col.type === 'hyperlink_orders') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {row[col.key] ? (
                                          <Link
                                            to={`${PrivateRoutesLinks.ORDER_DETAILS}/${row._id}`}
                                            className="text-[var(--primary-color)]"
                                          >
                                            {(row as unknown as { orderId: string })?.orderId as string}
                                          </Link>
                                        ) : (
                                          '-'
                                        )}
                                      </td>
                                    );
                                  } else if (col.type === 'order_status') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        <StatusBadge status={row[col.key] as OrderStatusBadgeProps['status']} />
                                      </td>
                                    );
                                  } else if (col.type === 'hyper_link') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        <Link
                                          to={`${col.navigateTo}/${(row as unknown as { _id: string })._id || (row as unknown as { id: string }).id}`}
                                          className="text-[var(--primary-color)] !capitalize"
                                        >
                                          {col.render ? col.render(row) : String(row[col.key] || '-')}
                                        </Link>
                                      </td>
                                    );
                                  } else if (col.type === 'payment_status') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        <StatusBadge status={row[col.key] as OrderStatusBadgeProps['status']} />
                                      </td>
                                    );
                                  } else if (col.type === 'amount') {
                                    const value = row[col.key];
                                    let formattedAmount = '-'; // fallback
                                    if (typeof value === 'number') {
                                      formattedAmount = value.toFixed(2);
                                    } else if (typeof value === 'string' && !isNaN(Number(value))) {
                                      formattedAmount = parseFloat(value).toFixed(2);
                                    }
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        <div className="flex items-center">
                                          <IndianRupee className="h-[13px] w-[13px]" />{' '}
                                          {col.render ? col.render(row) : formattedAmount}
                                        </div>
                                      </td>
                                    );
                                  } else if (col.type === 'date') {
                                    const val = row[col.key];

                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {typeof val === 'string' || typeof val === 'number'
                                          ? moment(val).format('YYYY-MM-DD')
                                          : '-'}
                                      </td>
                                    );
                                  } else if (col.type === 'date_time') {
                                    const val = row[col.key];
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {CommonDateTime(val as moment.MomentInput, 'DD-MM-YYYY hh:mm A')}
                                      </td>
                                    );
                                  } else if (col.type === 'fullName(firstName + lastName)') {
                                    return (
                                      <td
                                        key={index}
                                        className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]"
                                      >
                                        {(row as { firstName: string })?.firstName as string}{' '}
                                        {(row as { lastName: string })?.lastName}
                                      </td>
                                    );
                                  }
                                })}

                              {action && (
                                <td className="px-[10px] py-[12px] border-b border-b-gray-200 text-left !text-[13px]">
                                  {actionBody(row)}
                                </td>
                              )}
                            </tr>

                            {selectRowID === id && (
                              <tr>
                                <td colSpan={columns.length + 2}>
                                  <table className="w-full">
                                    {columns
                                      ?.filter((col) => col.collapsible)
                                      .map((col: Column<T>, index: number) => {
                                        if (col.type === 'text') {
                                          return (
                                            <tr key={index}>
                                              <th
                                                colSpan={2}
                                                className="text-[13px] font-medium px-[13px] py-[8px] bg-[var(--tableHeadBg-color)] text-[#212529] relative border-b-1 border-b-gray-200 text-left font-semibold w-[25%]"
                                              >
                                                {col.label}
                                              </th>
                                              <td
                                                colSpan={columns.length + 1}
                                                className="px-[13px] py-[8px] border-b border-b-gray-200 text-left !text-[13px]"
                                              >
                                                <div
                                                  className={`${col.setwidth ? `w-[${col.setwidth}px] break-all` : ''}`}
                                                >
                                                  {col.render
                                                    ? (col.render(row) ?? '-')
                                                    : row?.[col.key] !== undefined &&
                                                        row?.[col.key] !== null &&
                                                        row?.[col.key] !== ''
                                                      ? String(row[col.key])
                                                      : '-'}
                                                </div>
                                              </td>
                                            </tr>
                                          );
                                        }
                                      })}
                                  </table>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={columns.length + 2}
                          className="text-center px-[10px] py-[12px] border border-l-0 border-r-0 border-gray-200 !text-[12px] "
                        >
                          <div className="flex items-center justify-center">
                            <Ban className="w-4 h-4 mr-1" style={{ color: 'var(--color-red-600)' }} /> No data available
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </CommonScrollbars>
            </div>
          </div>
        </div>
      </div>

      {/* Pagination Section */}
      <div className="table-pagination flex justify-between items-center w-full float-left mt-2 px-2 ml-[10px] !pr-[0px]">
        <label className="block text-[13px] font-medium text-[var(--text-color)]">
          1 - {record_limit} of {total_records} items
        </label>
        <PaginationPage
          onChange={handlePaginationChange}
          pagination={{
            total_records: Number(total_records),
            record_limit: Number(record_limit),
            current_page: Number(current_page),
          }}
        />
      </div>
    </div>
  );
};

export default TableLayout;
