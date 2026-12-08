import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiLogOut, FiMenu, FiShoppingBag, FiSmartphone, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { SHOP } from '../lib/shop.js';

export default function Navbar() {
  const { user, logout, error } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  const links = [
    ['/', 'Home'],
    ['/shop', 'Shop'],
    user && ['/orders', 'My orders'],
    ['admin', 'moderator'].includes(user?.role) && ['/dashboard', 'Dashboard'],
  ].filter(Boolean);

  const navLinks = (mobile) =>
    links.map(([to, label]) => (
      <NavLink key={to} to={to} end={to === '/'}
        className={({ isActive }) =>
          `relative py-1 text-sm font-medium transition ${isActive ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'} ${mobile ? 'py-2 text-base' : ''}`}>
        {({ isActive }) => (
          <>
            {label}
            {isActive && !mobile && (
              <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-[18px] h-0.5 rounded-full bg-brand-600" />
            )}
          </>
        )}
      </NavLink>
    ));

  const doLogout = async () => { await logout(); navigate('/'); };

  const account = user ? (
    <div className="flex items-center gap-3">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700" title={user.email}>
        {(user.name || user.email || '?')[0].toUpperCase()}
      </span>
      <button className="flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-zinc-900" onClick={doLogout}>
        <FiLogOut /> Logout
      </button>
    </div>
  ) : (
    <Link to="/login" className="btn !py-2">Login</Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-lg">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4" aria-label="Main">
        <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white"><FiSmartphone size={18} /></span>
          {SHOP.name}
        </Link>
        <div className="hidden gap-8 md:flex">{navLinks(false)}</div>
        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative rounded-lg p-2 text-zinc-700 transition hover:bg-zinc-100" aria-label={`Cart, ${count} items`}>
            <FiShoppingBag size={20} />
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <div className="hidden md:block">{account}</div>
          <button className="btn-ghost md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-zinc-200 md:hidden">
            <div className="flex flex-col gap-1 px-4 py-4">{navLinks(true)}<div className="mt-3">{account}</div></div>
          </motion.div>
        )}
      </AnimatePresence>
      {error && <p className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">{error}</p>}
    </header>
  );
}
