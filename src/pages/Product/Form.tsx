import React, { useCallback, useEffect, useState } from 'react';
import ReusableForm, { type Field } from '../../Components/ReusableForm';
import { ApiUrls } from './utils/apis';
import { CommonImages, PrivateRoutesLinks } from '../../utils/static';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAppSelector } from '../../redux/appSelector';
import type {
  SelectOptionType,
  ListTypes,
  ProductListResponse,
  Variant,
  ReviewListingResponse,
  ReviewsResponse,
  ReviewsData,
  DeleteReviewResponse,
  ReviewImage,
} from './utils/types';
import { removeFields } from '../../utils/removeFields';
import CommonScrollbars from '../../Components/CommonScrollbars';
import CommonApiRequest from '../../Components/CommonApiRequest';
import { LogoutUser } from '../../Components/LogoutUser';
import { useDispatch } from 'react-redux';
import type { CategoryListResponse } from '../Category/utils/types';
import type { YoutubeItem } from '../../Components/YoutubeMultipleUrlsField';
import { ArrowLeftIcon, StarOff, Trash } from 'lucide-react';
import { openAlertDialog } from '../../Components/permissionModal';
import MediaPreviewModal from '../../Components/MediaPreviewModal';
import CommonDateTime from '../../Components/CommonDateTime';

