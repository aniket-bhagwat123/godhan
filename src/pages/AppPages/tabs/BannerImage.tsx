import React, { useCallback, useEffect } from 'react';
import 'react-quill-new/dist/quill.snow.css';
import CommonScrollbars from '../../../Components/CommonScrollbars';
import CommonApiRequest from '../../../Components/CommonApiRequest';
import type {
  BannerImageResponse,
  BannerImage,
  BannerApiResponse,
  BannerImageData,
  BannerDeleteResponse,
} from '../utils/types';
import { ApiUrls } from '../utils/apis';
import { LogoutUser } from '../../../Components/LogoutUser';
import { useAppSelector } from '../../../redux/appSelector';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../../redux/store';
import { toast } from 'react-toastify';
import SingleImageUpload, { type UploadResponse } from '../../../Components/SingleImageUpload';
import { ImageOff, Loader, X } from 'lucide-react';
import { openAlertDialog } from '../../../Components/permissionModal';

const BannerImage = () => {
  const { accessToken } = useAppSelector();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = React.useState(false);
  const [BannerImages, setBannerImages] = React.useState<BannerImage[]>([]);
  const [formLoading, setFormLoading] = React.useState(false);

  const ListingApiCalling = useCallback(() => {
    CommonApiRequest<BannerApiResponse>(
      'GET',
      ApiUrls.ADD_BANNER,
      {
        page: 1,
        limit: 10,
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
        const { banners } = res.data as unknown as BannerImageData;
        setBannerImages(banners);
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
      }
    });
  }, [dispatch, accessToken, navigate]);

  useEffect(() => {
    ListingApiCalling();
  }, [ListingApiCalling]);

  const onChangeUploadImage = (file: UploadResponse | null) => {
    const banner_gallery = file as unknown as UploadResponse;

    const filteredData = [
      {
        imageId: banner_gallery?._id,
        bannerName: banner_gallery?.originalName,
        imageUrl: banner_gallery?.fileUrl,
        imageTitle: banner_gallery?.originalName,
        bannerType: banner_gallery?.originalName,
        isActive: true,
      },
    ];

    CommonApiRequest<BannerImageResponse>(
      'POST',
      ApiUrls.ADD_BANNER,
      {
        images: filteredData,
      },
      setFormLoading,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    ).then((res) => {
      if (res.status === 200) {
        toast.success(res.message);
        close();
        ListingApiCalling();
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        toast.error(res.message);
        setFormLoading(false);
      }
    });
  };

  const handleDelete = (_data: { _id: string }) => {
    const { promise, close, setPermissionLoading } = openAlertDialog({
      title: 'Delete Banner Image',
      description: 'Are you sure you want to delete this banner image?',
      confirmText: 'Yes, Delete',
      cancelText: 'Cancel',
    });

    // Await user choice
    promise.then((clicked) => {
      if (clicked?.action === 'Yes, Delete') {
        setPermissionLoading?.(true);
        CommonApiRequest<BannerDeleteResponse>('DELETE', ApiUrls.BANNER + `/${_data._id}`, {}, setFormLoading, {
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
    <div className="w-full bg-white banner_image_section">
      <CommonScrollbars style={{ height: 120 }}>
        {BannerImages?.length < 5 && (
          <div className="relative">
            {(formLoading || loading) && (
              <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center bg-white opacity-[1] !z-[9]">
                <Loader className="size-5 animate-spin mb-2" />
                <p className="text-[#6C7985] text-[13px]">Please wait while we are processing your request !</p>
              </div>
            )}
            <SingleImageUpload label="Profile Image" onChange={onChangeUploadImage} rationType="landscape" />
          </div>
        )}

        {BannerImages?.length > 0 ? (
          <div className="flex flex-wrap gap-4 mt-3">
            {BannerImages.map((file, index) => {
              return (
                <div key={file._id || index} className="relative w-20">
                  {/* DELETE BUTTON */}
                  <span
                    onClick={() => handleDelete(file)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-[2px] h-4 w-4 flex items-center justify-center cursor-pointer z-[9]"
                  >
                    <X className="w-3 h-3" />
                  </span>

                  <img
                    src={file.images[0].imageUrl}
                    alt="preview"
                    className="w-20 h-20 object-contain border border-gray-300 rounded"
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-row items-center justify-start mt-5 gap-2 text-red-500 text-[14px]">
            <ImageOff />
            <p>There is no banner image</p>
          </div>
        )}
      </CommonScrollbars>
    </div>
  );
};

export default BannerImage;
