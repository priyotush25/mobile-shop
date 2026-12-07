import { useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import Status from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../lib/useFetch.js';
import { api } from '../../lib/api.js';

// datetime-local needs local time without a zone
const toLocalInput = (iso) => {
  const d = new Date(iso);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function Field({ field, value }) {
  const { name, label, type = 'text', required, ...rest } = field;
  if (type === 'checkbox') {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name={name} defaultChecked={value ?? rest.initial ?? false} /> {label}
      </label>
    );
  }
  const { initial, wide, ...attrs } = rest;
  const Tag = type === 'textarea' ? 'textarea' : 'input';
  const defaultValue = type === 'datetime-local' && value ? toLocalInput(value) : value ?? initial ?? '';
  return (
    <label className={`text-sm ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1 block text-zinc-500">{label}</span>
      <Tag className="input" name={name} type={type === 'textarea' ? undefined : type}
        required={required} defaultValue={defaultValue} {...attrs} />
    </label>
  );
}

export default function CrudManager({ title, path, listPath = path, fields, describe }) {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(listPath);
  const [editing, setEditing] = useState(null); // null = closed, {} = new
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const body = {};
    for (const f of fields) {
      if (f.type === 'checkbox') body[f.name] = form.has(f.name);
      else if (f.type === 'number') body[f.name] = Number(form.get(f.name));
      else if (f.type === 'datetime-local') body[f.name] = new Date(form.get(f.name)).toISOString();
      else body[f.name] = form.get(f.name);
    }
    setBusy(true);
    setMessage('');
    try {
      await api(editing._id ? `${path}/${editing._id}` : path, { method: editing._id ? 'PUT' : 'POST', body });
      setEditing(null);
      reload();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const destroy = async (item) => {
    if (!window.confirm(`Delete "${item.name || item.title}"?`)) return;
    try {
      await api(`${path}/${item._id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">{title}</h1>
        <button className="btn" onClick={() => { setEditing({}); setMessage(''); }}><FiPlus /> Add</button>
      </div>
      {message && <p className="mb-3 text-sm text-red-600">{message}</p>}

      {editing && (
        <form key={editing._id || 'new'} onSubmit={save} className="card mb-6 grid gap-3 p-5 sm:grid-cols-2">
          {fields.map((f) => <Field key={f.name} field={f} value={editing[f.name]} />)}
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
            <button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <Status loading={loading && !data} error={error} empty={data?.length === 0 && 'Nothing here yet'} />
      <ul className="space-y-2">
        {data?.map((item) => (
          <li key={item._id} className="card flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{item.name || item.title}</p>
              <p className="truncate text-sm text-zinc-500">{describe(item)}</p>
            </div>
            <div className="flex gap-3">
              <button aria-label="Edit" onClick={() => { setEditing(item); setMessage(''); window.scrollTo(0, 0); }}><FiEdit2 /></button>
              {user.role === 'admin' && (
                <button aria-label="Delete" className="text-red-600" onClick={() => destroy(item)}><FiTrash2 /></button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
