import { ImagePlus, Loader, Trash, X } from 'lucide-react';
import React, { useState, useCallback, useRef } from 'react';
import Cropper from 'react-easy-crop';
import type { UploadResponse } from './ImageUpload';
import { CommonImages } from '../utils/static';

interface MultiCropImageModalProps {
  images: string[];
  aspect: number;
  onClose: () => void;
  uploading?: boolean;
  uploadedFiles?: UploadResponse[] | undefined;
  onUploadAll: (croppedImages: (string | undefined)[]) => void;
}

// e: React.ChangeEvent<HTMLInputElement

const MultiCropImageModal: React.FC<MultiCropImageModalProps> = ({
  images,
  aspect,
  onClose,
  uploading,
  uploadedFiles,
  onUploadAll,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [localImages, setLocalImages] = useState<string[]>(images);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{ width: number; height: number; x: number; y: number }>({
    width: 0,
    height: 0,
    x: 0,
    y: 0,
  });
  const [croppedOutputs, setCroppedOutputs] = useState<(string | undefined)[]>(
    new Array(localImages.length).fill(undefined)
  );
  const uploadingNumber = uploadedFiles?.length || 0;
  const thumbnailRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    thumbnailRef.current?.scrollBy({ left: -120, behavior: 'smooth' });
  };

  const scrollRight = () => {
    thumbnailRef.current?.scrollBy({ left: 120, behavior: 'smooth' });
  };

  const onCropComplete = useCallback(
    (_: unknown, croppedPixels: { width: number; height: number; x: number; y: number }) => {
      setCroppedAreaPixels(croppedPixels);
    },
    []
  );

  const cropCurrentImage = async (
    imageSrc: string,
    cropArea: { x: number; y: number; width: number; height: number }
  ): Promise<string> => {
    const img = document.createElement('img');
    img.src = imageSrc;
    await new Promise((res) => (img.onload = res));

    const canvas = document.createElement('canvas');
    canvas.width = cropArea.width;
    canvas.height = cropArea.height;

    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, cropArea.x, cropArea.y, cropArea.width, cropArea.height, 0, 0, cropArea.width, cropArea.height);

    return canvas.toDataURL('image/jpeg');
  };

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    if (croppedAreaPixels) {
      const base64 = await cropCurrentImage(localImages[currentIndex], croppedAreaPixels);

      // Update croppedOutputs array with the result for the current index
      setCroppedOutputs((prev) => {
        const updated = [...prev];
        updated[currentIndex] = base64;
        return updated;
      });
    }

    // 2. Move to the next image if possible
    if (currentIndex < localImages.length - 1) {
      setCurrentIndex(currentIndex + 1);
      // Reset crop/zoom for the new image (optional, but good practice)
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    }
  };

  const handlePrev = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    // 1. Crop the *current* image before moving.
    if (croppedAreaPixels) {
      const base64 = await cropCurrentImage(localImages[currentIndex], croppedAreaPixels);

      // Update croppedOutputs array with the result for the current index
      setCroppedOutputs((prev) => {
        const updated = [...prev];
        updated[currentIndex] = base64;
        return updated;
      });
    }

    // 2. Move to the previous image if possible
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      // Reset crop/zoom for the new image (optional, but good practice)
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    }
  };

  // Function to handle image click in the thumbnail bar
  const handleThumbnailClick = async (index: number) => {
    // Crop the *current* image before switching to a new index
    if (croppedAreaPixels) {
      const base64 = await cropCurrentImage(localImages[currentIndex], croppedAreaPixels);

      setCroppedOutputs((prev) => {
        const updated = [...prev];
        updated[currentIndex] = base64;
        return updated;
      });
    }

    // Switch to the clicked index
    setCurrentIndex(index);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  };

  const handleDeleteImage = (index: number) => {
    setLocalImages((prev) => prev.filter((_, i) => i !== index));
    setCroppedOutputs((prev) => prev.filter((_, i) => i !== index));

    setCurrentIndex((prev) => {
      if (prev > index) return prev - 1;
      if (prev === index) return Math.max(0, prev - 1);
      return prev;
    });
  };

  // import more images from crop modal
  const importOthersImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    const base64List: string[] = [];

    for (const file of Array.from(files)) {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      base64List.push(base64);
    }

    // ✅ Append new images
    setLocalImages((prev) => [...prev, ...base64List]);

    // ✅ Maintain croppedOutputs length
    setCroppedOutputs((prev) => [...prev, ...new Array(base64List.length).fill(undefined)]);

    // reset input so same file can be uploaded again
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 bg-black/70 !z-[999]">
      <div className="fixed left-1/2 top-1/2 w-[90%] max-w-3xl -translate-x-1/2 -translate-y-1/2 bg-white p-2 pb-4 rounded-xl shadow">
        {/* HEADER */}
        <div className="flex items-center mb-3">
          <h2 className="w-full text-[16px] text-[#000] rounded-[14px_14px_0_0] bg-[var(--loginHeader-color)] p-[12px_16px] flex items-center justify-between">
            Crop Images ({currentIndex + 1}/{localImages.length})
            <div
              className="cursor-pointer bg-[var(--mainBg-color)] p-[3px] rounded-full h-6 w-6 flex items-center justify-center"
              onClick={() => !uploading && onClose()}
            >
              <X color="white" />
            </div>
          </h2>
        </div>

        {/* TOP THUMBNAILS */}
        <div className="relative flex items-center">
          {/* ⬅ Left Arrow */}
          <button
            type="button"
            onClick={scrollLeft}
            className="absolute left-0 z-[99999] bg-black/60 hover:bg-black text-white w-7 h-16 flex items-center justify-center rounded-l"
          >
            ‹
          </button>
          <div ref={thumbnailRef} className="flex gap-2 overflow-x-auto scroll-smooth no-scrollbar px-8">
            {localImages.map((img, i) => (
              <div
                key={i}
                className={`group relative flex-shrink-0 ${uploadingNumber === i && uploading ? 'currently-uploading' : ''}`}
              >
                {uploadingNumber === i && uploading && (
                  <div className="w-16 h-16 flex items-center justify-center absolute top-0 left-0 bg-black/50 rounded !z-[9999]">
                    <Loader className="size-7 animate-spin mb-2 text-white" />
                  </div>
                )}
                {!uploading && (
                  <div className="delete-btn w-16 h-16 absolute top-0 left-0 hidden bg-black/50 group-hover:block cursor-pointer rounded !z-[9999]">
                    <div
                      className="bg-white mt-[15px] mx-auto mb-0 w-[35px] h-[35px] rounded-full flex justify-center items-center"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteImage(i);
                      }}
                    >
                      <Trash className="size-4 text-red-600" />
                    </div>
                  </div>
                )}
                <img
                  src={img}
                  className={`w-16 h-16 object-cover border rounded cursor-pointer border-2 ${
                    i === currentIndex ? 'border-[var(--mainBg-color)]' : 'border-gray-400'
                  }`}
                  onClick={() => handleThumbnailClick(i)} // Use new handler
                />
                {/* Visual indicator for cropped images */}
                {croppedOutputs[i] && (
                  <div className="absolute top-0 right-0 h-3 w-3 bg-green-500 rounded-full border border-white"></div>
                )}
              </div>
            ))}
            <label className="text-[12px] w-16 h-16 max-w-16 min-w-16 flex items-center justify-center rounded upload_image_wrappers cursor-pointer">
              <img src={CommonImages.icons.upload} className="mb-1" alt="upload" />
              <input
                type="file"
                accept=".jpg,.jpeg,.png"
                multiple
                onChange={importOthersImages}
                onClick={(e) => e.stopPropagation()}
                className="hidden"
              />
              Upload
            </label>
          </div>
          {/* ➡ Right Arrow */}
          <button
            type="button"
            onClick={scrollRight}
            className="absolute right-0 z-[99999] bg-black/60 hover:bg-black text-white w-7 h-16 flex items-center justify-center rounded-r"
          >
            ›
          </button>
        </div>

        {/* MAIN CROPPER */}
        <div className="relative w-full h-64 bg-gray-200 rounded-lg overflow-hidden mt-3">
          <Cropper
            image={localImages[currentIndex]}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        {/* Zoom Slider */}
        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          className="w-full mt-4"
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
        />

        {/* BUTTONS */}
        <div className="flex justify-between mt-4">
          <div className="flex gap-2">
            <button
              className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#2E3440] to-[#1C2028] hover:opacity-90 transition-all duration-200"
              disabled={currentIndex === 0}
              onClick={handlePrev}
            >
              Previous
            </button>

            <button
              className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#2E3440] to-[#1C2028] hover:opacity-90 transition-all duration-200"
              disabled={currentIndex === localImages.length - 1}
              onClick={handleNext}
            >
              Crop & Next
            </button>
          </div>

          <div className="flex gap-3 items-center">
            <p className="text-[#6C7985] text-[14px] mb-0">
              {uploading
                ? `${(uploadedFiles?.length || 0) + 1} file${
                    (uploadedFiles?.length || 0) + 1 > 1 ? 's' : ''
                  } is uploading...`
                : uploadedFiles && uploadedFiles.length > 0
                  ? `(${uploadedFiles.length}) Uploaded`
                  : 'No file uploaded'}
            </p>

            <div className="relative group inline-block">
              <button
                className={`px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#FF5F56] to-[#D63333] hover:opacity-90 transition-all duration-200 capitalize whitespace-nowrap ${
                  currentIndex !== localImages.length - 1 || uploading ? '!opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={currentIndex !== localImages.length - 1 || uploading}
                // Ensure the current image is also cropped before uploading
                onClick={async (e) => {
                  e.preventDefault();
                  const finalCroppedOutputs = [...croppedOutputs];

                  // Crop the currently viewed image (the last one interacted with)
                  if (croppedAreaPixels) {
                    const lastCropBase64 = await cropCurrentImage(localImages[currentIndex], croppedAreaPixels);
                    finalCroppedOutputs[currentIndex] = lastCropBase64;
                  }

                  // Send all outputs (including undefined/null for uncropped ones,
                  // which ImageUpload will filter, though this mechanism should now ensure all are cropped)
                  onUploadAll(finalCroppedOutputs);
                }}
              >
                Upload All
              </button>

              {/* Tooltip */}
              <div
                className="
                        absolute left-[-72px] top-[-45px] mt-2
                        -translate-x-1/2
                        hidden group-hover:block
                        bg-black text-white text-[12px]
                        px-3 py-1 rounded
                        whitespace-nowrap
                        z-50
                      "
              >
                <ImagePlus className="inline-block w-4 mr-1" /> Make sure all images are cropped before uploading them.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiCropImageModal;
