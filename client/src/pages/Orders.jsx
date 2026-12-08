import { motion } from 'framer-motion';
import { FiCheck, FiPackage, FiXCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import Status from '../components/Status.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ListSkeleton } from '../components/Skeleton.jsx';
import { useFetch } from '../lib/useFetch.js';
import { formatDate, money, shortId } from '../lib/format.js';
import { usePageTitle } from '../lib/usePageTitle.js';

const STEPS = ['pending', 'confirmed', 'shipped', 'delivered'];

function Timeline({ status }) {
  if (status === 'cancelled') {
    return <p className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"><FiXCircle /> This order was cancelled.</p>;
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="mt-5 flex items-center" aria-label="Order progress">
      {STEPS.map((s, i) => (
        <li key={s} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1' : ''}`} aria-current={i === current ? 'step' : undefined}>
          <span className="flex flex-col items-center gap-1">
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
              i <= current ? 'bg-brand-600 text-white' : 'bg-zinc-100 text-zinc-400'}`}>
              {i < current ? <FiCheck /> : i + 1}
            </span>
            <span className={`text-[11px] capitalize ${i <= current ? 'font-semibold text-zinc-800' : 'text-zinc-400'}`}>{s}</span>
          </span>
          {i < STEPS.length - 1 && <span className={`mx-1 mb-5 h-0.5 flex-1 rounded ${i < current ? 'bg-brand-600' : 'bg-zinc-200'}`} />}
        </li>
      ))}
    </ol>
  );
}

export default function Orders() {
  usePageTitle('My orders');
  const { data, loading, error, reload } = useFetch('/orders/mine');
  return (
    <div className="page max-w-3xl space-y-4">
      <h1 className="text-3xl font-extrabold tracking-tight">My orders</h1>
      {loading && !data && <ListSkeleton rows={3} />}
      <Status error={error} onRetry={reload} empty={data?.length === 0 && 'No orders yet'}
        action={data?.length === 0 && <Link to="/shop" className="btn">Start shopping</Link>} />
      {data?.map((o, idx) => (
        <motion.article key={o._id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><FiPackage /></span>
              <div><p className="font-semibold">Order {shortId(o._id)}</p><p className="text-xs text-zinc-500">{formatDate(o.createdAt, true)}</p></div>
            </div>
            <StatusBadge status={o.status} />
          </div>
          <Timeline status={o.status} />
          <ul className="mt-5 divide-y divide-zinc-100 border-t border-zinc-100 text-sm">
            {o.items.map((i) => (
              <li key={i.mobile} className="flex justify-between py-2"><span>{i.name} <span className="text-zinc-400">× {i.qty}</span></span><span>{money(i.price * i.qty)}</span></li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-zinc-200 pt-3 font-bold"><span>Total · {o.payment}</span><span>{money(o.total)}</span></div>
        </motion.article>
      ))}
    </div>
  );
}
