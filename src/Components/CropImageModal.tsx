import { X } from 'lucide-react';
import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';

interface CropImageModalProps {
  image: string;
  aspect: number;
  onClose: () => void;
  onCropDone: (croppedImage: string) => void;
}

const CropImageModal: React.FC<CropImageModalProps> = ({ image, aspect, onClose, onCropDone }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{ width: number; height: number; x: number; y: number }>({
    width: 0,
    height: 0,
    x: 0,
    y: 0,
  });

  const onCropComplete = useCallback(
    (_: unknown, croppedPixels: { width: number; height: number; x: number; y: number }) => {
      setCroppedAreaPixels(croppedPixels);
    },
    []
  );

  const getCroppedImg = async (e: React.FormEvent) => {
    e.preventDefault();
    const img = document.createElement('img');
    img.src = image;

    await new Promise((resolve) => (img.onload = resolve));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;

    ctx.drawImage(
      img,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height
    );

    const base64 = canvas.toDataURL('image/jpeg');
    onCropDone(base64);
  };

  return (
    <div className="fixed inset-0 bg-black/70 !z-[999]">
      <div className="fixed left-1/2 top-1/2 w-[90%] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[14px] bg-white p-2 pb-4 shadow-lg z-50 form_modal_content">
        <h3 className="mb-3 text-[16px] text-[#000] rounded-[14px_14px_0_0] bg-[var(--loginHeader-color)] p-[12px_16px] flex items-center justify-between">
          Crop Image
          <div
            className="cursor-pointer bg-[var(--mainBg-color)] p-[3px] rounded-full h-6 w-6 flex items-center justify-center"
            onClick={() => onClose()}
          >
            <X color="white" />
          </div>
        </h3>

        <div className="relative w-full h-64 bg-gray-200 rounded-lg overflow-hidden">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            aspect={aspect} // Landscape or Portrait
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
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full mt-4"
        />

        {/* Buttons */}
        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#2E3440] to-[#1C2028] hover:opacity-90 transition-all duration-200"
          >
            Cancel
          </button>

          <button
            onClick={getCroppedImg}
            className="px-6 py-2 rounded-[6px] text-white text-[14px] bg-gradient-to-b from-[#FF5F56] to-[#D63333] hover:opacity-90 transition-all duration-200 capitalize whitespace-nowrap "
          >
            Crop
          </button>
        </div>
      </div>
    </div>
  );
};

export default CropImageModal;
