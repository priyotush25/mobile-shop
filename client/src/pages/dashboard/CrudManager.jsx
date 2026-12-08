import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiEdit2, FiPlus, FiSearch, FiTrash2, FiX } from 'react-icons/fi';
import Status from '../../components/Status.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import PhoneImage from '../../components/PhoneImage.jsx';
import { ListSkeleton } from '../../components/Skeleton.jsx';
import { useConfirm } from '../../components/ConfirmProvider.jsx';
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
      <label className="flex items-center gap-2.5 text-sm font-medium sm:col-span-2">
        <input type="checkbox" name={name} className="h-4 w-4 accent-brand-600" defaultChecked={value ?? rest.initial ?? false} /> {label}
      </label>
    );
  }
  const { initial, wide, ...attrs } = rest;
  const Tag = type === 'textarea' ? 'textarea' : 'input';
  const defaultValue = type === 'datetime-local' && value ? toLocalInput(value) : value ?? initial ?? '';
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="label">{label}{required && <span className="text-red-500"> *</span>}</span>
      <Tag className="input" name={name} type={type === 'textarea' ? undefined : type}
        required={required} defaultValue={defaultValue} rows={type === 'textarea' ? 4 : undefined} {...attrs} />
    </label>
  );
}

// Slide-over form. Closing with unsaved input asks first so nothing is lost by accident.
function Drawer({ title, fields, item, busy, error, onSave, onClose }) {
  const confirm = useConfirm();
  const [dirty, setDirty] = useState(false);

  const tryClose = async () => {
    if (!dirty || (await confirm({ title: 'Discard changes?', message: 'Your unsaved changes will be lost.', confirmText: 'Discard' }))) onClose();
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex justify-end bg-zinc-900/40 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && tryClose()} onKeyDown={(e) => e.key === 'Escape' && tryClose()}>
      <motion.form role="dialog" aria-modal="true" aria-label={title}
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}
        onSubmit={onSave} onChange={() => setDirty(true)}
        className="flex h-full w-full max-w-xl flex-col bg-white shadow-lift">
        <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" className="btn-ghost" aria-label="Close" onClick={tryClose}><FiX size={18} /></button>
        </header>
        <div className="grid flex-1 content-start gap-4 overflow-y-auto p-5 sm:grid-cols-2">
          {fields.map((f) => <Field key={f.name} field={f} value={item[f.name]} />)}
        </div>
        <footer className="border-t border-zinc-200 p-4">
          {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={tryClose}>Cancel</button>
            <button className="btn min-w-24" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
          </div>
        </footer>
      </motion.form>
    </motion.div>
  );
}

export default function CrudManager({ title, noun, path, listPath = path, fields, describe, badge, searchKeys = ['name', 'title', 'brand'], showImage }) {
  const { user } = useAuth();
  const confirm = useConfirm();
  const { data, loading, error, reload } = useFetch(listPath);
  const [editing, setEditing] = useState(null); // null = closed, {} = new
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !data) return data;
    return data.filter((it) => searchKeys.some((k) => String(it[k] || '').toLowerCase().includes(q)));
  }, [data, query, searchKeys]);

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
    setFormError('');
    try {
      await api(editing._id ? `${path}/${editing._id}` : path, { method: editing._id ? 'PUT' : 'POST', body });
      toast.success(editing._id ? `${noun} updated` : `${noun} added`);
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const destroy = async (item) => {
    const name = item.name || item.title;
    const ok = await confirm({
      title: `Delete this ${noun.toLowerCase()}?`,
      message: `"${name}" will be permanently deleted. This cannot be undone.`,
      confirmText: 'Yes, delete',
    });
    if (!ok) return;
    try {
      await api(`${path}/${item._id}`, { method: 'DELETE' });
      toast.success(`"${name}" deleted`);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const open = (item) => { setFormError(''); setEditing(item); };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          {data && <p className="text-sm text-zinc-500">{data.length} total</p>}
        </div>
        <button className="btn" onClick={() => open({})}><FiPlus /> Add {noun.toLowerCase()}</button>
      </div>

      {data?.length > 3 && (
        <div className="relative mb-4">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input className="input !pl-10" placeholder={`Search ${title.toLowerCase()}`} aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      )}

      {loading && !data && <ListSkeleton />}
      <Status error={error} onRetry={reload}
        empty={data?.length === 0 ? `No ${title.toLowerCase()} yet` : rows?.length === 0 && 'Nothing matches your search'}
        action={data?.length === 0 && <button className="btn" onClick={() => open({})}><FiPlus /> Add {noun.toLowerCase()}</button>} />

      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {rows?.map((item) => {
            const b = badge?.(item);
            return (
              <motion.li key={item._id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }}
                className="card flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
                {showImage && <PhoneImage src={item.image} alt="" className="h-14 w-14 shrink-0 rounded-xl" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{item.name || item.title}</p>
                  <p className="truncate text-sm text-zinc-500">{describe(item)}</p>
                </div>
                {b && <span className="hidden sm:block"><StatusBadge tone={b.tone}>{b.label}</StatusBadge></span>}
                <div className="flex gap-1">
                  <button className="btn-ghost" aria-label={`Edit ${item.name || item.title}`} onClick={() => open(item)}><FiEdit2 /></button>
                  {user.role === 'admin' && (
                    <button className="btn-ghost hover:!bg-red-50 hover:!text-red-600" aria-label={`Delete ${item.name || item.title}`} onClick={() => destroy(item)}><FiTrash2 /></button>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <AnimatePresence>
        {editing && (
          <Drawer key={editing._id || 'new'} title={editing._id ? `Edit ${noun.toLowerCase()}` : `Add ${noun.toLowerCase()}`}
            fields={fields} item={editing} busy={busy} error={formError} onSave={save} onClose={() => setEditing(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
