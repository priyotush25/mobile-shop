import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { FiAlertTriangle, FiClock, FiDollarSign, FiPackage, FiShoppingCart, FiSmartphone, FiArrowRight } from 'react-icons/fi';
import CountUp from '../../components/CountUp.jsx';
import Status from '../../components/Status.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import PhoneImage from '../../components/PhoneImage.jsx';
import { Skeleton } from '../../components/Skeleton.jsx';
import { useFetch } from '../../lib/useFetch.js';
import { STATUS_COLOR, STATUSES, compact, formatDate, money, shortId } from '../../lib/format.js';

const RANGES = [7, 14, 30, 90];
const BRAND = '#4f46e5';

const tickDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

function ChartTooltip({ active, payload, label, metric }) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-zinc-500">{tickDate(label)}</p>
      <p className="mt-0.5 text-sm font-bold">{metric === 'revenue' ? money(v) : `${v} orders`}</p>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, format, hint, tone = 'brand', to, index }) {
  const tones = { brand: 'bg-brand-50 text-brand-600', green: 'bg-emerald-50 text-emerald-600', amber: 'bg-amber-50 text-amber-600', sky: 'bg-sky-50 text-sky-600' };
  const body = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-zinc-500">{label}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}><Icon /></span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight"><CountUp value={value} format={format} /></p>
      <p className="mt-1 text-xs text-zinc-500">{hint}</p>
    </>
  );
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}>
      {to
        ? <Link to={to} className="card block p-5 transition hover:shadow-lift">{body}</Link>
        : <div className="card p-5">{body}</div>}
    </motion.div>
  );
}

const Panel = ({ title, action, children, className = '' }) => (
  <section className={`card p-5 ${className}`}>
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="font-semibold">{title}</h2>{action}
    </div>
    {children}
  </section>
);

