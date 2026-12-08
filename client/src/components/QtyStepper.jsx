import { FiMinus, FiPlus } from 'react-icons/fi';

export default function QtyStepper({ value, min = 1, max = 10, onChange, label = 'Quantity' }) {
  return (
    <div className="inline-flex items-center rounded-xl border border-zinc-300 bg-white" role="group" aria-label={label}>
      <button type="button" className="btn-ghost !rounded-l-xl !rounded-r-none !p-2.5" aria-label="Decrease"
        disabled={value <= min} onClick={() => onChange(value - 1)}><FiMinus /></button>
      <span className="w-9 select-none text-center text-sm font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="btn-ghost !rounded-l-none !rounded-r-xl !p-2.5" aria-label="Increase"
        disabled={value >= max} onClick={() => onChange(value + 1)}><FiPlus /></button>
    </div>
  );
}
