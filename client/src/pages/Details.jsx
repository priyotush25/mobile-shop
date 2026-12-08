import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FiBatteryCharging, FiCamera, FiChevronRight, FiCpu, FiHardDrive, FiLayers, FiMonitor, FiShoppingBag, FiTruck, FiShield,
} from 'react-icons/fi';
import PhoneImage from '../components/PhoneImage.jsx';
import Status from '../components/Status.jsx';
import QtyStepper from '../components/QtyStepper.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { money } from '../lib/format.js';
import { usePageTitle } from '../lib/usePageTitle.js';

const SPECS = [
  ['display', 'Display', FiMonitor], ['processor', 'Processor', FiCpu], ['ram', 'RAM', FiLayers],
  ['storage', 'Storage', FiHardDrive], ['camera', 'Camera', FiCamera], ['battery', 'Battery', FiBatteryCharging],
];

export default function Details() {
  const { id } = useParams();
  const { data: m, loading, error, reload } = useFetch(`/mobiles/${id}`);
  const { add, setQty, items } = useCart();
  const [qty, setLocalQty] = useState(1);
  usePageTitle(m?.name);

  if (loading && !m) {
    return (
      <div className="page grid gap-10 md:grid-cols-2">
        <Skeleton className="aspect-square !rounded-3xl" />
        <div className="space-y-4"><Skeleton className="h-4 w-24" /><Skeleton className="h-9 w-3/4" /><Skeleton className="h-8 w-1/3" /><Skeleton className="h-40 w-full" /></div>
      </div>
    );
  }
  if (error || !m) return <Status error={error || 'Mobile not found'} onRetry={reload} />;

  const inCart = items.find((i) => i.id === m._id)?.qty || 0;
  const cap = Math.min(m.stock, 10);
  const room = Math.max(cap - inCart, 0); // how many more can be added
  const specs = SPECS.filter(([k]) => m[k]);

  const addToCart = () => {
    const n = Math.min(qty, room);
    add(m);
    if (n > 1) setQty(m._id, inCart + n); // add() puts one in; raise to the chosen amount
    toast.success(`${n} × ${m.name} added to cart`);
    setLocalQty(1);
  };

  return (
    <div className="page">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-sm text-zinc-500">
        <Link to="/shop" className="hover:text-zinc-900">Shop</Link><FiChevronRight />
        <Link to={`/shop?brand=${encodeURIComponent(m.brand)}`} className="hover:text-zinc-900">{m.brand}</Link><FiChevronRight />
        <span className="truncate text-zinc-900">{m.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="relative">
          <PhoneImage src={m.image} alt={m.name} className="card aspect-square !rounded-3xl" />
          {m.discount > 0 && <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">-{m.discount}%</span>}
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">{m.brand}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{m.name}</h1>
          <p className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{money(m.finalPrice)}</span>
            {m.discount > 0 && <span className="text-lg text-zinc-400 line-through">{money(m.price)}</span>}
          </p>
          <p className={`mt-2 text-sm font-medium ${m.stock > 5 ? 'text-emerald-600' : m.stock ? 'text-amber-600' : 'text-red-600'}`}>
            {m.stock > 5 ? 'In stock' : m.stock ? `Only ${m.stock} left` : 'Sold out'}
          </p>
          {m.description && <p className="mt-4 leading-relaxed text-zinc-600">{m.description}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {room > 0 && <QtyStepper value={Math.min(qty, room)} max={room} onChange={setLocalQty} />}
            <button className="btn flex-1 !py-3" disabled={room === 0} onClick={addToCart}>
              <FiShoppingBag />
              {!m.stock ? 'Sold out' : room === 0 ? 'Maximum in cart' : 'Add to cart'}
            </button>
          </div>
          {inCart > 0 && (
            <p className="mt-3 text-sm text-zinc-500">{inCart} in your cart · <Link to="/cart" className="font-semibold text-brand-700 hover:underline">View cart</Link></p>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-zinc-600">
            <p className="flex items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-zinc-200"><FiTruck className="text-brand-600" /> Cash on delivery</p>
            <p className="flex items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-zinc-200"><FiShield className="text-brand-600" /> Warranty support</p>
          </div>
        </motion.div>
      </div>

      {specs.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Specifications</h2>
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {specs.map(([k, label, Icon]) => (
              <div key={k} className="card flex items-start gap-3 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon /></span>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</dt><dd className="mt-0.5 text-sm font-medium">{m[k]}</dd></div>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