export default function Overview() {
  const [days, setDays] = useState(14);
  const [metric, setMetric] = useState('revenue');
  const stats = useFetch(`/stats?days=${days}`);
  const recent = useFetch('/orders');
  const s = stats.data;

  if (stats.error) return <Status error={stats.error} onRetry={stats.reload} />;
  if (!s) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32 !rounded-2xl" />)}</div>
        <Skeleton className="h-80 !rounded-2xl" />
      </div>
    );
  }

  const pending = s.byStatus.pending || 0;
  const pie = STATUSES.map((k) => ({ name: k, value: s.byStatus[k] || 0 })).filter((d) => d.value > 0);
  const totalOrders = pie.reduce((n, d) => n + d.value, 0);
  const top = s.topSellers.map((t) => ({ ...t, short: (t.name || '').length > 18 ? `${t.name.slice(0, 17)}…` : t.name || 'Unknown' }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">Overview</h1>
        <div className="inline-flex rounded-xl bg-zinc-200/60 p-1" role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <button key={r} onClick={() => setDays(r)} aria-pressed={days === r}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${days === r ? 'bg-white shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}>
              {r}d
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi index={0} icon={FiDollarSign} tone="green" label={`Revenue (${days}d)`} value={s.period.revenue} format={(n) => money(Math.round(n))}
          hint={`${money(s.totals.revenue)} all time`} />
        <Kpi index={1} icon={FiShoppingCart} label={`Orders (${days}d)`} value={s.period.orders}
          hint={`${s.totals.orders} all time, excl. cancelled`} />
        <Kpi index={2} icon={FiClock} tone="amber" label="Pending orders" value={pending} to="/dashboard/orders"
          hint={pending ? 'Needs your attention' : 'All caught up'} />
        <Kpi index={3} icon={FiSmartphone} tone="sky" label="Stock on hand" value={s.totals.stockUnits}
          hint={`${s.totals.mobiles} models · worth ${money(s.totals.stockValue)}`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <Panel title="Sales trend" action={
          <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 text-xs font-semibold" role="group" aria-label="Metric">
            {['revenue', 'orders'].map((m) => (
              <button key={m} onClick={() => setMetric(m)} aria-pressed={metric === m}
                className={`rounded-md px-2.5 py-1 capitalize ${metric === m ? 'bg-white shadow-sm' : 'text-zinc-500'}`}>{m}</button>
            ))}
          </div>}>
          <div className="h-64" role="img" aria-label={`${metric} per day for the last ${days} days`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={s.series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillBrand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={BRAND} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="date" tickFormatter={tickDate} tick={{ fontSize: 11, fill: '#71717a' }} tickLine={false} axisLine={false}
                  minTickGap={24} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} tickLine={false} axisLine={false} allowDecimals={false}
                  tickFormatter={metric === 'revenue' ? compact : undefined} width={48} />
                <Tooltip content={<ChartTooltip metric={metric} />} cursor={{ stroke: BRAND, strokeOpacity: 0.2 }} />
                <Area type="monotone" dataKey={metric} stroke={BRAND} strokeWidth={2.5} fill="url(#fillBrand)"
                  animationDuration={900} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Orders by status">
          {totalOrders === 0 ? <p className="py-16 text-center text-sm text-zinc-500">No orders yet</p> : (
            <>
              <div className="relative h-48" role="img" aria-label="Orders by status">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={3} animationDuration={900} stroke="none">
                      {pie.map((d) => <Cell key={d.name} fill={STATUS_COLOR[d.name]} />)}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div><p className="text-2xl font-extrabold">{totalOrders}</p><p className="text-xs text-zinc-500">orders</p></div>
                </div>
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                {pie.map((d) => (
                  <li key={d.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 capitalize"><span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR[d.name] }} />{d.name}</span>
                    <b>{d.value}</b>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Top selling phones">
          {top.length === 0 ? <p className="py-12 text-center text-sm text-zinc-500">No sales yet</p> : (
            <div className="h-60" role="img" aria-label="Top selling phones by units sold">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <XAxis type="number" hide allowDecimals={false} />
                  <YAxis type="category" dataKey="short" width={120} tick={{ fontSize: 12, fill: '#3f3f46' }} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: '#f4f4f5' }} formatter={(v, _n, p) => [`${v} sold · ${money(p.payload.revenue)}`, p.payload.name]}
                    contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="units" fill={BRAND} radius={[0, 8, 8, 0]} barSize={20} animationDuration={900} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Low stock" action={<Link to="/dashboard/mobiles" className="flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">Manage <FiArrowRight /></Link>}>
          {s.lowStock.length === 0 ? <p className="py-12 text-center text-sm text-zinc-500">Everything is well stocked.</p> : (
            <ul className="divide-y divide-zinc-100">
              {s.lowStock.map((m) => (
                <li key={m._id} className="flex items-center gap-3 py-2.5">
                  <PhoneImage src={m.image} alt="" className="h-10 w-10 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{m.name}</p><p className="text-xs text-zinc-500">{m.brand}</p></div>
                  <StatusBadge tone={m.stock === 0 ? 'red' : 'amber'}>
                    {m.stock === 0 ? <><FiAlertTriangle /> Sold out</> : `${m.stock} left`}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Recent orders" action={<Link to="/dashboard/orders" className="flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">View all <FiArrowRight /></Link>}>
        {recent.data?.length === 0 && <p className="py-8 text-center text-sm text-zinc-500">No orders yet</p>}
        <ul className="divide-y divide-zinc-100">
          {recent.data?.slice(0, 5).map((o) => (
            <li key={o._id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-100 text-zinc-500"><FiPackage /></span>
                <div><p className="font-medium">{o.shipping.name} <span className="text-zinc-400">{shortId(o._id)}</span></p><p className="text-xs text-zinc-500">{formatDate(o.createdAt, true)}</p></div>
              </div>
              <div className="flex items-center gap-3"><b>{money(o.total)}</b><StatusBadge status={o.status} /></div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
