import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2 } from 'react-icons/fi';
import PhoneImage from '../components/PhoneImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../lib/api.js';
import { money } from '../lib/format.js';

export default function Cart() {
  const { items, setQty, remove, clear, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const checkout = async (e) => {
    e.preventDefault();
    const shipping = Object.fromEntries(new FormData(e.target));
    setBusy(true);
    setError('');
    try {
      await api('/orders', { method: 'POST', body: { shipping, items: items.map(({ id, qty }) => ({ id, qty })) } });
      clear();
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!items.length) {
    return (
      <div className="page text-center">
        <p className="py-12 text-zinc-500">Your cart is empty.</p>
        <Link to="/shop" className="btn">Browse mobiles</Link>
      </div>
    );
  }

  return (
    <div className="page grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">Cart</h1>
        {items.map((i) => (
          <div key={i.id} className="card flex items-center gap-4 p-3">
            <PhoneImage src={i.image} alt={i.name} className="h-20 w-20 shrink-0 rounded-lg" />
            <div className="flex-1">
              <p className="font-medium">{i.name}</p>
              <p className="text-sm text-zinc-500">{money(i.price)}</p>
            </div>
            <input type="number" min="1" max={Math.min(i.stock, 10)} value={i.qty} aria-label="Quantity"
              className="input !w-16" onChange={(e) => setQty(i.id, Number(e.target.value))} />
            <button aria-label="Remove" onClick={() => remove(i.id)} className="text-zinc-400 hover:text-red-600"><FiTrash2 /></button>
          </div>
        ))}
      </div>

      <div className="card h-fit space-y-4 p-5">
        <div className="flex justify-between font-semibold"><span>Total</span><span>{money(total)}</span></div>
        <p className="text-xs text-zinc-500">Cash on delivery. The final price is confirmed when you order.</p>
        {user ? (
          <form onSubmit={checkout} className="space-y-3">
            <input name="name" required className="input" placeholder="Full name" defaultValue={user.name} />
            <input name="phone" required type="tel" className="input" placeholder="Phone number" />
            <textarea name="address" required rows="3" className="input" placeholder="Delivery address" />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="btn w-full" disabled={busy}>{busy ? 'Placing order...' : 'Place order'}</button>
          </form>
        ) : (
          <Link to="/login" state={{ from: '/cart' }} className="btn w-full">Login to checkout</Link>
        )}
      </div>
    </div>
  );
}
