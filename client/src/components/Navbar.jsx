import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiLogOut, FiMenu, FiShoppingBag, FiSmartphone, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout, error } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const links = [
    ['/', 'Home'],
    ['/shop', 'Shop'],
    user && ['/orders', 'My orders'],
    ['admin', 'moderator'].includes(user?.role) && ['/dashboard', 'Dashboard'],
  ].filter(Boolean);

  const linkClass = ({ isActive }) =>
    `text-sm ${isActive ? 'font-semibold text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`;

  const navLinks = links.map(([to, label]) => (
    <NavLink key={to} to={to} end={to === '/'} className={linkClass} onClick={close}>{label}</NavLink>
  ));

  const account = user ? (
    <button className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900"
      onClick={async () => { close(); await logout(); navigate('/'); }}>
      <FiLogOut /> Logout
    </button>
  ) : (
    <Link to="/login" className="text-sm font-medium" onClick={close}>Login</Link>
  );

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-bold" onClick={close}>
          <FiSmartphone size={20} /> Mobile Shop
        </Link>
        <div className="hidden gap-8 md:flex">{navLinks}</div>
        <div className="flex items-center gap-5">
          <Link to="/cart" className="relative" aria-label={`Cart, ${count} items`} onClick={close}>
            <FiShoppingBag size={20} />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 rounded-full bg-zinc-900 px-1.5 text-[10px] font-semibold text-white">{count}</span>
            )}
          </Link>
          <div className="hidden md:block">{account}</div>
          <button className="md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>
            {open ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </nav>
      {open && <div className="flex flex-col gap-4 border-t border-zinc-200 px-4 py-4 md:hidden">{navLinks}{account}</div>}
      {error && <p className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">{error}</p>}
    </header>
  );
}
