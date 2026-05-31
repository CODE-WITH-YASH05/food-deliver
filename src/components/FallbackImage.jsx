// components/FallbackImage.jsx
import React, { useState } from 'react';

const FALLBACK_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23374151'/%3E%3Ccircle cx='50' cy='40' r='15' fill='%23f97316'/%3E%3Cpath d='M30 70 L70 70 L60 55 L40 55 Z' fill='%23f97316'/%3E%3Ctext x='50' y='85' text-anchor='middle' fill='%239ca3af' font-size='10'%3EFood%3C/text%3E%3C/svg%3E";

const FallbackImage = ({ src, alt, className, ...props }) => {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  const handleError = () => {
    setImgSrc(FALLBACK_SVG);
  };

  return (
    <img 
      src={imgSrc} 
      alt={alt || 'Food'}
      className={className}
      onError={handleError}
      {...props}
    />
  );
};

export default FallbackImage;