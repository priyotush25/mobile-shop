const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  blue: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  indigo: 'bg-brand-50 text-brand-700 ring-brand-600/20',
  gray: 'bg-zinc-100 text-zinc-600 ring-zinc-500/20',
};

const ORDER_TONE = { pending: 'amber', confirmed: 'indigo', shipped: 'blue', delivered: 'green', cancelled: 'red' };

export default function StatusBadge({ tone = 'gray', status, children }) {
  const t = TONES[status ? ORDER_TONE[status] : tone] || TONES.gray;
  return <span className={`badge ring-1 ring-inset ${t}`}>{children ?? status}</span>;
}
