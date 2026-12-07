import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../lib/format.js';
import PhoneImage from './PhoneImage.jsx';

export default function MobileCard({ mobile }) {
  const { add } = useCart();
  return (
    <article className="card flex flex-col overflow-hidden transition hover:shadow-md">
      <Link to={`/mobiles/${mobile._id}`} className="relative">
        <PhoneImage src={mobile.image} alt={mobile.name} className="aspect-square" />
        {mobile.discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-zinc-900 px-2 py-1 text-xs font-medium text-white">-{mobile.discount}%</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs uppercase tracking-wide text-zinc-400">{mobile.brand}</p>
        <Link to={`/mobiles/${mobile._id}`} className="font-medium">{mobile.name}</Link>
        <p className="text-xs text-zinc-500">{[mobile.ram, mobile.storage].filter(Boolean).join(' · ')}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div>
            <p className="font-semibold">{money(mobile.finalPrice)}</p>
            {mobile.discount > 0 && <p className="text-xs text-zinc-400 line-through">{money(mobile.price)}</p>}
          </div>
          {mobile.stock > 0 ? (
            <button className="btn !p-2.5" aria-label={`Add ${mobile.name} to cart`} onClick={() => add(mobile)}><FiPlus /></button>
          ) : (
            <span className="text-xs text-red-600">Sold out</span>
          )}
        </div>
      </div>
    </article>
  );
}
