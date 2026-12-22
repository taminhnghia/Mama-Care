import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-[#F1E8DF] dark:bg-[#232D27] flex flex-col items-center justify-center p-4 text-center`}
      >
        <Leaf className="w-6 h-6 text-[#426D58] dark:text-[#8FB5A2] mb-2" />
        <span className="text-xs text-[#786F65] dark:text-[#B9B2A8] line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} relative w-full overflow-hidden bg-[#F1E8DF] dark:bg-[#232D27]`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#F1E8DF] dark:bg-[#232D27] mc-shimmer pointer-events-none"
        />
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03]'
        }`}
      />
    </div>
  );
};
