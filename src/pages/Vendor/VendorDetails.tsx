import { Contact, Info } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { ApiUrls } from './utils/apis';
import { useAppSelector } from '../../redux/appSelector';
import { LogoutUser } from '../../Components/LogoutUser';
import CommonScrollbars from '../../Components/CommonScrollbars';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import { CommonImages, PrivateRoutesLinks } from '../../utils/static';
import type { GetUserResponse, UsersListResponse } from './utils/types';
import TableLayout from '../../Components/TableLayout';
import { ServiceRequestTableColumns } from './utils/formsFields';
import { setServiceRequests } from './Reducers';
import CommonDateTime from '../../Components/CommonDateTime';

interface VendorUser {
  fullName: string;
  email: string;
  phone: string;
  alterNateNumber?: string;
  vendorRejectReason?: string;
  roleName: string;
  verified: boolean;
  isActive: boolean;
  isApprovedByAdmin: string;
  imageUrl?: string;
  businessName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  createdAt: string;
  serviceLists: string[];
  description: string;
  helperCategoryId: string[];
  serviceListsData: Array<{
    _id: string;
    serviceTitle: string;
    serviceDescription: string;
    imageUrl: string;
    helperCategoryId: string;
  }>;
  categories: Array<{
    HelperCategoryName: string;
    _id: string;
    services: Array<{
      _id: string;
      serviceTitle: string;
      serviceDescription: string;
      imageUrl: string;
      helperCategoryId: string;
    }>;
  }>;
  helperCategoriesData: Array<{
    _id: string;
    HelperCategoryName: string;
    HelperCategoryDescription: string;
  }>;
}

