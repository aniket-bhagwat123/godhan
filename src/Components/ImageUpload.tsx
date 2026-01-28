import React, { useEffect, useState } from 'react';
import CommonApiRequest from './CommonApiRequest';
import { ApiUrls } from '../utils/mainapis';
import { useAppSelector } from '../redux/appSelector';
import { toast } from 'react-toastify';
import { Loader, X } from 'lucide-react';
import { CommonImages } from '../utils/static';
import CropImageModal from './CropImageModal';
import MultiCropImageModal from './MultiCropImageModal';

export interface UploadResponse {
  success?: boolean;
  message?: string;
  fileUrl?: string;
  name?: string;
  originalName: string;
  filePath?: string;
  fileType?: string;
  fileSize?: number;
  active?: boolean;
  deletedAt?: string | null;
  author?: string;
  uploadDate?: string;
  _id: string;
  createdAt?: string;
  updatedAt?: string;
  timestamp?: string;
  path?: string;
  status: number;
}

interface ImageUploadProps {
  value?: File | null;
  EditValue?: { _id: string; originalName: string; fileUrl: string } | null;
  EditValueMultiple?: {
    _id?: string;
    originalName: string;
    fileUrl: string;
    id?: string;
  }[];
  onChange: (file: UploadResponse | UploadResponse[] | null) => void;
  required?: boolean;
  label?: string;
  error?: string;
  isMultiple?: boolean;
  rationType?: 'portrait' | 'landscape';
  setImageUploadLoader?: (loading: boolean) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onChange,
  EditValue,
  EditValueMultiple,
  required,
  label,
  error,
  isMultiple = false,
  rationType = 'portrait',
  setImageUploadLoader,
}) => {
  const { accessToken } = useAppSelector();

  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadResponse[]>([]);
  const [uploading, setUploading] = useState(false);
  const PORTRAIT_ASPECT = 1; // for 500x500
  const LANDSCAPE_ASPECT = 684 / 266; // for 684x266
  const [imageCropModal, setimageCropModal] = useState({
    open: false,
    image: '',
    images: [] as string[],
    currentIndex: 0,
    croppedImages: [] as string[],
    aspect: rationType === 'landscape' ? LANDSCAPE_ASPECT : PORTRAIT_ASPECT,
  });

  // Initialize MULTIPLE edit
  useEffect(() => {
    if (isMultiple && EditValueMultiple) {
      const mapped = EditValueMultiple.map((file) => ({
        ...file,
        _id: file._id || file.id || '',
        status: 200,
        originalName: file.originalName,
        fileUrl: file.fileUrl,
      })) as UploadResponse[];

      setUploadedFiles(mapped);
    }
  }, [EditValueMultiple, isMultiple]);

  // Initialize SINGLE edit
  useEffect(() => {
    if (!isMultiple && EditValue?.fileUrl) {
      setPreview(EditValue.fileUrl);
    }
  }, [isMultiple, EditValue?.fileUrl, setPreview]);

  // SELECT FILE → CROP
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    if (isMultiple) {
      const base64Images: string[] = [];

      for (const file of files) {
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        base64Images.push(base64);
      }

      setimageCropModal({
        open: true,
        image: '',
        images: base64Images,
        currentIndex: 0,
        aspect: imageCropModal.aspect,
        croppedImages: [],
      });

      return;
    }

    const file = files[0];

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
  };

  // UPLOAD CROPPED FILE
  const uploadCroppedImage = async (base64: string, index?: number) => {
    if (!base64) return;
    setUploading(true);
    setLoading(true);
    setImageUploadLoader?.(true);

    // Base64 → Blob → File
    const response = await fetch(base64);
    const blob = await response.blob();
    // const croppedFile = new File([blob], rawFile?.name || 'image.jpg', { type: 'image/jpeg' });
    const croppedFile = new File([blob], `image_${Date.now()}_${index}.jpg`, { type: 'image/jpeg' });

    const formData = new FormData();
    formData.append('file', croppedFile);

    try {
      const res = await CommonApiRequest<UploadResponse>('POST', ApiUrls.UPLOAD_IMAGE, formData, setLoading, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (res.status === 200) {
        const uploaded: UploadResponse = res.data || (res as unknown as UploadResponse);

        toast.success(res.message || 'Uploaded Successfully');

        // MULTIPLE MODE
        if (isMultiple) {
          setUploadedFiles((prev) => {
            const updated = [...prev, uploaded];
            onChange(updated);
            return updated;
          });
        }

        // SINGLE MODE
        else {
          setPreview(uploaded.fileUrl || '');
          onChange(uploaded);
        }
      } else {
        toast.error(res.message || 'Upload failed');
      }
    } catch {
      toast.error('Something went wrong while uploading');
    }

    setUploading(false);
    setLoading(false);
    setImageUploadLoader?.(false);
  };

  // Upload Box UI
  const UploadInputBox = () => (
    <label className="upload_image_wrappers cursor-pointer">
      {loading ? (
        <Loader className="size-5 animate-spin mb-2" />
      ) : (
        <img src={CommonImages.icons.upload} className="mb-2" alt="upload" />
      )}

      <h4 className="text-[14px] text-black">Upload Picture</h4>

      {isMultiple ? (
        <p className="text-[#6C7985] text-[13px]">
          {loading
            ? 'Uploading...'
            : uploadedFiles.length > 0
              ? `(${uploadedFiles.length}) Uploaded`
              : 'No file chosen'}
        </p>
      ) : (
        <p className="text-[#6C7985] text-[13px]">{loading ? 'Uploading...' : 'No file chosen'}</p>
      )}

      {rationType === 'landscape' ? (
        <p className="text-[#6C7985] text-[13px]">Choose image (684 × 266)</p>
      ) : (
        <p className="text-[#6C7985] text-[13px]">Choose image (500 × 500)</p>
      )}

      <input
        type="file"
        accept=".jpg,.jpeg,.png"
        multiple={isMultiple}
        disabled={loading}
        onChange={handleFileChange}
        onClick={(e) => e.stopPropagation()}
        className="hidden"
      />
    </label>
  );

  return (
    <div className="flex flex-col">
      {label && (
        <label className="mb-1 font-medium text-[13px]">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* MULTIPLE UPLOAD */}
      {isMultiple ? (
        <div>
          <UploadInputBox />

          <div className="flex flex-wrap gap-4 mt-3">
            {uploadedFiles.map((file, index) => (
              <div key={file._id || index} className="relative w-20">
                {/* DELETE BUTTON */}
                <span
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-[2px] h-4 w-4 flex items-center justify-center cursor-pointer z-[99]"
                  onClick={() => {
                    const updated = uploadedFiles.filter((_, i) => i !== index);
                    setUploadedFiles(updated);
                    onChange(updated);
                  }}
                >
                  <X className="w-3 h-3" />
                </span>

                <img
                  src={file.fileUrl}
                  alt="preview"
                  className="w-20 h-20 object-contain border border-gray-300 rounded"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        // SINGLE UPLOAD
        <>
          {preview ? (
            <div className="relative w-20">
              <span
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-[2px] h-4 w-4 flex items-center justify-center cursor-pointer z-[99]"
                onClick={() => {
                  setPreview(null);
                  onChange(null); // ❗ Fixed remove issue
                }}
              >
                <X className="w-4 h-4" />
              </span>

              <img src={preview} alt="preview" className="w-20 h-20 object-contain border border-gray-300 rounded" />
            </div>
          ) : (
            <UploadInputBox />
          )}
        </>
      )}

      {error && <p className="text-[13px] text-red-500 mt-1">{error}</p>}

      {/* SINGLE CROP MODAL */}
      {imageCropModal.open && !isMultiple && (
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

      {/* MULTIPLE CROP MODAL */}
      {imageCropModal.open && isMultiple && imageCropModal.images && (
        <MultiCropImageModal
          images={imageCropModal.images}
          aspect={imageCropModal.aspect}
          uploading={uploading}
          uploadedFiles={uploadedFiles}
          onClose={() => setimageCropModal({ ...imageCropModal, open: false })}
          onUploadAll={async (allCrops) => {
            setUploading(true);
            for (let i = 0; i < allCrops.length; i++) {
              const base64 = allCrops[i];

              // Send each upload, but ensure multiple state updates work correctly
              await uploadCroppedImage(base64 as string, i);
            }
            setUploading(false);
            setimageCropModal({
              ...imageCropModal,
              open: false,
              croppedImages: [],
              images: [],
            });
          }}
        />
      )}
    </div>
  );
};

export default ImageUpload;
