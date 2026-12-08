import { Link } from 'react-router-dom';
import { FiMail, FiMapPin, FiPhone, FiSmartphone } from 'react-icons/fi';
import { SHOP } from '../lib/shop.js';

export default function Footer() {
  const contacts = [[FiPhone, SHOP.phone], [FiMail, SHOP.email], [FiMapPin, SHOP.address]].filter(([, v]) => v);
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-bold"><FiSmartphone className="text-brand-600" /> {SHOP.name}</p>
          <p className="mt-2 max-w-xs text-sm text-zinc-500">{SHOP.tagline}</p>
        </div>
        <nav className="text-sm" aria-label="Footer">
          <p className="mb-3 font-semibold">Quick links</p>
          <ul className="space-y-2 text-zinc-500">
            <li><Link className="hover:text-zinc-900" to="/shop">Shop</Link></li>
            <li><Link className="hover:text-zinc-900" to="/cart">Cart</Link></li>
            <li><Link className="hover:text-zinc-900" to="/orders">My orders</Link></li>
          </ul>
        </nav>
        {contacts.length > 0 && (
          <div className="text-sm">
            <p className="mb-3 font-semibold">Contact</p>
            <ul className="space-y-2 text-zinc-500">
              {contacts.map(([Icon, v]) => <li key={v} className="flex items-start gap-2"><Icon className="mt-0.5 shrink-0" /> {v}</li>)}
            </ul>
          </div>
        )}
      </div>
      <p className="border-t border-zinc-100 py-4 text-center text-xs text-zinc-400">
        © {new Date().getFullYear()} {SHOP.name}. All rights reserved.
      </p>
    </footer>
  );
}
