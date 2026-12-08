import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiRefreshCw, FiShield, FiTruck } from 'react-icons/fi';
import HeroBanner from '../components/HeroBanner.jsx';
import Grid from '../components/Grid.jsx';
import Status from '../components/Status.jsx';
import { GridSkeleton } from '../components/Skeleton.jsx';
import { useFetch } from '../lib/useFetch.js';
import { formatDate } from '../lib/format.js';
import { usePageTitle } from '../lib/usePageTitle.js';
import { SHOP } from '../lib/shop.js';

const ICONS = { truck: FiTruck, shield: FiShield, refresh: FiRefreshCw };

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };
const Reveal = ({ children, ...p }) => (
  <motion.section variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.45 }} {...p}>{children}</motion.section>
);

export default function Home() {
  usePageTitle();
  const offers = useFetch('/offers');
  const featured = useFetch('/mobiles?featured=true');
  const brands = useFetch('/mobiles/brands');

  return (
    <div className="page space-y-14">
      <HeroBanner />

      <div className="grid gap-4 sm:grid-cols-3">
        {SHOP.perks.map(([icon, title, text]) => {
          const Icon = ICONS[icon] || FiTruck;
          return (
            <div key={title} className="card flex items-center gap-4 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={20} /></span>
              <div><p className="text-sm font-semibold">{title}</p><p className="text-xs text-zinc-500">{text}</p></div>
            </div>
          );
        })}
      </div>

      {brands.data?.length > 0 && (
        <Reveal>
          <h2 className="mb-4 text-xl font-bold">Shop by brand</h2>
          <div className="flex flex-wrap gap-2">
            {brands.data.map((b) => (
              <Link key={b} to={`/shop?brand=${encodeURIComponent(b)}`}
                className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium shadow-sm transition hover:border-brand-500 hover:text-brand-700">{b}</Link>
            ))}
          </div>
        </Reveal>
      )}

      {offers.data?.length > 0 && (
        <Reveal>
          <h2 className="mb-4 text-xl font-bold">Offers</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {offers.data.map((o) => (
              <Link key={o._id} to={o.brand ? `/shop?brand=${encodeURIComponent(o.brand)}` : '/shop'}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white shadow-soft transition hover:shadow-lift">
                <p className="text-3xl font-extrabold">{o.discountPercent}% off</p>
                <p className="mt-1 font-semibold">{o.title}</p>
                {o.description && <p className="text-sm text-brand-100">{o.description}</p>}
                <p className="mt-4 flex items-center justify-between text-xs text-brand-200">
                  <span>Ends {formatDate(o.endsAt)}</span>
                  <FiArrowRight className="transition group-hover:translate-x-1" />
                </p>
              </Link>
            ))}
          </div>
        </Reveal>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Featured mobiles</h2>
          <Link to="/shop" className="flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">View all <FiArrowRight /></Link>
        </div>
        {featured.loading && !featured.data && <GridSkeleton count={4} />}
        <Status error={featured.error} onRetry={featured.reload}
          empty={featured.data?.length === 0 && 'No featured mobiles yet'} />
        {featured.data?.length > 0 && <Grid mobiles={featured.data} />}
      </section>
    </div>
  );
}
