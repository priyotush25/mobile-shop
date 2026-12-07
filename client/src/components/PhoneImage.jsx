import { useState } from 'react';
import { FiSmartphone } from 'react-icons/fi';

export default function PhoneImage({ src, alt, className = '' }) {
  const [broken, setBroken] = useState('');
  return (
    <div className={`flex items-center justify-center overflow-hidden bg-zinc-100 ${className}`}>
      {src && broken !== src
        ? <img src={src} alt={alt} onError={() => setBroken(src)} className="h-full w-full object-contain p-4" />
        : <FiSmartphone className="text-5xl text-zinc-300" />}
    </div>
  );
}
