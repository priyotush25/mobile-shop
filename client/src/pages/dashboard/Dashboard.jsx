import { NavLink, Outlet } from 'react-router-dom';
import { FiGift, FiImage, FiPackage, FiSmartphone, FiUsers } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const links = [
    ['/dashboard', 'Mobiles', FiSmartphone],
    ['/dashboard/banners', 'Hero banners', FiImage],
    ['/dashboard/offers', 'Offers', FiGift],
    ['/dashboard/orders', 'Orders', FiPackage],
    user.role === 'admin' && ['/dashboard/users', 'Users', FiUsers],
  ].filter(Boolean);

  return (
    <div className="page grid gap-8 md:grid-cols-[200px_1fr]">
      <aside>
        <p className="mb-3 text-xs uppercase tracking-wide text-zinc-400">{user.role} panel</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end
              className={({ isActive }) =>
                `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100'}`}>
              <Icon /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0"><Outlet /></div>
    </div>
  );
}
