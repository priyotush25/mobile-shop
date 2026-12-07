import { useState } from 'react';
import Status from '../../components/Status.jsx';
import { useFetch } from '../../lib/useFetch.js';
import { api } from '../../lib/api.js';
import { money } from '../../lib/format.js';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function OrdersAdmin() {
  const { data, loading, error, reload } = useFetch('/orders');
  const [message, setMessage] = useState('');

  const change = async (id, status) => {
    if (status === 'cancelled' && !window.confirm('Cancel this order? This cannot be undone.')) return;
    setMessage('');
    try {
      await api(`/orders/${id}/status`, { method: 'PATCH', body: { status } });
    } catch (e) {
      setMessage(e.message);
    }
    reload();
  };

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Orders</h1>
      {message && <p className="text-sm text-red-600">{message}</p>}
      <Status loading={loading && !data} error={error} empty={data?.length === 0 && 'No orders yet'} />
      {data?.map((o) => (
        <div key={o._id} className="card flex flex-wrap justify-between gap-4 p-4 text-sm">
          <div>
            <p className="font-medium">{o.shipping.name} · {o.shipping.phone}</p>
            <p className="text-zinc-500">{o.shipping.address}</p>
            <p className="mt-2">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
            <p className="mt-1 font-semibold">{money(o.total)}</p>
          </div>
          <select className="input h-fit !w-40 capitalize" aria-label="Status" value={o.status}
            disabled={o.status === 'cancelled'} onChange={(e) => change(o._id, e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}
