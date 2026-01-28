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
import type { DashboardData, GetUserResponse, User, UserDashboardResponse } from './utils/types';

export const UserDetailsSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen ml-[10px] animate-pulse">
      {/* Breadcrumb */}
      <div className="mb-3 w-40 h-4 bg-gray-200 rounded"></div>

      <div className="flex flex-col lg:flex-row gap-5">
        <div className="flex-1 lg:w-2/3 space-y-5">
          {/* User info card */}
          <div className="bg-white p-3 rounded-lg shadow-sm flex gap-3">
            <div className="w-16 h-16 bg-gray-200 rounded-full" />

            <div className="flex-grow flex items-start justify-between gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex flex-col space-y-2">
                  <div className="w-20 h-4 bg-gray-200 rounded"></div>
                  <div className="w-16 h-3 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Farms Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 rounded-lg shadow-sm bg-white flex justify-between">
                <div className="flex flex-col space-y-3 w-[30%]">
                  <div className="w-40 h-4 bg-gray-200 rounded"></div>
                  <div className="w-full h-3 bg-gray-200 rounded"></div>
                </div>

                <div className="p-3 w-[20%] h-20 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const UserDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { accessToken } = useAppSelector();

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<GetUserResponse>(`GET`, `${ApiUrls.USERS}/${id}`, {}, setLoading, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).then((res) => {
      if (res.status === 200) {
        const { user } = res.data as GetUserResponse & { user: User };
        setUser(user);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        setUser(null);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, dispatch, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const ListingDashboardApiCalling = useCallback(() => {
    CommonApiRequest<UserDashboardResponse>(
      'POST',
      ApiUrls.USERS_DASHBAORD,
      {
        userId: id,
      },
      setLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        const data = res.data as unknown as DashboardData;
        setDashboard(data);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setDashboard(null);
        setLoading(false);
      }
    });
  }, [accessToken, dispatch, id, navigate]);

  useEffect(() => {
    ListingDashboardApiCalling();
  }, [ListingDashboardApiCalling]);

  // === Show Loading Skeleton ===
  if (loading) return <UserDetailsSkeleton />;

  if (!user) return null;

  return (
    <div className="min-h-screen ml-[10px]">
      <div className="mb-3 text-sm text-gray-500">
        <Link to={PrivateRoutesLinks.USERS} className="!text-[#000000]">
          User
        </Link>
        {' > '}
        <span className="font-medium text-[var(--mainBg-color)]">User Details</span>
      </div>

      <CommonScrollbars style={{ height: 57 }}>
        <div className="flex flex-col lg:flex-row gap-5">
          <div className="flex-1 lg:w-2/3 space-y-5">
            <div className="bg-white p-3 rounded-lg shadow-sm">
              <div className="flex items-center gap-3 ">
                <img
                  src={user.imageUrl || '/images/user.png'}
                  alt={user.fullName || 'User'}
                  onError={(e) => {
                    e.currentTarget.src = CommonImages.icons.sampleImage;
                  }}
                  className="w-16 h-16 object-cover rounded-full border border-gray-200"
                />
                <div className="flex-grow flex items-start justify-between">
                  <div className="flex flex-col">
                    <p className="font-medium text-[14px] text-[#2C2D3E] mb-[4px]">Full Name</p>
                    <p className="font-medium text-[13px] text-[#92929D] capitalize">
                      {user.fullName || user?.firstName + ' ' + user?.lastName || '-'}
                    </p>
                  </div>
                  <hr className="w-px h-8 bg-gray-200 border-gray-200" />
                  <div className="flex flex-col">
                    <p className="font-medium text-[14px] text-[#2C2D3E] mb-[4px]">Phone Number</p>
                    <p className="font-medium text-[13px] text-[#92929D] capitalize">{user.phone}</p>
                  </div>
                  <hr className="w-px h-8 bg-gray-200 border-gray-200" />
                  <div className="flex flex-col">
                    <p className="font-medium text-[14px] text-[#2C2D3E] mb-[4px]">Total Number of Farms</p>
                    <p className="font-medium text-[13px] text-[#92929D] capitalize">
                      {dashboard?.totalFarmCount || 0}
                    </p>
                  </div>
                  <hr className="w-px h-8 bg-gray-200 border-gray-200" />
                  <div className="flex flex-col">
                    <p className="font-medium text-[14px] text-[#2C2D3E] mb-[4px]">Total Number of Cattles</p>
                    <p className="font-medium text-[13px] text-[#92929D] capitalize">
                      {dashboard?.totalCattleCount || 0}
                    </p>
                  </div>
                  <hr className="w-px h-8 bg-gray-200 border-gray-200" />
                  <div className="flex flex-col">
                    <p className="font-medium text-[14px] text-[#2C2D3E] mb-[4px]">Status</p>
                    <p className="font-medium text-[13px] text-[#92929D] capitalize">
                      {user?.isActive ? (
                        <span className="!min-w-[80px] bg-[var(--seconBg-color)] text-[var(--status-text-color)] px-5 py-[5px] rounded-full">
                          Active
                        </span>
                      ) : (
                        <span className="!min-w-[80px] bg-red-200 text-red-600 px-5 py-[5px] rounded-full">
                          In Active
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 mb-4">
              {dashboard?.farmList.map((farm, index) => (
                // Using index as key is acceptable here since the list order is static
                <div
                  key={index}
                  className="p-4 !items-center rounded-lg shadow-sm bg-white flex justify-between items-start"
                >
                  {/* Left Section: Details */}
                  <div className="flex flex-col justify-center space-y-2 max-w-[30%]">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-[15px] inter-medium text-[#2C2D3E]">{farm.farmName}</h3>
                      {farm.isPrimary && (
                        <div className="inline-flex items-center gap-2 bg-red-50 px-3 py-1 rounded-full">
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          <span className="text-[#3c3c4e] font-medium text-[12px]">Primary</span>
                        </div>
                      )}
                    </div>
                    <p className="text-[13px] text-[#92929D] leading-[20px] inter-light">
                      {farm.farmAddress}, Maharashtra
                    </p>
                  </div>

                  {/* Right Section: Number of Cows */}
                  <div className="relative flex flex-col justify-center items-start p-3 w-[20%] h-20 rounded-lg bg-indigo-50">
                    <span className="absolute left-[-20px] top-2 h-[80%] w-[2px] bg-[#D9D9D9] rounded-l-lg"></span>
                    <span className="text-lg inter-bold text-[#2C2D3E]">{farm.cattleCount}</span>
                    <span className="text-[13px] text-gray-600 leading-tight">Number of Cattle</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CommonScrollbars>
    </div>
  );
};

export default UserDetails;
