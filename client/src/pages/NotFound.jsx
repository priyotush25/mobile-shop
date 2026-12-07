import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page py-24 text-center">
      <p className="text-5xl font-bold">404</p>
      <p className="my-4 text-zinc-500">Page not found</p>
      <Link to="/" className="btn">Go home</Link>
    </div>
  );
}
