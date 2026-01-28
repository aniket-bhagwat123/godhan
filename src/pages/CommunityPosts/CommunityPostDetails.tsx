import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Film, Flag, Heart, MessageCircle, MessageSquareOff } from 'lucide-react';
import CommonScrollbars from '../../Components/CommonScrollbars';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CommonImages, PrivateRoutesLinks } from '../../utils/static';
import { useAppSelector } from '../../redux/appSelector';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { LogoutUser } from '../../Components/LogoutUser';
import { useDispatch } from 'react-redux';
import { ApiUrls } from './utils/apis';
import type { ListTypes, PostListApiResponse } from './utils/types';
import TimeAgo from '../../Components/getTimeAgo';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';

type ActiveTab = 'comments' | 'reports';

const PostDetailsSkeleton = () => {
  return (
    <div className="min-h-screen ml-[10px]">
      {/* Breadcrumb */}
      <div className="mb-3 w-48 h-4 bg-gray-200 rounded"></div>

      {/* Post Card */}
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow border border-gray-200 animate-pulse">
        <div className="grid grid-cols-2 gap-5 p-3">
          {/* LEFT SECTION */}
          <div className="flex flex-col gap-5 border-r border-gray-200 pr-5">
            {/* User Info */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-300 rounded-full" />
              <div className="space-y-2">
                <div className="h-4 w-32 bg-gray-300 rounded" />
                <div className="h-3 w-20 bg-gray-200 rounded" />
              </div>
            </div>

            {/* Caption */}
            <div className="space-y-2">
              <div className="h-3 w-full bg-gray-200 rounded" />
              <div className="h-3 w-5/6 bg-gray-200 rounded" />
              <div className="h-3 w-4/6 bg-gray-200 rounded" />
            </div>

            {/* Image */}
            <div className="h-[337px] w-full bg-gray-300 rounded-lg" />
          </div>

          {/* RIGHT SECTION */}
          <div className="space-y-4">
            {/* Likes & Comments & Reports */}
            <div className="flex gap-6 border-b border-gray-200 pb-3">
              <div className="h-4 w-24 bg-gray-300 rounded" />
              <div className="h-4 w-28 bg-gray-300 rounded" />
              <div className="h-4 w-28 bg-gray-300 rounded" />
            </div>

            {/* Comments */}
            <div className="space-y-4 h-[410px] overflow-hidden">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 bg-gray-300 rounded-full" />
                  <div className="flex-1 bg-gray-100 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between">
                      <div className="h-3 w-24 bg-gray-300 rounded" />
                      <div className="h-3 w-12 bg-gray-200 rounded" />
                    </div>
                    <div className="h-3 w-full bg-gray-200 rounded" />
                    <div className="h-3 w-5/6 bg-gray-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CommunityPostDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { accessToken } = useAppSelector();

  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [currentPostDetails, setCurrentPostDetails] = useState<ListTypes>({} as ListTypes);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<ActiveTab>('comments');
  const [reportSelected, setReportSelected] = useState<string>('all');

  const images = currentPostDetails?.images || [];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reports = currentPostDetails?.reports || [];

  useEffect(() => {
    setActiveImageIndex(0);
  }, [currentPostDetails?.id]);

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<ListTypes>('GET', ApiUrls.POST, { postId: id }, setLoading, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).then((res) => {
      if (res.status === 200) {
        const { posts } = res.data as unknown as { posts: ListTypes[] };
        setCurrentPostDetails(posts?.[0] || ({} as ListTypes));
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      }
      setLoading(false);
    });
  }, [accessToken, dispatch, navigate, id]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const groupedReports = useMemo(() => {
    return reports.reduce<Record<string, number>>((acc, curr) => {
      const reportDetails = curr.reportDetails as { reportText: string };

      acc[reportDetails?.reportText] = (acc[reportDetails?.reportText] || 0) + 1;

      return acc;
    }, {});
  }, [reports]);

  if (loading) return <PostDetailsSkeleton />;
  if (!currentPostDetails) return null;

  const isVideoFile = (url?: string) => {
    if (!url) return false;
    const extension = url.split('.').pop()?.toLowerCase();
    return ['mp4', 'mov', 'webm', 'ogg'].includes(extension || '');
  };

  console.log('formLoading', formLoading);
  const handleToggleStatus = (row: ListTypes) => {
    const { promise, close, setPermissionLoading } = openAlertDialog({
      title: row?.isActive ? 'Deactivate Post' : 'Activate Post',
      description: 'Are you sure you want to ' + (row?.isActive ? 'deactivate' : 'activate') + ' this post?',
      confirmText: 'Yes',
      cancelText: 'Cancel',
    });

    // Await user choice
    promise.then((clicked) => {
      if (clicked?.action === 'Yes') {
        setPermissionLoading?.(true);
        CommonApiRequest<PostListApiResponse>(
          'PUT',
          `${ApiUrls.UPDATE_POST}/${row?.id}`,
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

  return (
    <div className="min-h-screen ml-[10px]">
      <div className="mb-3 text-sm text-gray-500">
        <Link to={PrivateRoutesLinks.COMMUNITY_POST} className="!text-[#000000]">
          Community Posts
        </Link>{' '}
        &gt; <span className="font-medium text-[var(--mainBg-color)]">Post Details</span>
      </div>

      <CommonScrollbars style={{ height: 57 }}>
        <div className="max-w-6xl mx-auto bg-white rounded-lg shadow border border-gray-200">
          <div className="grid grid-cols-2 gap-5 p-3">
            <div className="flex flex-col gap-5 border-r border-gray-200 pr-5">
              {/* USER */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={currentPostDetails?.user?.avatar || CommonImages.icons.sampleImage}
                    className="w-12 h-12 rounded-full object-cover"
                    onError={(e) => (e.currentTarget.src = CommonImages.icons.sampleImage)}
                  />
                  <div>
                    <h4 className="font-semibold capitalize">
                      {currentPostDetails?.user?.fullName ? currentPostDetails?.user?.fullName : 'User Deleted !'}
                    </h4>
                    <p className="text-xs text-gray-500">
                      <TimeAgo date={new Date(currentPostDetails?.createdAt).toString()} />
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {currentPostDetails?.isActive ? (
                    <span className="!min-w-[60px] bg-[var(--seconBg-color)] text-[var(--status-text-color)] px-3 py-[3px] text-[14px] rounded-full">
                      Active
                    </span>
                  ) : (
                    <span className="!min-w-[60px] bg-red-200 text-red-600 px-3 py-[3px] text-[14px] rounded-full">
                      In Active
                    </span>
                  )}
                  <button
                    onClick={() => handleToggleStatus?.(currentPostDetails)}
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-all duration-300 
                    ${currentPostDetails?.isActive ? 'bg-[var(--mainBg-color)]' : 'bg-gray-300'}`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow transform transition-all duration-300
                      ${currentPostDetails?.isActive ? 'translate-x-6' : 'translate-x-0'}`}
                    ></div>
                  </button>
                </div>
              </div>

              {/* CAPTION */}
              <p className="text-sm text-gray-700">{currentPostDetails?.caption}</p>

              {/* IMAGE SLIDER */}
              <div className="relative h-[337px] border border-gray-200 rounded-lg bg-gray-100">
                {images.length > 1 && (
                  <button
                    disabled={activeImageIndex === 0}
                    onClick={() => setActiveImageIndex((p) => p - 1)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow z-10"
                  >
                    <ChevronLeft />
                  </button>
                )}

                {images[activeImageIndex]?.imageUrl ? (
                  <>
                    {isVideoFile(images[activeImageIndex]?.imageUrl) ? (
                      <video
                        src={images[activeImageIndex]?.imageUrl}
                        controls
                        autoPlay
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <>
                        <img
                          src={images[activeImageIndex]?.imageUrl}
                          className="h-full w-full object-contain"
                          onError={(e) => (e.currentTarget.src = CommonImages.icons.sampleImage)}
                        />

                        {images.length > 1 && (
                          <button
                            disabled={activeImageIndex === images.length - 1}
                            onClick={() => setActiveImageIndex((p) => p + 1)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow"
                          >
                            <ChevronRight />
                          </button>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col gap-3 w-full h-full items-center justify-center text-center text-gray-500">
                    <Film className="w-10 h-10" />
                    No files Uploaded
                  </div>
                )}
              </div>

              {/* THUMBNAILS */}
              {currentPostDetails?.images?.length > 1 && (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {currentPostDetails?.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveImageIndex(index)}
                      className={`flex-shrink-0 border rounded-md p-[2px]
                          ${activeImageIndex === index ? 'border-[var(--mainBg-color)]' : 'border-gray-300'}`}
                    >
                      <img
                        src={img.thumbnail}
                        alt="Thumbnail"
                        className="h-16 w-20 object-contain border border-gray-200 bg-gray-100 rounded"
                        onError={(e) => {
                          e.currentTarget.src = CommonImages.icons.sampleImage;
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-6 border-b border-gray-200 pb-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <Heart className="w-5 h-5" />
                  <span className="text-sm font-medium">{currentPostDetails?.likeCount} Likes</span>
                </div>

                <div
                  className={`relative flex items-center gap-2 cursor-pointer
                  ${
                    activeTab === 'comments'
                      ? 'font-semibold text-[var(--mainBg-color)] after:content-[""] after:absolute after:left-0 after:-bottom-[13px] after:h-[2px] after:w-full after:bg-[var(--mainBg-color)]'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                  onClick={() => setActiveTab('comments' as ActiveTab)}
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">{currentPostDetails?.commentCount} Comments</span>
                </div>

                <div
                  className={`relative flex items-center gap-2 cursor-pointer
                  ${
                    activeTab === 'reports'
                      ? 'font-semibold text-[var(--mainBg-color)] after:content-[""] after:absolute after:left-0 after:-bottom-[13px] after:h-[2px] after:w-full after:bg-[var(--mainBg-color)]'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                  onClick={() => setActiveTab('reports' as ActiveTab)}
                >
                  <Flag className="w-5 h-5" />
                  <span className="text-sm font-medium">{currentPostDetails?.reportCount} Reports</span>
                </div>
              </div>

              {activeTab === 'comments' && (
                <div className="h-[410px] overflow-y-auto space-y-4 mt-4">
                  {currentPostDetails?.comments?.length === 0 || Object.keys(currentPostDetails).length === 0 ? (
                    <div className="text-center flex flex-col items-center gap-2 text-gray-500 py-8">
                      <MessageSquareOff />
                      No comments yet
                    </div>
                  ) : (
                    currentPostDetails?.comments?.map((comment, i) => (
                      <div key={`${comment.id}-${i}`} className="flex gap-3">
                        <img
                          src={comment.user?.avatar || CommonImages.icons.sampleImage}
                          onError={(e) => (e.currentTarget.src = CommonImages.icons.sampleImage)}
                          className="w-[45px] h-10 rounded-full"
                        />
                        <div className="bg-gray-100 rounded-lg p-3 w-full">
                          <div className="flex justify-between">
                            <span className="font-semibold text-sm">{comment.user?.fullName || 'Anonymous'}</span>
                            <span className="text-xs text-gray-500">
                              <TimeAgo date={new Date(comment.updatedAt).toString()} />
                            </span>
                          </div>
                          <p className="text-sm mt-1">{comment.text}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'reports' && (
                <div className="h-[410px] overflow-y-auto space-y-4 mt-4">
                  {reports?.length === 0 ? (
                    <div className="text-center flex flex-col items-center gap-2 text-gray-500 py-8">
                      <Flag />
                      No reports yet
                    </div>
                  ) : (
                    <>
                      {/* SUMMARY */}
                      <div className="flex flex-wrap gap-3">
                        <div
                          className={`flex gap-[4px] items-center justify-between text-[13px] px-[15px] py-[5px] h-auto leading-normal border border-[#ddd] rounded-full cursor-pointer hover:bg-gray-100 ${reportSelected === 'all' ? 'bg-gray-200' : ''}`}
                          onClick={() => setReportSelected('all')}
                        >
                          <span className="capitalize">All</span>
                          <span className="font-semibold">{currentPostDetails?.reportCount}</span>
                        </div>
                        {Object.entries(groupedReports).map(([reportText, count]) => (
                          <div
                            key={reportText}
                            className={`flex gap-[4px] items-center justify-between text-[13px] px-[15px] py-[5px] h-auto leading-normal border border-[#ddd] rounded-full cursor-pointer hover:bg-gray-100 ${reportSelected === reportText ? 'bg-gray-200' : ''}`}
                            onClick={() => setReportSelected(reportText)}
                          >
                            <span className="capitalize">{reportText || 'N/A'}</span>
                            <span className="font-semibold">{count}</span>
                          </div>
                        ))}
                      </div>

                      {/* LIST */}
                      {reports
                        ?.filter(
                          (report) =>
                            reportSelected === 'all' ||
                            (report?.reportDetails as { reportText: string })?.reportText === reportSelected
                        )
                        .map(
                          (report: {
                            id: string;
                            user: { fullName: string; avatar: string } | null;
                            reason: string;
                            createdAt: string;
                          }) => (
                            <div
                              key={report.id}
                              className="flex gap-3 border border-gray-200 rounded-lg p-3 bg-gray-50"
                            >
                              <img
                                src={report.user?.avatar || CommonImages.icons.sampleImage}
                                onError={(e) => (e.currentTarget.src = CommonImages.icons.sampleImage)}
                                className="w-10 h-10 rounded-full"
                              />
                              <div className="flex-1">
                                <div className="flex justify-between">
                                  <span className="font-semibold text-sm capitalize">
                                    {report.user?.fullName || 'Anonymous'}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    <TimeAgo date={new Date(report.createdAt).toString()} />
                                  </span>
                                </div>
                                {report.reason ? (
                                  <span className="inline-block mt-1 text-xs bg-red-100 text-red-700 px-2 py-[2px] rounded-full">
                                    {report.reason}
                                  </span>
                                ) : (
                                  '-'
                                )}
                              </div>
                            </div>
                          )
                        )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </CommonScrollbars>
    </div>
  );
};

export default CommunityPostDetails;
