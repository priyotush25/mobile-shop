import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useFetch } from '../lib/useFetch.js';
import { SHOP } from '../lib/shop.js';
import { Skeleton } from './Skeleton.jsx';

const FALLBACK = [{ _id: 'fallback', title: 'Find your next phone', subtitle: SHOP.tagline }];

export default function HeroBanner() {
  const { data, loading } = useFetch('/banners');
  const banners = data?.length ? data : FALLBACK;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const timer = setInterval(() => setIndex((i) => i + 1), 5500);
    return () => clearInterval(timer);
  }, [count, paused, index]);

  if (loading && !data) return <Skeleton className="h-[340px] w-full !rounded-3xl" />;

  const active = ((index % count) + count) % count;
  const banner = banners[active];
  const step = (d) => setIndex(active + d);

  return (
    <section aria-roledescription="carousel" aria-label="Featured"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-zinc-900 text-white shadow-lift">
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl" />
      <AnimatePresence mode="wait">
        <motion.div key={banner._id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.4 }} className="relative grid min-h-[340px] items-center md:grid-cols-2">
          <div className="p-8 md:p-14">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{banner.title}</h1>
            {banner.subtitle && <p className="mt-4 max-w-md text-brand-100/90">{banner.subtitle}</p>}
            <Link to={banner.link || '/shop'} className="btn mt-8 !bg-white !text-brand-800 hover:!bg-brand-50">
              {banner.buttonText || 'Shop now'} <FiArrowRight />
            </Link>
          </div>
          {banner.image && (
            <img src={banner.image} alt="" className="h-full max-h-[340px] w-full object-cover md:[mask-image:linear-gradient(to_right,transparent,black_25%)]" />
          )}
        </motion.div>
      </AnimatePresence>

      {count > 1 && (
        <>
          <div className="absolute bottom-5 left-8 flex gap-2 md:left-14">
            {banners.map((b, i) => (
              <button key={b._id} aria-label={`Banner ${i + 1}`} aria-current={i === active} onClick={() => setIndex(i)}
                className="group py-2">
                <span className={`block h-1.5 rounded-full transition-all ${i === active ? 'w-8 bg-white' : 'w-3 bg-white/40 group-hover:bg-white/70'}`} />
              </button>
            ))}
          </div>
          <div className="absolute bottom-4 right-4 hidden gap-2 sm:flex">
            <button aria-label="Previous banner" onClick={() => step(-1)} className="grid h-9 w-9 place-items-center rounded-full bg-white/15 backdrop-blur transition hover:bg-white/30"><FiChevronLeft /></button>
            <button aria-label="Next banner" onClick={() => step(1)} className="grid h-9 w-9 place-items-center rounded-full bg-white/15 backdrop-blur transition hover:bg-white/30"><FiChevronRight /></button>
          </div>
        </>
      )}
    </section>
  );
}