export const ReviewSkeleton = () => {
  return (
    <div className="float-left w-full bg-white p-[12px] rounded-[0px_0px_10px_10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)]">
      <div className="float-left w-full">
        {/* Header Skeleton */}
        <div className="h-[22px] w-[180px] bg-gray-200 rounded mb-4 animate-pulse"></div>

        {/* Rating Skeleton */}
        <div className="flex items-center gap-2 mb-6 animate-pulse">
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-4 h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-4 w-20 bg-gray-200 rounded"></div>
        </div>

        {/* Reviews Skeleton List (4 items) */}
        <div className="space-y-4">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="border border-gray-200 rounded-xl p-4 flex gap-4 bg-white animate-pulse">
              {/* Avatar */}
              <div className="w-14 h-14 bg-gray-200 rounded-full"></div>

              {/* Content */}
              <div className="flex-1 flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  {/* Name + Date */}
                  <div className="h-4 w-[180px] bg-gray-200 rounded"></div>

                  {/* Stars */}
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="w-4 h-4 bg-gray-200 rounded"></div>
                    ))}
                  </div>

                  {/* Description */}
                  <div className="h-3 w-full bg-gray-200 rounded"></div>
                  <div className="h-3 w-[80%] bg-gray-200 rounded"></div>
                </div>

                {/* Status + Actions */}
                <div className="flex justify-between items-end">
                  <div className="h-6 w-[70px] bg-gray-200 rounded-full"></div>

                  <div className="flex items-center gap-3">
                    <div className="w-12 h-6 bg-gray-200 rounded-full"></div>
                    <div className="w-[1px] h-[30px] bg-gray-200"></div>
                    <div className="w-5 h-5 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProductForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState<boolean>(false);
  const params = useParams<{ id: string }>();
  const { product, accessToken } = useAppSelector();
  const [categoryOptions, setCategoryOptions] = useState<SelectOptionType[]>([]);
  const productData = product?.list?.find((item: ListTypes) => item._id === params.id);
  const [activeTab, setActiveTab] = useState<string>('details');
  const [reviews, setReviews] = useState<ReviewsData>({
    reviews: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      totalRecords: 0,
    },
  });
  const [ReviewLoader, setReviewLoader] = useState<boolean>(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMedia, setPreviewMedia] = useState<ReviewImage[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [formLoading, setFormLoading] = useState<boolean>(false);

  console.log('formLoading', formLoading);

  const openPreview = (media: ReviewImage[], index: number) => {
    setPreviewMedia(media);
    setPreviewIndex(index);
    setPreviewOpen(true);
  };

  // CATEGORY API CALLING
  useEffect(() => {
    CommonApiRequest<CategoryListResponse>(
      'GET',
      ApiUrls.CATEGORY,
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
        setCategoryOptions(
          res.data.categories
            ?.filter((item) => item?.isActive)
            ?.map((elm) => ({
              ...elm,
              label: elm?.categoryName,
              value: elm?._id,
            })) ?? []
        );
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        setCategoryOptions([]);
      }
    });
  }, [accessToken, dispatch, navigate]);

  // REVIEWS API CALLING
  const ListingReviewApiCalling = useCallback(() => {
    if (activeTab === 'reviews') {
      CommonApiRequest<ReviewsResponse>(
        'GET',
        ApiUrls.REVIEWS + `/${params.id}`,
        {
          page: 1,
          limit: 5000,
          isActive: true,
        },
        setReviewLoader,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      ).then((res) => {
        if (res.status === 200) {
          setReviewLoader(false);
          setReviews((res as unknown as ReviewsResponse).data);
        } else if (res.status === 401) {
          LogoutUser(dispatch, navigate, res.message as string);
        } else {
          toast.error(res.data.message || res.message);
          setReviewLoader(false);
          setReviews({ reviews: [], pagination: { currentPage: 1, totalPages: 1, pageSize: 10, totalRecords: 0 } });
        }
      });
    }
  }, [accessToken, dispatch, navigate, activeTab, params.id]);

  useEffect(() => {
    ListingReviewApiCalling();
  }, [ListingReviewApiCalling]);

  const fields: Field[] = [
    { name: 'profilePic', label: 'Product Image', type: 'image', required: true, isRightColumn: true },
    {
      name: 'product_gallery',
      label: 'Product Gallery',
      type: 'imageMultiple',
      required: false,
      isRightColumn: true,
      rationType: 'portrait',
    },
    { name: 'categoryId', label: 'Category', type: 'select', options: categoryOptions, required: true },
    { name: 'productName', label: 'Product Name', type: 'text', required: true },
    { name: 'productDescription', label: 'Description', type: 'textarea', required: true, limit: 1000 },
    { name: 'gst', label: 'GST in Percentage', type: 'number_gst', required: false },
    { name: 'shippingCharges', label: 'Shipping Charges', type: 'number_shipping_charges', required: false },
    { name: 'isStockAvailable', label: 'Available in stock or not?', type: 'radio' },
    { name: 'skuCode', label: 'SKU Code', type: 'text', required: false },
    { name: 'hsnCode', label: 'HSN Code', type: 'number', required: false },
    { name: 'variants', label: 'Variant Details', type: 'variants', required: true },
    { name: 'youtubeUrls', label: 'Youtube URL', type: 'youtubeMultipleUrls', required: false },
    { name: 'isActive', label: 'Status', type: 'activeStatus', required: true },
  ];

  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex mb-[5px]">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-4 h-4 ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.97a1 1 0 00.95.69h4.178c.969 0 1.371 1.24.588 1.81l-3.382 2.455a1 1 0 00-.364 1.118l1.287 3.97c.3.921-.755 1.688-1.538 1.118l-3.382-2.455a1 1 0 00-1.176 0l-3.382 2.455c-.783.57-1.838-.197-1.538-1.118l1.287-3.97a1 1 0 00-.364-1.118L2.049 9.397c-.783-.57-.38-1.81.588-1.81h4.178a1 1 0 00.95-.69l1.286-3.97z" />
          </svg>
        ))}
      </div>
    );
  };

  const handleSubmit = (data: Record<string, unknown>) => {
    const { profilePic } = data as { profilePic: { _id: string; fileUrl: string; originalName: string } };
    const { product_gallery } = data as { product_gallery: { _id: string; fileUrl: string; originalName: string }[] };
    const { variants } = data as { variants: Variant[] };
    const { youtubeUrls } = data as { youtubeUrls: YoutubeItem[] };
    const youtubeUrlsUpdate = youtubeUrls?.filter(
      (item) => item?.title !== '' && item?.title !== undefined && item?.url !== '' && item?.url !== undefined
    );

    if (profilePic) {
      data.imageId = profilePic?._id;
      data.imageUrl = profilePic?.fileUrl;
      data.imageTitle = profilePic?.originalName;
    }

    if (product_gallery) {
      data.product_gallery = product_gallery?.map((item) => {
        return {
          id: item?._id,
          url: item?.fileUrl,
          title: item?.originalName,
        };
      });
    }

    if (youtubeUrlsUpdate?.length > 0) {
      data.youtubeUrls = youtubeUrlsUpdate?.map((item) => {
        return {
          title: item?.title,
          url: item?.url,
        };
      });
    } else {
      data.youtubeUrls = [];
    }

    const catgoryName = categoryOptions?.find((item) => item.value === data.categoryId)?.label;

    const filteredData = removeFields(
      {
        ...data,
        categoryName: catgoryName,
        isStockAvailable: data.isStockAvailable === 'yes' ? true : false,
        gst: Number(data.gst),
        shippingCharges: Number(data.shippingCharges),
        variants: variants.map((item) => {
          return {
            size: item.size,
            price: Number(item.price),
            finalPrice: Number(item.finalPrice) || 0,
          };
        }),
        productPrice: Math.min(...variants.map((item) => Number(item.price))),
      },
      ['createdAt', 'updatedAt', 'deletedAt', '_id', 'profilePic', 'discount', 'productNameLc']
    );

    CommonApiRequest<ProductListResponse>(
      params.id ? 'PUT' : 'POST',
      params.id ? `${ApiUrls.UPDATE_PRODUCT}/${params.id}` : ApiUrls.ADD_PRODUCT,
      params.id ? filteredData : { ...filteredData, deletedAt: null },
      setLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        navigate(PrivateRoutesLinks.PRODUCT);
        toast.success(res.message);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        toast.error(res.data.message);
        setLoading(false);
      }
    });
  };

  const handleDelete = async (row: { _id: string }) => {
    const { promise, close, setPermissionLoading } = openAlertDialog({
      title: 'Delete Review',
      description: 'Are you sure you want to delete this review?',
      confirmText: 'Yes, Delete',
      cancelText: 'Cancel',
    });

    // Await user choice
    promise.then((clicked) => {
      if (clicked?.action === 'Yes, Delete') {
        setPermissionLoading?.(true);
        CommonApiRequest<DeleteReviewResponse>('DELETE', ApiUrls.DELETE_REVIEW + `/${row._id}`, {}, setFormLoading, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }).then((res) => {
          if (res.status === 200) {
            ListingReviewApiCalling();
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
        });
      }
    });
  };

  const totalRating = reviews?.reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = totalRating / reviews?.reviews.length;
  const finalRatingUpdate = Math.ceil(averageRating);
  const finalRating = averageRating.toFixed(1);

  const isVideoFile = (url?: string) => {
    if (!url) return false;
    const extension = url.split('.').pop()?.toLowerCase();
    return ['mp4', 'mov', 'webm', 'ogg'].includes(extension || '');
  };

  return (
    <div className="ml-[10px] float-left w-full">
      <div className="mb-3 text-sm text-gray-500 font-medium flex justify-between items-center gap-2">
        <div className="flex items-center gap-1">
          Product Name : <div className="text-[var(--mainBg-color)]">{productData?.productName}</div>
        </div>
        <Link className="flex items-center gap-1 !text-[#333] mr-3" to={PrivateRoutesLinks.PRODUCT}>
          {' '}
          <ArrowLeftIcon className="w-4 h-4" /> Back
        </Link>
      </div>
      <CommonScrollbars
        className="rounded-[10px_10px_0px_0px]"
        style={{
          height: 62,
        }}
      >
        <div className="sticky top-0 z-[999] bg-white rounded-[10px_10px_0px_0px] relative flex items-center gap-6 pb-3 py-3 px-3 border-b border-gray-200">
          <div
            className={`relative flex items-center gap-2 cursor-pointer
                ${
                  activeTab === 'details'
                    ? 'font-semibold text-[var(--mainBg-color)] after:content-[""] after:absolute after:left-0 after:-bottom-[13px] after:h-[2px] after:w-full after:bg-[var(--mainBg-color)]'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
            onClick={() => setActiveTab('details')}
          >
            <span className="text-sm font-medium">Edit</span>
          </div>
          <div
            className={`relative flex items-center gap-2 cursor-pointer
                ${
                  activeTab === 'reviews'
                    ? 'font-semibold text-[var(--mainBg-color)] after:content-[""] after:absolute after:left-0 after:-bottom-[13px] after:h-[2px] after:w-full after:bg-[var(--mainBg-color)]'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
            onClick={() => setActiveTab('reviews')}
          >
            <span className="text-sm font-medium">Reviews</span>
          </div>
        </div>
        {/* Details Grid */}
        {activeTab === 'details' && (
          <div className="float-left w-full bg-white p-[12px] rounded-[0px_0px_10px_10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)]">
            <ReusableForm
              fields={fields}
              onSubmit={handleSubmit}
              buttonText="Product"
              ApiLoading={loading}
              isAllowBackButton
              EditData={productData}
              columnsAllow={true}
            />
          </div>
        )}

        {/* reviews Grid */}
        {activeTab === 'reviews' && (
          <>
            {ReviewLoader ? (
              <ReviewSkeleton />
            ) : (
              <div className="float-left w-full bg-white p-[12px] rounded-[0px_0px_10px_10px] shadow-[0_0_30px_0_rgba(0,0,0,0.05)]">
                {reviews?.reviews?.length > 0 ? (
                  <div className="float-left w-full ">
                    {/* Header */}
                    <h2 className="text-[19px] text-black inter-semibold mb-2">Product Reviews</h2>

                    <div className="flex items-center gap-2 mb-6">
                      <StarRating rating={finalRatingUpdate} />
                      <span className="text-gray-600 text-sm">{finalRating} out of 5</span>
                    </div>

                    {/* Reviews List */}
                    <div className="space-y-4">
                      {reviews?.reviews?.map((elment: ReviewListingResponse, key: number) => {
                        return (
                          <div key={key} className="border border-gray-200 rounded-xl p-4 flex gap-4 bg-white">
                            {/* Avatar */}
                            <img
                              src={elment?.user.avatar || CommonImages.icons.sampleImage}
                              alt={elment?.user.fullName}
                              className="w-14 h-14 object-cover rounded-full border border-gray-200"
                            />

                            {/* Content */}
                            <div className="flex-1 flex flex-col gap-2">
                              <div className="flex flex-col items-start gap-[3px]">
                                <h3 className="w-full inter-semibold text-[15px] gap-5 flex items-center justify-between">
                                  <div className="gap-5 flex items-center">
                                    {elment?.user.fullName}{' '}
                                    <span className="text-[12px] text-gray-500 inter-light">
                                      {CommonDateTime(elment.updatedAt as moment.MomentInput, 'DD MMM YYYY, hh:mm A')}
                                    </span>
                                  </div>
                                  <span
                                    className="px-3 py-[5px] text-[13px] inter-light rounded-[4px] capitalize text-red-600 bg-red-100 flex items-center gap-1 cursor-pointer"
                                    onClick={() => handleDelete(elment)}
                                  >
                                    <Trash className="h-[15px] w-[15px]" />
                                    Delete
                                  </span>
                                </h3>
                                <StarRating rating={elment.rating} />
                                {elment.description && (
                                  <p className="text-gray-600 mt-1 text-[13px]">{elment.description}</p>
                                )}
                                {elment?.images?.length > 0 && (
                                  <div className="flex items-center gap-2 mt-2">
                                    {elment?.images?.map((elms: { thumbnail: string; url: string }, key: number) => {
                                      if (isVideoFile(elms?.url)) {
                                        return (
                                          <div
                                            key={key}
                                            className="w-12 h-12 rounded-[4px] overflow-hidden relative cursor-pointer"
                                            onClick={() => openPreview(elment.images, key)}
                                          >
                                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/50 w-12 h-12 flex items-center justify-center">
                                              <img
                                                src={CommonImages.icons.playButton}
                                                alt={'play'}
                                                className="w-6 h-6 object-cover object-center"
                                                key={key}
                                              />
                                            </div>
                                            <img
                                              src={elms?.thumbnail || CommonImages.icons.sampleImage}
                                              alt={elms?.thumbnail}
                                              className="w-12 h-12 object-cover object-center rounded-[4px] border border-gray-200"
                                              key={key}
                                            />
                                          </div>
                                        );
                                      } else {
                                        return (
                                          <img
                                            src={elms?.url || elms?.thumbnail || CommonImages.icons.sampleImage}
                                            alt={elms?.thumbnail}
                                            className="w-12 h-12 object-cover object-center rounded-[4px] border border-gray-200 cursor-pointer"
                                            key={key}
                                            onClick={() => openPreview(elment.images, key)}
                                          />
                                        );
                                      }
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="float-left w-full h-[calc(100vh-140px-48px)] bg-white p-[12px]">
                    <div className="flex flex-col items-center justify-center h-full">
                      <StarOff className="w-[50px] h-[50px] text-gray-500" />
                      <h2 className="text-[15px] text-gray-500 mt-3">No reviews found</h2>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </CommonScrollbars>

      {previewOpen && (
        <MediaPreviewModal
          isOpen={previewOpen}
          media={previewMedia}
          startIndex={previewIndex}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
};

export default ProductForm;
