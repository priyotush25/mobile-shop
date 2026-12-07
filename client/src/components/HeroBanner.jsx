import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../lib/useFetch.js';

export default function HeroBanner() {
  const { data } = useFetch('/banners');
  const banners = data?.length ? data : [{ title: 'Find your next phone', subtitle: 'Quality mobiles at fair prices.' }];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length < 2) return;
    const timer = setInterval(() => setIndex((i) => i + 1), 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const active = index % banners.length;
  const banner = banners[active];

  return (
    <section className="overflow-hidden rounded-2xl bg-zinc-900 text-white">
      <div className="grid min-h-[320px] items-center md:grid-cols-2">
        <div className="p-8 md:p-12">
          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">{banner.title}</h1>
          {banner.subtitle && <p className="mt-4 text-zinc-300">{banner.subtitle}</p>}
          <Link to={banner.link || '/shop'} className="btn mt-8 !bg-white !text-zinc-900">{banner.buttonText || 'Shop now'}</Link>
          {banners.length > 1 && (
            <div className="mt-8 flex gap-2">
              {banners.map((b, i) => (
                <button key={b._id} aria-label={`Banner ${i + 1}`} onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full ${i === active ? 'w-8 bg-white' : 'w-3 bg-zinc-600'}`} />
              ))}
            </div>
          )}
        </div>
        {banner.image && <img src={banner.image} alt="" className="h-full max-h-96 w-full object-cover" />}
      </div>
    </section>
  );
}
