import { NavLink, Outlet } from 'react-router-dom';
import { FiGift, FiGrid, FiImage, FiPackage, FiSmartphone, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext.jsx';
import { usePageTitle } from '../../lib/usePageTitle.js';

export default function Dashboard() {
  const { user } = useAuth();
  usePageTitle('Dashboard');
  const links = [
    ['/dashboard', 'Overview', FiGrid, true],
    ['/dashboard/orders', 'Orders', FiPackage],
    ['/dashboard/mobiles', 'Mobiles', FiSmartphone],
    ['/dashboard/banners', 'Hero banners', FiImage],
    ['/dashboard/offers', 'Offers', FiGift],
    user.role === 'admin' && ['/dashboard/users', 'Users', FiUsers],
  ].filter(Boolean);

  return (
    <div className="page grid gap-6 md:grid-cols-[210px_1fr] md:gap-8">
      <aside className="md:sticky md:top-24 md:self-start">
        <p className="mb-3 hidden text-xs font-semibold uppercase tracking-wide text-zinc-400 md:block">{user.role} panel</p>
        <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-col md:px-0" aria-label="Dashboard">
          {links.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-brand-600 text-white shadow-sm' : 'text-zinc-600 hover:bg-white hover:text-zinc-900'}`}>
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0"><Outlet /></div>
    </div>
  );
}
