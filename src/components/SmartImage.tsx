import { Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUNDLED_IMAGE_MAP } from '../data/seed';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

const LEGACY_HOME_IMAGE_KEYS = [
  'preset:desk-lamp',
  'preset:mug-set',
  'preset:canvas-tote',
  'preset:pourover',
  'preset:merino-throw',
  'preset:desk-clock',
];

const SAFE_DATA_IMAGE_PREFIX = /^data:image\/(jpeg|jpg|png|webp);base64,/i;

export function isSafeImageUrl(src: string): boolean {
  const trimmed = (src || '').trim();
  if (!trimmed) return false;
  if (
    LEGACY_HOME_IMAGE_KEYS.includes(trimmed) ||
    trimmed.includes('/src/assets/images/product_')
  ) {
    return false;
  }
  if (trimmed in BUNDLED_IMAGE_MAP) return true;
  if (SAFE_DATA_IMAGE_PREFIX.test(trimmed)) return true;
  if (trimmed.startsWith('./') || trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function resolveSafeSrc(src: string): string {
  const trimmed = (src || '').trim();
  if (!isSafeImageUrl(trimmed)) return '';
  return BUNDLED_IMAGE_MAP[trimmed] || trimmed;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveSafeSrc(src);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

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
