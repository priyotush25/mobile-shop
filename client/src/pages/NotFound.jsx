import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle.js';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="page py-24 text-center">
      <p className="bg-gradient-to-br from-brand-500 to-brand-800 bg-clip-text text-7xl font-extrabold text-transparent">404</p>
      <p className="my-4 text-zinc-500">We could not find that page.</p>
      <Link to="/" className="btn">Go home</Link>
    </div>
  );
}