export const UserDetailsSkeleton: React.FC = () => {
  return (
    <div className="ml-[10px] animate-pulse">
      {/* Breadcrumb  */}
      <div className="mb-3 w-48 h-4 bg-gray-200 rounded"></div>

      <div className="flex flex-col gap-3">
        {/* ================= Contact Information Skeleton ================= */}
        <div className="bg-white rounded-lg shadow-sm p-5 space-y-5">
          {/* Title */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-gray-200 rounded"></div>
            <div className="w-40 h-4 bg-gray-200 rounded"></div>
          </div>

          <div className="flex flex-row gap-5">
            {/* Avatar */}
            <div className="w-[80px] h-18 bg-gray-200 rounded-full"></div>

            {/* Grid Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
              {[...Array(8)].map((_, i) => (
                <div key={i}>
                  <div className="w-24 h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="w-full h-4 bg-gray-200 rounded"></div>
                </div>
              ))}

              {/* Address Line 1 */}
              <div className="sm:col-span-2 lg:col-span-2">
                <div className="w-28 h-3 bg-gray-200 rounded mb-2"></div>
                <div className="w-full h-4 bg-gray-200 rounded"></div>
              </div>

              {/* Address Line 2 */}
              <div className="sm:col-span-2 lg:col-span-2">
                <div className="w-28 h-3 bg-gray-200 rounded mb-2"></div>
                <div className="w-full h-4 bg-gray-200 rounded"></div>
              </div>

              {/* Description */}
              <div>
                <div className="w-24 h-3 bg-gray-200 rounded mb-2"></div>
                <div className="w-40 h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= Services Information Skeleton ================= */}
        <div className="bg-white rounded-lg shadow-sm p-5 space-y-5">
          {/* Title */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-gray-200 rounded"></div>
            <div className="w-44 h-4 bg-gray-200 rounded"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[1, 2].map((section) => (
              <div key={section} className="flex flex-col gap-3">
                {/* Section Heading */}
                <div className="w-32 h-4 bg-gray-200 rounded"></div>

                {/* Info Rows */}
                {[1, 2].map((row) => (
                  <div key={row} className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-gray-200 rounded"></div>
                    <div className="flex flex-col gap-2 w-full">
                      <div className="w-24 h-3 bg-gray-200 rounded"></div>
                      <div className="w-full h-4 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const VendorDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [vendor, setVendor] = useState<VendorUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { accessToken, serviceRequests, limit } = useAppSelector();
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<string>('details');
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [startDate, endDate] = dateRange || [];

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<GetUserResponse>(`GET`, `${ApiUrls.USERS}/${id}`, {}, setLoading, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).then((res) => {
      if (res.status === 200) {
        const { user } = res.data as GetUserResponse & { user: VendorUser };
        setVendor(user);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        setVendor(null);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, dispatch, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const ServiceRquestApiCalling = useCallback(() => {
    CommonApiRequest<UsersListResponse>(
      'GET',
      ApiUrls.VENDOR_SEEN_USERS,
      {
        page: currentPage,
        limit: limit,
        search: search.trim(),
        vendorId: id,
        fromDate: startDate ? CommonDateTime(startDate.toISOString() as moment.MomentInput, 'YYYY-MM-DD') : null,
        toDate: endDate ? CommonDateTime(endDate.toISOString() as moment.MomentInput, 'YYYY-MM-DD') : null,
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
          setServiceRequests({
            list: res.data.users,
            pagination: res.data.pagination,
          })
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        dispatch(setServiceRequests({}));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, limit, search, id, endDate, accessToken, dispatch, navigate]);

  useEffect(() => {
    ServiceRquestApiCalling();
  }, [ServiceRquestApiCalling]);

  // === Show Loading Skeleton ===
  if (loading) return <UserDetailsSkeleton />;

  if (!vendor) return null;

  return (
    <div className="ml-[10px] float-left w-full">
      <div className="mb-3 text-sm text-gray-500">
        {' '}
        <Link to={PrivateRoutesLinks.VENDORS} className="!text-[#000000]">
          Vendor{' '}
        </Link>
        {' > '}
        <span className="font-medium text-[var(--mainBg-color)]">Vendor Details</span>{' '}
      </div>
      <CommonScrollbars style={{ height: 57 }}>
        <div className="bg-white rounded-[10px_10px_0px_0px] shadow-sm flex items-center gap-6 pb-3 py-3 px-5 border-b border-gray-200">
          <div
            className={`relative flex items-center gap-2 cursor-pointer
                ${
                  activeTab === 'details'
                    ? 'font-semibold text-[var(--mainBg-color)] after:content-[""] after:absolute after:left-0 after:-bottom-[13px] after:h-[2px] after:w-full after:bg-[var(--mainBg-color)]'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
            onClick={() => setActiveTab('details')}
          >
            <span className="text-sm font-medium">Details</span>
          </div>
          <div
            className={`relative flex items-center gap-2 cursor-pointer
                ${
                  activeTab === 'service_requests'
                    ? 'font-semibold text-[var(--mainBg-color)] after:content-[""] after:absolute after:left-0 after:-bottom-[13px] after:h-[2px] after:w-full after:bg-[var(--mainBg-color)]'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
            onClick={() => setActiveTab('service_requests')}
          >
            <span className="text-sm font-medium">Service Requests</span>
          </div>
        </div>
        {/* Details Grid */}
        {activeTab === 'details' && (
          <div className="flex flex-col gap-3">
            <div className="bg-white rounded-[0px_0px_10px_10px] shadow-sm p-5 space-y-5">
              <h2 className="flex items-center gap-2 text-[17px] justify-between">
                <div className="inter-bold text-lg flex items-center gap-2 text-[17px]">
                  <Contact className="w-5 h-5" />
                  Contact information :
                </div>
              </h2>
              <div className="flex flex-row gap-5">
                <img
                  src={vendor.imageUrl || '/images/user.png'}
                  alt={vendor.fullName || 'User'}
                  onError={(e) => {
                    e.currentTarget.src = CommonImages.icons.sampleImage;
                  }}
                  className="w-[80px] h-18 object-cover rounded-full border border-gray-200"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full justify-between">
                  <div>
                    <p className="text-[13px] text-gray-500 mb-[2px]">Business / Full Name</p>
                    <p
                      className="text-[14px] text-[#333] font-medium capitalize break-words
"
                    >
                      {vendor.businessName || '-'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[13px] text-gray-500 mb-[2px]">Email</p>
                    <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.email || '-'}</p>
                  </div>

                  <div>
                    <p className="text-[13px] text-gray-500 mb-[2px]">Phone Number</p>
                    <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.phone || '-'}</p>
                  </div>

                  <div>
                    <p className="text-[13px] text-gray-500 mb-[2px]">Alternate Phone Number</p>
                    <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.alterNateNumber || '-'}</p>
                  </div>

                  <div>
                    <p className="text-[13px] text-gray-500 mb-[2px]">City</p>
                    <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.city || '-'}</p>
                  </div>

                  <div>
                    <p className="text-[13px] text-gray-500 mb-[2px]">State</p>
                    <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.state || '-'}</p>
                  </div>

                  <div>
                    <p className="text-[13px] text-gray-500 mb-[2px]">Zip Code</p>
                    <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.zipCode || '-'}</p>
                  </div>

                  {vendor.vendorRejectReason && (
                    <div>
                      <p className="text-[13px] text-gray-500 mb-[2px]">Reject Reason</p>
                      <p className="text-[14px] text-[#333] font-medium capitalize">
                        {vendor.vendorRejectReason || '-'}
                      </p>
                    </div>
                  )}

                  <div className="sm:col-span-2 lg:col-span-2 mb-[2px]">
                    <p className="text-[13px] text-gray-500">Address Line</p>
                    <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.addressLine1 || '-'}</p>
                  </div>
                  {vendor.addressLine2 && (
                    <div className="sm:col-span-2 lg:col-span-2 mb-[2px]">
                      <p className="text-[13px] text-gray-500">Address Line 2</p>
                      <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.addressLine2 || '-'}</p>
                    </div>
                  )}
                  <div className="sm:col-span-2 lg:col-span-2 mb-[2px]">
                    <p className="text-[13px] text-gray-500 mb-[2px]">Description</p>
                    <p className="text-[14px] text-[#333] font-medium capitalize">{vendor.description || '-'}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-5 space-y-5">
              <h2 className="inter-bold text-lg flex items-center gap-2 text-[17px]">
                <Info className="w-5 h-5" />
                Services information :
              </h2>
              {vendor?.categories?.length === 0 ||
              vendor?.categories?.length === null ||
              vendor?.categories?.length === undefined ? (
                <div className="flex flex-col gap-4 w-full justify-between items-center text-center text-gray-500">
                  <Info />
                  No services available
                </div>
              ) : (
                <div className="grid gap-6 w-full justify-between">
                  {vendor?.categories?.map((categoryData, index) => {
                    if (
                      categoryData.services.length === 0 ||
                      categoryData.services.length === null ||
                      categoryData.services.length === undefined
                    )
                      return null;
                    return (
                      <div className="flex flex-col gap-1" key={index}>
                        <h4 className="text-[15px] m-[0_0_7px] inter-medium">{categoryData.HelperCategoryName}</h4>
                        <div className="flex flex-row flex-wrap gap-6">
                          {categoryData.services.map((service, svcIndex) => (
                            <InfoRow
                              key={svcIndex}
                              icon={
                                <img
                                  src={service?.imageUrl || CommonImages.icons.sampleImage}
                                  alt="category"
                                  className="w-10 h-10 rounded-full border border-gray-200 object-cover bg-transparent"
                                  onError={(e) => (e.currentTarget.src = CommonImages.icons.sampleImage)}
                                />
                              }
                              label={service?.serviceTitle ?? ''}
                              value={service?.serviceDescription ?? ''}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
        {activeTab === 'service_requests' && (
          <div className="bg-white service_requests_table_layout">
            {/* <div className="bg-white rounded-[0px_0px_10px_10px] shadow-sm p-5 space-y-5"> */}
            <TableLayout
              searchAllow={true}
              searchHints={'Full Name, Email'}
              columns={ServiceRequestTableColumns}
              data={serviceRequests?.list || []}
              pagination={serviceRequests?.pagination}
              onPageChange={(page) => {
                setCurrentPage(page);
              }}
              style={{ height: 142 }}
              showNewFilter
              setSearch={setSearch}
              AllowDateFilter
              dateRange={dateRange}
              setDateRange={setDateRange}
              AddButtonTitle=""
              loading={loading}
            />
          </div>
        )}
      </CommonScrollbars>
    </div>
  );
};

export default VendorDetails;

/* ---------------------------------------------------------------- */

interface InfoRowProps {
  icon?: React.ReactNode;
  label: string;
  value?: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ icon, label, value }) => (
  <div
    className={`flex items-start gap-${icon ? 3 : 0} text-sm px-[25px] py-[6px] pl-[8px] bg-[#fafafa] rounded-[30px] border border-[#efefef] text-[#333]`}
  >
    <div className="text-gray-500 mt-0.5">{icon}</div>
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-medium truncate max-w-[150px]" title={value}>
        {value}
      </p>
    </div>
  </div>
);
