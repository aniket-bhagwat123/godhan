import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

type MediaItem = {
  url: string;
  thumbnail?: string;
};

type Props = {
  isOpen: boolean;
  media: MediaItem[];
  startIndex: number;
  onClose: () => void;
};

const isVideoFile = (url?: string) => {
  if (!url) return false;
  const extension = url.split('.').pop()?.toLowerCase();
  return ['mp4', 'mov', 'webm', 'ogg'].includes(extension || '');
};

export default function MediaPreviewModal({ isOpen, media, startIndex, onClose }: Props) {
  const [current, setCurrent] = useState(startIndex);

  useEffect(() => {
    setCurrent(startIndex);
  }, [startIndex]);

  if (!isOpen) return null;

  const next = () => setCurrent((prev) => (prev + 1) % media.length);
  const prev = () => setCurrent((prev) => (prev - 1 + media.length) % media.length);

  const active = media[current];

  return (
    <div className="fixed inset-0 z-[999] bg-black/80 flex items-center justify-center">
      {/* Close */}
      <button onClick={onClose} className="absolute top-4 right-4 text-white">
        <X size={28} />
      </button>

      {/* Prev */}
      {media.length > 1 && (
        <button onClick={prev} className="absolute left-4 text-white">
          <ChevronLeft size={40} />
        </button>
      )}

      {/* Media */}
      <div className="max-w-[90vw] max-h-[90vh] flex items-center justify-center">
        {isVideoFile(active.url) ? (
          <video src={active.url} controls autoPlay className="max-h-[90vh] max-w-full rounded-lg" />
        ) : (
          <img src={active.url} className="max-h-[90vh] max-w-full object-contain rounded-lg" />
        )}
      </div>

      {/* Next */}
      {media.length > 1 && (
        <button onClick={next} className="absolute right-4 text-white">
          <ChevronRight size={40} />
        </button>
      )}
    </div>
  );
}
