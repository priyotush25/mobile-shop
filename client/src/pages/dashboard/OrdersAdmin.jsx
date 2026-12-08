import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMapPin, FiPhone, FiSearch } from 'react-icons/fi';
import Status from '../../components/Status.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { ListSkeleton } from '../../components/Skeleton.jsx';
import { useConfirm } from '../../components/ConfirmProvider.jsx';
import { useFetch } from '../../lib/useFetch.js';
import { api } from '../../lib/api.js';
import { STATUSES, formatDate, money, shortId } from '../../lib/format.js';

export default function OrdersAdmin() {
  const { data, loading, error, reload } = useFetch('/orders');
  const confirm = useConfirm();
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [updating, setUpdating] = useState('');

  const counts = useMemo(() => {
    const c = { all: data?.length || 0 };
    STATUSES.forEach((s) => { c[s] = data?.filter((o) => o.status === s).length || 0; });
    return c;
  }, [data]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data?.filter((o) =>
      (tab === 'all' || o.status === tab) &&
      (!q || [o.shipping.name, o.shipping.phone, o.user?.email, shortId(o._id)].some((v) => String(v || '').toLowerCase().includes(q))));
  }, [data, tab, query]);

  const change = async (order, status) => {
    if (status === 'cancelled') {
      const ok = await confirm({
        title: 'Cancel this order?',
        message: `Order ${shortId(order._id)} for ${order.shipping.name} will be cancelled and its items returned to stock. This cannot be undone.`,
        confirmText: 'Yes, cancel order',
      });
      if (!ok) return;
    }
    setUpdating(order._id);
    try {
      await api(`/orders/${order._id}/status`, { method: 'PATCH', body: { status } });
      toast.success(`Order ${shortId(order._id)} marked ${status}`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUpdating('');
      reload();
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Orders</h1>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="tablist" aria-label="Filter by status">
        {['all', ...STATUSES].map((s) => (
          <button key={s} role="tab" aria-selected={tab === s} onClick={() => setTab(s)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium capitalize transition ${
              tab === s ? 'border-brand-600 bg-brand-600 text-white' : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400'}`}>
            {s}
            <span className={`rounded-full px-1.5 text-xs ${tab === s ? 'bg-white/25' : 'bg-zinc-100'}`}>{counts[s]}</span>
          </button>
        ))}
      </div>

      <div className="relative">
        <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input className="input !pl-10" placeholder="Search by name, phone, email or order id" aria-label="Search orders"
          value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {loading && !data && <ListSkeleton rows={4} />}
      <Status error={error} onRetry={reload} empty={rows?.length === 0 && (data.length ? 'No orders match' : 'No orders yet')} />

      <AnimatePresence initial={false}>
        {rows?.map((o) => (
          <motion.article key={o._id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="card space-y-3 p-4 text-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 font-semibold">{o.shipping.name} <span className="font-normal text-zinc-400">{shortId(o._id)}</span></p>
                <p className="text-xs text-zinc-500">{formatDate(o.createdAt, true)}{o.user?.email && ` · ${o.user.email}`}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={o.status} />
                <select className="input !w-36 !py-2 capitalize" aria-label={`Status of order ${shortId(o._id)}`} value={o.status}
                  disabled={o.status === 'cancelled' || updating === o._id} onChange={(e) => change(o, e.target.value)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="grid gap-2 text-zinc-600 sm:grid-cols-2">
              <a href={`tel:${o.shipping.phone}`} className="flex items-center gap-2 hover:text-brand-700"><FiPhone className="shrink-0" /> {o.shipping.phone}</a>
              <p className="flex items-start gap-2"><FiMapPin className="mt-0.5 shrink-0" /> {o.shipping.address}</p>
            </div>
            <ul className="divide-y divide-zinc-100 rounded-xl bg-zinc-50 px-3">
              {o.items.map((i) => (
                <li key={i.mobile} className="flex justify-between py-2"><span>{i.name} <span className="text-zinc-400">× {i.qty}</span></span><span>{money(i.price * i.qty)}</span></li>
              ))}
            </ul>
            <p className="flex justify-between font-bold"><span>Total · {o.payment}</span><span>{money(o.total)}</span></p>
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  );
}
