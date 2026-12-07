import Status from '../components/Status.jsx';
import { useFetch } from '../lib/useFetch.js';
import { money } from '../lib/format.js';

export default function Orders() {
  const { data, loading, error } = useFetch('/orders/mine');
  return (
    <div className="page space-y-4">
      <h1 className="text-2xl font-bold">My orders</h1>
      <Status loading={loading} error={error} empty={data?.length === 0 && 'No orders yet'} />
      {data?.map((o) => (
        <div key={o._id} className="card p-5">
          <div className="flex justify-between text-sm">
            <span className="text-zinc-500">{new Date(o.createdAt).toLocaleString()}</span>
            <span className="rounded-md bg-zinc-100 px-2 py-1 capitalize">{o.status}</span>
          </div>
          <ul className="mt-3 text-sm">
            {o.items.map((i) => <li key={i.mobile}>{i.name} × {i.qty}</li>)}
          </ul>
          <p className="mt-3 font-semibold">{money(o.total)}</p>
        </div>
      ))}
    </div>
  );
}
