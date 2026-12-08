import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import PhoneImage from '../components/PhoneImage.jsx';
import QtyStepper from '../components/QtyStepper.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useConfirm } from '../components/ConfirmProvider.jsx';
import { api } from '../lib/api.js';
import { money } from '../lib/format.js';
import { usePageTitle } from '../lib/usePageTitle.js';

export default function Cart() {
  usePageTitle('Cart');
  const { items, setQty, remove, clear, total, count } = useCart();
  const { user } = useAuth();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const removeItem = async (item) => {
    const ok = await confirm({
      title: 'Remove from cart?', message: `"${item.name}" will be removed from your cart.`, confirmText: 'Remove',
    });
    if (ok) { remove(item.id); toast('Removed from cart'); }
  };

  const clearCart = async () => {
    const ok = await confirm({
      title: 'Empty your cart?', message: `All ${count} items will be removed.`, confirmText: 'Empty cart',
    });
    if (ok) clear();
  };

  const checkout = async (e) => {
    e.preventDefault();
    const shipping = Object.fromEntries(new FormData(e.target));
    setBusy(true);
    setError('');
    try {
      await api('/orders', { method: 'POST', body: { shipping, items: items.map(({ id, qty }) => ({ id, qty })) } });
      clear();
      toast.success('Order placed! We will contact you soon.');
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!items.length) {
    return (
      <div className="page flex flex-col items-center py-20 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-brand-50 text-brand-500"><FiShoppingBag size={34} /></span>
        <h1 className="mt-5 text-2xl font-bold">Your cart is empty</h1>
        <p className="mb-6 mt-1 text-zinc-500">Find a phone you like and it will show up here.</p>
        <Link to="/shop" className="btn">Browse mobiles</Link>
      </div>
    );
  }

  return (
    <div className="page grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight">Cart <span className="text-lg font-medium text-zinc-400">({count})</span></h1>
          <button className="flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-red-600" onClick={clearCart}><FiTrash2 /> Empty cart</button>
        </div>
        <AnimatePresence initial={false}>
          {items.map((i) => (
            <motion.div key={i.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }} className="card flex items-center gap-4 p-3 sm:p-4">
              <Link to={`/mobiles/${i.id}`}><PhoneImage src={i.image} alt={i.name} className="h-20 w-20 shrink-0 rounded-xl" /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`/mobiles/${i.id}`} className="line-clamp-2 font-semibold hover:text-brand-700">{i.name}</Link>
                <p className="text-sm text-zinc-500">{money(i.price)} each</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <QtyStepper value={i.qty} max={Math.min(i.stock, 10)} onChange={(q) => setQty(i.id, q)} />
                  {i.qty >= Math.min(i.stock, 10) && <span className="text-xs text-amber-600">Max available</span>}
                </div>
              </div>
              <div className="flex flex-col items-end justify-between gap-3 self-stretch">
                <p className="font-bold">{money(i.price * i.qty)}</p>
                <button aria-label={`Remove ${i.name}`} onClick={() => removeItem(i)} className="btn-ghost hover:!bg-red-50 hover:!text-red-600"><FiTrash2 /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="card space-y-4 p-5 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold">Order summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between text-zinc-500"><dt>Items ({count})</dt><dd>{money(total)}</dd></div>
          <div className="flex justify-between text-zinc-500"><dt>Payment</dt><dd>Cash on delivery</dd></div>
          <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold"><dt>Total</dt><dd>{money(total)}</dd></div>
        </dl>
        <p className="text-xs text-zinc-500">The final price is confirmed when you place the order.</p>
        {user ? (
          <form onSubmit={checkout} className="space-y-3">
            <label className="block"><span className="label">Full name</span>
              <input name="name" required className="input" placeholder="Your name" defaultValue={user.name} autoComplete="name" /></label>
            <label className="block"><span className="label">Phone</span>
              <input name="phone" required type="tel" className="input" placeholder="01XXXXXXXXX" autoComplete="tel"
                pattern="[0-9+\-\s]{7,15}" title="Enter a valid phone number" /></label>
            <label className="block"><span className="label">Delivery address</span>
              <textarea name="address" required rows="3" minLength="10" className="input" placeholder="House, road, area, city" autoComplete="street-address" /></label>
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <button className="btn w-full !py-3" disabled={busy}>{busy ? 'Placing order...' : `Place order · ${money(total)}`}</button>
          </form>
        ) : (
          <Link to="/login" state={{ from: '/cart' }} className="btn w-full !py-3">Login to checkout</Link>
        )}
      </div>
    </div>
  );
}
