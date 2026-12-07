import { useState } from 'react';

export default function AuthForm({ title, button, fields, onSubmit, children }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">{title}</h1>
      <form onSubmit={submit} className="space-y-3">
        {fields.map((f) => <input key={f.name} required className="input" {...f} />)}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait...' : button}</button>
      </form>
      <div className="mt-5 space-y-2 text-sm text-zinc-500">{children}</div>
    </div>
  );
}
