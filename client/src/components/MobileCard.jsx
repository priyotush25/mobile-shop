import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiPlus } from 'react-icons/fi';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../lib/format.js';
import PhoneImage from './PhoneImage.jsx';

export const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

export default function MobileCard({ mobile }) {
  const { add, items } = useCart();
  const inCart = items.find((i) => i.id === mobile._id)?.qty || 0;
  const maxed = inCart >= Math.min(mobile.stock, 10);
  const soldOut = mobile.stock <= 0;

  const onAdd = () => {
    add(mobile);
    toast.success(`${mobile.name} added to cart`);
  };

  return (
    <motion.article variants={cardVariants} whileHover={{ y: -4 }} className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
      <Link to={`/mobiles/${mobile._id}`} className="relative block overflow-hidden" aria-label={mobile.name}>
        <PhoneImage src={mobile.image} alt={mobile.name} className="aspect-square transition duration-500 group-hover:scale-105" />
        {mobile.discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow">-{mobile.discount}%</span>
        )}
        {soldOut && <span className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-semibold text-zinc-700">Sold out</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{mobile.brand}</p>
        <Link to={`/mobiles/${mobile._id}`} className="line-clamp-2 font-semibold leading-snug hover:text-brand-700">{mobile.name}</Link>
        <p className="text-xs text-zinc-500">{[mobile.ram, mobile.storage].filter(Boolean).join(' · ')}</p>
        {!soldOut && mobile.stock <= 5 && <p className="text-xs font-medium text-amber-600">Only {mobile.stock} left</p>}
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <p className="text-lg font-bold">{money(mobile.finalPrice)}</p>
            {mobile.discount > 0 && <p className="text-xs text-zinc-400 line-through">{money(mobile.price)}</p>}
          </div>
          <button className="btn !p-2.5" disabled={soldOut || maxed} onClick={onAdd}
            aria-label={maxed && !soldOut ? 'Maximum quantity in cart' : `Add ${mobile.name} to cart`}
            title={maxed && !soldOut ? 'Maximum quantity in cart' : 'Add to cart'}>
            <FiPlus size={18} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
