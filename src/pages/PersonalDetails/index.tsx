import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import CommonApiRequest from '../../Components/CommonApiRequest';
import CommonScrollbars from '../../Components/CommonScrollbars';
import { useAppSelector } from '../../redux/appSelector';
import { LogoutUser } from '../../Components/LogoutUser';
import { useDispatch } from 'react-redux';
import { type AppDispatch } from '../../redux/store';
import { ApiUrls } from './utils/apis';
import type { ProfileResponse, User } from './utils/types';
import { CommonImages } from '../../utils/static';
import { Eye, EyeClosed, Loader, LockKeyhole } from 'lucide-react';
import { openAlertDialog } from '../../Components/permissionModal';
import { toast } from 'react-toastify';
import type { UploadResponse } from '../../Components/ImageUpload';
import CropImageModal from '../../Components/CropImageModal';
import { setUpdateProfile } from '../Login/Reducers/authSlice';

export const UserDetailsSkeleton = () => (
  <div className="min-h-screen ml-[10px] animate-pulse">
    {/* Top Profile Card */}
    <div className="bg-white p-3 rounded-lg shadow-sm mb-3 pr-[30px]">
      <div className="flex items-center justify-between gap-5">
        {/* Left: Image + Upload */}
        <div className="flex items-center gap-3">
          <div className="w-20 h-20 bg-gray-200 rounded-full" />
          <div className="space-y-2">
            <div className="w-28 h-4 bg-gray-200 rounded" />
            <div className="w-40 h-3 bg-gray-200 rounded" />
          </div>
        </div>

        {/* Right: User Info */}
        <div className="flex items-center gap-x-[50px]">
          {Array.from({ length: 3 }).map((_, i) => (
            <React.Fragment key={i}>
              <div className="flex flex-col space-y-2">
                <div className="w-24 h-4 bg-gray-200 rounded" />
                <div className="w-32 h-3 bg-gray-200 rounded" />
              </div>
              {i < 2 && <div className="w-px h-8 bg-gray-200" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>

    {/* Reset Password Card */}
    <div className="bg-white p-3 rounded-lg shadow-sm pb-[30px]">
      {/* Title */}
      <div className="flex justify-center mb-6">
        <div className="w-40 h-5 bg-gray-200 rounded" />
      </div>

      {/* Form */}
      <div className="w-[400px] mx-auto space-y-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i}>
            <div className="w-32 h-4 bg-gray-200 rounded mb-2" />
            <div className="w-full h-[38px] bg-gray-200 rounded" />
          </div>
        ))}

        {/* Button */}
        <div className="w-full h-10 bg-gray-300 rounded mt-2" />
      </div>
    </div>
  </div>
);

type ResetPasswordForm = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const PersonalDetails: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { accessToken } = useAppSelector();
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [UploadFileLoader, setUploadFileLoader] = useState(false);
  const PORTRAIT_ASPECT = 1; // for 500x500
  const [imageCropModal, setimageCropModal] = useState({
    open: false,
    image: '',
    images: [] as string[],
    currentIndex: 0,
    croppedImages: [] as string[],
    aspect: PORTRAIT_ASPECT,
  });

  // Fetch User Details
  const fetchUserData = useCallback(() => {
    CommonApiRequest<ProfileResponse>('GET', ApiUrls.PERSONAL_DETAILS, {}, setLoading, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).then((res) => {
      if (res.status === 200) {
        setUser((res as unknown as { user: User }).user);
        dispatch(setUpdateProfile({ user: (res as unknown as { user: User }).user }));
      } else if (res.status === 401) {
        LogoutUser(dispatch, navigate, res.message as string);
      } else {
        setLoading(false);
        setUser(null);
      }
    });
  }, [accessToken, dispatch, navigate]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ResetPasswordForm>();

  const submitResetPassword = (data: ResetPasswordForm) => {
    const { promise, close, setPermissionLoading } = openAlertDialog({
      title: 'Change Password',
      description: 'Are you sure you want to change your password?',
      confirmText: 'Yes, Change',
      cancelText: 'Cancel',
    });
    // Await user choice
    promise.then((clicked) => {
      if (clicked?.action === 'Yes, Change') {
        setPermissionLoading?.(true);
        CommonApiRequest<ProfileResponse>('POST', `${ApiUrls.CHANGE_PASSWORD}`, data, setFormLoading, {
          headers: { Authorization: `Bearer ${accessToken}` },
        }).then((res) => {
          if (res.status === 200) {
            setFormLoading(false);
            toast.success(res.message);
            close();
            reset();
          } else if (res.status === 401) {
            setFormLoading(false);
            LogoutUser(dispatch, navigate, res.message as string);
          } else {
            toast.error(res.message || res.data.message);
            close();
            setFormLoading(false);
          }
        });
      }
    });
  };

  // Loading skeleton
  if (loading) return <UserDetailsSkeleton />;
  if (!user) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setimageCropModal({
          open: true,
          images: [],
          currentIndex: 0,
          croppedImages: [],
          image: reader.result as string,
          aspect: imageCropModal.aspect,
        });
      };

      reader.readAsDataURL(file);
    }
  };

  const uploadCroppedImage = async (base64: string, index?: number) => {
    if (!base64) return;
    setUploadFileLoader(true);

    // Base64 → Blob → File
    const response = await fetch(base64);
    const blob = await response.blob();
    const croppedFile = new File([blob], `image_${Date.now()}_${index}.jpg`, { type: 'image/jpeg' });

    const formData = new FormData();
    formData.append('file', croppedFile);

    try {
      const res = await CommonApiRequest<UploadResponse>('POST', ApiUrls.UPLOAD_IMAGE, formData, setUploadFileLoader, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (res.status === 200) {
        CommonApiRequest<ProfileResponse>(
          'PUT',
          `${ApiUrls.UPDATE_USER}/${user?._id}`,
          {
            imageId: (res as unknown as { _id: string })._id,
            imageUrl: (res as unknown as { fileUrl: string }).fileUrl,
            imageTitle: (res as unknown as { originalName: string }).originalName,
          },
          setUploadFileLoader,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        ).then((res) => {
          if (res.status === 200) {
            setUploadFileLoader(false);
            toast.success('Profile Changed Successfully');
            fetchUserData();
            const userDetails = (res.data as unknown as { user: User }).user;
            dispatch(setUpdateProfile({ user: userDetails }));
          } else if (res.status === 401) {
            setUploadFileLoader(false);
            LogoutUser(dispatch, navigate, res.message as string);
          } else {
            toast.error(res.message);
            close();
            setUploadFileLoader(false);
          }
        });
      } else {
        toast.error(res.message || 'Upload failed');
      }
    } catch {
      toast.error('Something went wrong while uploading');
    }
  };

  return (
    <div className="min-h-screen ml-[10px]">
      <CommonScrollbars style={{ height: 35 }}>
        <div className="bg-white p-3 rounded-lg shadow-sm mb-3 pr-[30px]">
          <div className="flex items-center gap-3 justify-between">
            <div className="flex items-center">
              <label className="float-left flex gap-3 items-center p-[6px] cursor-pointer">
                <div className="relative">
                  {UploadFileLoader && (
                    <div
                      className="absolute left-0 top-0 flex items-center justify-center
            w-full h-full text-white
            bg-black/40 rounded-full border border-[#ddd]"
                    >
                      <Loader className="size-8 animate-spin" />
                    </div>
                  )}
                  <img
                    src={user.imageUrl || '/images/user.png'}
                    alt={user.fullName || 'User'}
                    onError={(e) => {
                      e.currentTarget.src = CommonImages.icons.sampleImage;
                    }}
                    className="w-19 h-19 object-cover rounded-full border border-gray-200"
                  />
                </div>
                <div className="flex flex-col">
                  <p className="text-[#6C7985] text-[14px] inter-medium color-[#333] flex items-center gap-2 mb-[4px]">
                    <img src={CommonImages.icons.upload} alt="upload" />{' '}
                    {UploadFileLoader ? 'Uploading...' : 'Upload Picture'}
                  </p>
                  <p className="text-[#6C7985] text-[13px] inter-light">Choose image (500 × 500)</p>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    disabled={UploadFileLoader}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </label>
            </div>
            <div className="flex items-center justify-start gap-x-[50px]">
              <div className="flex flex-col">
                <p className="font-medium text-[14px] text-[#2C2D3E] mb-[4px]">Full Name</p>
                <p className="font-medium text-[13px] text-[#92929D] capitalize">
                  {user.fullName || user?.firstName + ' ' + user?.lastName || '-'}
                </p>
              </div>
              <hr className="w-px h-8 bg-gray-200 border-gray-200" />
              <div className="flex flex-col">
                <p className="font-medium text-[14px] text-[#2C2D3E] mb-[4px]">Email</p>
                <p className="font-medium text-[13px] text-[#92929D]">
                  {user.email || user.firstName + ' ' + user.lastName}
                </p>
              </div>
              <hr className="w-px h-8 bg-gray-200 border-gray-200" />
              <div className="flex flex-col">
                <p className="font-medium text-[14px] text-[#2C2D3E] mb-[4px]">Phone Number</p>
                <p className="font-medium text-[13px] text-[#92929D] capitalize">{user.phone || '-'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-lg shadow-sm pb-[30px]">
          <div className="bg-white rounded-lg">
            <h3 className="flex items-center justify-center text-center text-lg font-semibold mb-4 border-b border-gray-200 pb-4 text-[#2C2D3E] text-center">
              <LockKeyhole className="h-5 w-5 mr-2" /> Reset Password
            </h3>
            <form onSubmit={handleSubmit(submitResetPassword)} className="space-y-4 w-[400px] mx-auto">
              {/* Old Password */}
              <div>
                <label className="text-sm font-medium">
                  Current Password<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showOld ? 'text' : 'password'}
                    {...register('oldPassword', {
                      required: 'Current password is required',
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(/^\s+/, '');
                      },
                    })}
                    className="border h-[38px] text-[13px] rounded w-full p-3 pr-10 outline-none border-gray-300 focus:ring focus:ring-blue-300 mt-1"
                    placeholder="Enter Current Password"
                  />
                  <span
                    className="absolute right-3 top-3 cursor-pointer text-gray-500"
                    onClick={() => setShowOld(!showOld)}
                  >
                    {showOld ? (
                      <EyeClosed className="h-5 w-5 text-gray-500" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-500" />
                    )}
                  </span>
                </div>
                {errors.oldPassword && <p className="text-red-500 text-xs mt-1">{errors.oldPassword.message}</p>}
              </div>
              {/* New Password */}
              <div>
                <label className="text-sm font-medium">
                  New Password<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNew ? 'text' : 'password'}
                    {...register('newPassword', {
                      required: 'New password is required',
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(/^\s+/, '');
                      },
                    })}
                    className="border h-[38px] text-[13px] rounded w-full p-3 pr-10 outline-none border-gray-300 focus:ring focus:ring-blue-300 mt-1"
                    placeholder="Enter New Password"
                  />
                  <span
                    className="absolute right-3 top-3 cursor-pointer text-gray-500"
                    onClick={() => setShowNew(!showNew)}
                  >
                    {showNew ? (
                      <EyeClosed className="h-5 w-5 text-gray-500" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-500" />
                    )}
                  </span>
                </div>
                {errors.newPassword && <p className="text-red-500 text-xs mt-1">{errors.newPassword.message}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-sm font-medium">
                  Confirm Password<span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    {...register('confirmPassword', {
                      required: 'Confirm password is required',
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(/^\s+/, '');
                      },
                      validate: (value) =>
                        value === watch('newPassword') || 'New password and confirm password must match',
                    })}
                    placeholder="Enter Confirm Password"
                    className="border h-[38px] text-[13px] rounded w-full p-3 pr-10 outline-none border-gray-300 focus:ring focus:ring-blue-300 mt-1"
                  />
                  <span
                    className="absolute right-3 top-3 cursor-pointer text-gray-500"
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? (
                      <EyeClosed className="h-5 w-5 text-gray-500" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-500" />
                    )}
                  </span>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={formLoading}
                className="w-full mt-2 bg-[var(--mainBg-color)] text-white py-2 rounded-lg hover:opacity-90 flex items-center justify-center"
              >
                <LockKeyhole className="h-5 w-5 mr-2" /> {formLoading ? 'Please Wait...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </CommonScrollbars>

      {/* SINGLE CROP MODAL */}
      {imageCropModal.open && (
        <CropImageModal
          image={imageCropModal.image}
          aspect={imageCropModal.aspect}
          onClose={() => setimageCropModal({ ...imageCropModal, open: false })}
          onCropDone={(cropped) => {
            uploadCroppedImage(cropped);
            setimageCropModal({ ...imageCropModal, open: false });
          }}
        />
      )}
    </div>
  );
};

export default PersonalDetails;
