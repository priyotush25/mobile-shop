import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiX } from 'react-icons/fi';
import Grid from '../components/Grid.jsx';
import Status from '../components/Status.jsx';
import { GridSkeleton } from '../components/Skeleton.jsx';
import { useFetch } from '../lib/useFetch.js';
import { useDebounced } from '../lib/useDebounced.js';
import { usePageTitle } from '../lib/usePageTitle.js';

export default function Shop() {
  usePageTitle('Shop');
  const [params, setParams] = useSearchParams();
  const brand = params.get('brand') || '';
  const sort = params.get('sort') || '';
  const inStock = params.get('stock') === '1';

  const [text, setText] = useState(params.get('search') || '');
  const search = useDebounced(text.trim());

  const update = (key, value) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      value ? next.set(key, value) : next.delete(key);
      return next;
    }, { replace: true });

  useEffect(() => {
    if ((params.get('search') || '') !== search) update('search', search);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  // Only server-side filters go to the API; stock filter is applied locally
  const query = new URLSearchParams({ ...(search && { search }), ...(brand && { brand }), ...(sort && { sort }) });
  const { data, loading, error, reload } = useFetch(`/mobiles?${query}`);
  const brands = useFetch('/mobiles/brands');
  const list = useMemo(() => (inStock ? data?.filter((m) => m.stock > 0) : data), [data, inStock]);
  const filtered = Boolean(search || brand || sort || inStock);

  const clear = () => { setText(''); setParams({}, { replace: true }); };

  return (
    <div className="page">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Shop</h1>
        {list && <p className="text-sm text-zinc-500" aria-live="polite">{list.length} {list.length === 1 ? 'phone' : 'phones'}</p>}
      </div>

      <div className="card mb-4 grid gap-3 p-3 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input className="input !pl-10 !pr-10" placeholder="Search by name or brand" aria-label="Search" value={text}
            onChange={(e) => setText(e.target.value)} />
          {text && (
            <button aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 hover:text-zinc-700"
              onClick={() => setText('')}><FiX /></button>
          )}
        </div>
        <select className="input" aria-label="Sort" value={sort} onChange={(e) => update('sort', e.target.value)}>
          <option value="">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {['', ...(brands.data || [])].map((b) => (
          <button key={b || 'all'} onClick={() => update('brand', b)} aria-pressed={brand === b}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              brand === b ? 'border-brand-600 bg-brand-600 text-white' : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'}`}>
            {b || 'All brands'}
          </button>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={inStock} onChange={(e) => update('stock', e.target.checked ? '1' : '')} />
          In stock only
        </label>
        {filtered && <button className="text-sm font-medium text-brand-700 hover:underline" onClick={clear}>Clear filters</button>}
      </div>

      {loading && !data && <GridSkeleton />}
      <Status error={error} onRetry={reload}
        empty={list?.length === 0 && (filtered ? 'No mobiles match your filters' : 'No mobiles yet')}
        action={filtered && <button className="btn-outline" onClick={clear}>Clear filters</button>} />
      {list?.length > 0 && (
        <div className={`transition-opacity ${loading ? 'opacity-50' : ''}`}><Grid mobiles={list} /></div>
      )}
    </div>
  );
}
