import React, { useState } from 'react';
import CommonApiRequest from './CommonApiRequest';
import { ApiUrls } from '../utils/mainapis';
import { useAppSelector } from '../redux/appSelector';
import { toast } from 'react-toastify';
import { Loader } from 'lucide-react';
import { CommonImages } from '../utils/static';
import CropImageModal from './CropImageModal';

export interface UploadResponse {
  _id: string;
  originalName: string;
  fileUrl: string;
  filePath?: string;
  status: number;
}

interface ImageUploadProps {
  onChange: (file: UploadResponse | null) => void;
  label?: string;
  error?: string;
  rationType?: 'portrait' | 'landscape';
}

const SingleImageUpload: React.FC<ImageUploadProps> = ({ onChange, label, error, rationType = 'portrait' }) => {
  const { accessToken } = useAppSelector();

  const [uploadedFile, setUploadedFile] = useState<UploadResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [rawFile, setRawFile] = useState<File | null>(null);

  const PORTRAIT_ASPECT = 1;
  const LANDSCAPE_ASPECT = 684 / 266;

  const [cropModal, setCropModal] = useState({
    open: false,
    image: '',
    aspect: rationType === 'landscape' ? LANDSCAPE_ASPECT : PORTRAIT_ASPECT,
  });

  /** STEP 1 → SELECT FILE → OPEN CROP MODAL */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.length) return;

    const file = fileList[0];

    setRawFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setCropModal({
        open: true,
        image: reader.result as string,
        aspect: cropModal.aspect,
      });
    };
    reader.readAsDataURL(file);

    /** IMPORTANT → RESET INPUT SO SAME IMAGE CAN BE SELECTED AGAIN */
    e.target.value = '';
  };

  /** STEP 2 → UPLOAD CROPPED IMAGE */
  const uploadCroppedImage = async (base64: string) => {
    if (!base64) return;

    setLoading(true);

    const response = await fetch(base64);
    const blob = await response.blob();
    const croppedFile = new File([blob], rawFile?.name || 'image.jpg', { type: 'image/jpeg' });

    const formData = new FormData();
    formData.append('file', croppedFile);

    try {
      const res = await CommonApiRequest<UploadResponse>('POST', ApiUrls.UPLOAD_IMAGE, formData, setLoading, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (res.status === 200) {
        setUploadedFile(res as unknown as UploadResponse);
        onChange(res as unknown as UploadResponse); // return single image
      } else {
        toast.error(res.message || 'Upload Failed');
      }
    } catch {
      toast.error('Something went wrong during upload');
    }

    setLoading(false);
  };

  return (
    <div className="flex flex-col">
      {label && (
        <label className="mb-1 font-medium text-[13px]">
          {label}
          <span className="text-red-500 ml-1">*</span>
        </label>
      )}

      {/* Upload Box */}
      <label className="upload_image_wrappers cursor-pointer">
        {loading ? (
          <Loader className="size-5 animate-spin mb-2" />
        ) : (
          <img src={CommonImages.icons.upload} className="mb-2" alt="upload" />
        )}

        <h4 className="text-[14px] text-black">Upload Picture</h4>

        <p className="text-[#6C7985] text-[13px]">
          {loading ? 'Uploading...' : uploadedFile ? '1 Image Uploaded' : 'No file chosen'}
        </p>

        {rationType === 'landscape' ? (
          <p className="text-[#6C7985] text-[13px]">Choose image (684 × 266)</p>
        ) : (
          <p className="text-[#6C7985] text-[13px]">Choose image (500 × 500)</p>
        )}

        <input
          type="file"
          accept=".jpg,.jpeg,.png"
          disabled={loading}
          onChange={handleFileChange}
          onClick={(e) => e.stopPropagation()}
          className="hidden"
        />
      </label>

      {error && <p className="text-[13px] text-red-500 mt-1">{error}</p>}

      {/* Crop Modal */}
      {cropModal.open && (
        <CropImageModal
          image={cropModal.image}
          aspect={cropModal.aspect}
          onClose={() => setCropModal({ ...cropModal, open: false })}
          onCropDone={(cropped) => {
            uploadCroppedImage(cropped);
            setCropModal({ ...cropModal, open: false });
          }}
        />
      )}
    </div>
  );
};

export default SingleImageUpload;
