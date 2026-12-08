import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff, FiSmartphone } from 'react-icons/fi';
import { usePageTitle } from '../lib/usePageTitle.js';

function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? 'text' : 'password'} className="input !pr-11" />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-400 hover:text-zinc-700">
        {show ? <FiEyeOff /> : <FiEye />}
      </button>
    </div>
  );
}

export default function AuthForm({ title, subtitle, button, fields, onSubmit, children }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  usePageTitle(title);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSubmit(Object.fromEntries(new FormData(e.target)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6 sm:p-8">
        <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white"><FiSmartphone size={22} /></span>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate={false}>
          {fields.map(({ label, type, ...f }) => (
            <label key={f.name} className="block">
              <span className="label">{label || f.placeholder}</span>
              {type === 'password' ? <PasswordInput required {...f} /> : <input required className="input" type={type} {...f} />}
            </label>
          ))}
          {error && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</motion.p>
          )}
          <button className="btn w-full !py-3" disabled={busy}>{busy ? 'Please wait...' : button}</button>
        </form>
        <div className="mt-5 space-y-2 text-center text-sm text-zinc-500">{children}</div>
      </motion.div>
    </div>
  );
}
