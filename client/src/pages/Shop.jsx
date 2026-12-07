import { useSearchParams } from 'react-router-dom';
import Grid from '../components/Grid.jsx';
import Status from '../components/Status.jsx';
import { useFetch } from '../lib/useFetch.js';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const { data, loading, error } = useFetch(`/mobiles?${params.toString()}`);
  const brands = useFetch('/mobiles/brands');

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <div className="page">
      <h1 className="mb-6 text-2xl font-bold">Shop</h1>
      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_200px_200px]">
        <input className="input" placeholder="Search mobiles" value={params.get('search') || ''}
          onChange={(e) => update('search', e.target.value)} />
        <select className="input" aria-label="Brand" value={params.get('brand') || ''}
          onChange={(e) => update('brand', e.target.value)}>
          <option value="">All brands</option>
          {brands.data?.map((b) => <option key={b}>{b}</option>)}
        </select>
        <select className="input" aria-label="Sort" value={params.get('sort') || ''}
          onChange={(e) => update('sort', e.target.value)}>
          <option value="">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>
      <Status loading={loading && !data} error={error} empty={data?.length === 0 && 'No mobiles found'} />
      {data && <Grid mobiles={data} />}
    </div>
  );
}
