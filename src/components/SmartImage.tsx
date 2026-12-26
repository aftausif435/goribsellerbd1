import { Package } from 'lucide-react';
import { useState } from 'react';
import { BUNDLED_IMAGE_MAP } from '../data/seed';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = BUNDLED_IMAGE_MAP[src] || src;

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#141E33] text-[#94A3B8] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="h-7 w-7 stroke-[1.5]" aria-hidden="true" />
        {fallbackTitle && (
          <span className="max-w-[80%] truncate px-3 text-center text-xs font-medium text-[#94A3B8]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
