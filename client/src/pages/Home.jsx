import { Link } from 'react-router-dom';
import { FiRefreshCw, FiShield, FiTruck } from 'react-icons/fi';
import HeroBanner from '../components/HeroBanner.jsx';
import Grid from '../components/Grid.jsx';
import Status from '../components/Status.jsx';
import { useFetch } from '../lib/useFetch.js';

// Edit these to match your shop's real policies
const perks = [[FiTruck, 'Home delivery'], [FiShield, 'Warranty support'], [FiRefreshCw, 'Easy exchange']];

export default function Home() {
  const offers = useFetch('/offers');
  const featured = useFetch('/mobiles?featured=true');

  return (
    <div className="page space-y-12">
      <HeroBanner />

      <div className="grid gap-4 sm:grid-cols-3">
        {perks.map(([Icon, label]) => (
          <div key={label} className="card flex items-center gap-3 p-4 text-sm font-medium"><Icon size={20} /> {label}</div>
        ))}
      </div>

      {offers.data?.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Offers</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {offers.data.map((o) => (
              <Link key={o._id} to={o.brand ? `/shop?brand=${encodeURIComponent(o.brand)}` : '/shop'}
                className="card p-5 hover:border-zinc-900">
                <p className="text-2xl font-bold">{o.discountPercent}% off</p>
                <p className="mt-1 font-medium">{o.title}</p>
                <p className="text-sm text-zinc-500">{o.description}</p>
                <p className="mt-3 text-xs text-zinc-400">Ends {new Date(o.endsAt).toLocaleDateString()}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Featured mobiles</h2>
          <Link to="/shop" className="text-sm text-zinc-500 hover:text-zinc-900">View all</Link>
        </div>
        <Status loading={featured.loading} error={featured.error}
          empty={featured.data?.length === 0 && 'No featured mobiles yet'} />
        {featured.data && <Grid mobiles={featured.data} />}
      </section>
    </div>
  );
}
