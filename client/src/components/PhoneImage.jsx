import { useState } from 'react';
import { FiSmartphone } from 'react-icons/fi';

export default function PhoneImage({ src, alt, className = '', fit = 'contain' }) {
  const [broken, setBroken] = useState('');
  return (
    <div className={`flex items-center justify-center overflow-hidden bg-gradient-to-br from-zinc-100 to-zinc-50 ${className}`}>
      {src && broken !== src
        ? <img src={src} alt={alt} loading="lazy" onError={() => setBroken(src)}
            className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain p-4'}`} />
        : <FiSmartphone className="text-4xl text-zinc-300" aria-hidden="true" />}
    </div>
  );
}
