import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiLock, FiShield } from 'react-icons/fi';
import Status from '../../components/Status.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { ListSkeleton } from '../../components/Skeleton.jsx';
import { useConfirm } from '../../components/ConfirmProvider.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../lib/useFetch.js';
import { api } from '../../lib/api.js';

const ROLE_TONE = { admin: 'indigo', moderator: 'blue', user: 'gray' };

export default function UsersAdmin() {
  const { user: me } = useAuth();
  const confirm = useConfirm();
  const users = useFetch('/users');
  const pinInfo = useFetch('/users/pin');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);

  const hasPin = pinInfo.data?.hasPin;
  const pinOk = /^\d{6}$/.test(pin);

  const savePin = async () => {
    setBusy(true);
    try {
      await api('/users/pin', { method: 'POST', body: { pin } });
      toast.success('Security PIN saved');
      setPin('');
      pinInfo.reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const changeRole = async (u, role) => {
    if (!pinOk) return toast.error('Enter your 6 digit security PIN first');
    const promoting = role === 'admin';
    const ok = await confirm({
      title: `Change role to ${role}?`,
      message: promoting
        ? `${u.email} will get full admin access, including deleting data and managing other users.`
        : `${u.email} will become a ${role} (currently ${u.role}).`,
      confirmText: 'Change role',
      tone: promoting || role === 'user' ? 'danger' : 'default',
    });
    if (!ok) return;
    try {
      await api(`/users/${u._id}/role`, { method: 'PATCH', body: { role, pin } });
      toast.success('Role updated');
    } catch (e) {
      toast.error(e.message);
    }
    users.reload();
    pinInfo.reload();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Users & roles</h1>

      <div className="card flex flex-wrap items-end gap-4 p-5">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><FiShield size={20} /></span>
        <label className="min-w-[220px] flex-1">
          <span className="label">{hasPin ? 'Security PIN (needed to change roles)' : 'Create a 6 digit security PIN'}</span>
          <div className="relative">
            <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input className="input !pl-10 tracking-[0.4em]" type="password" inputMode="numeric" maxLength={6} value={pin}
              autoComplete="off" placeholder="••••••" onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
          </div>
        </label>
        {pinInfo.data && !hasPin && <button className="btn" disabled={!pinOk || busy} onClick={savePin}>Save PIN</button>}
      </div>

      {users.loading && !users.data && <ListSkeleton />}
      <Status error={users.error} onRetry={users.reload} />
      <ul className="space-y-2">
        {users.data?.map((u) => (
          <li key={u._id} className="card flex flex-wrap items-center gap-3 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">
              {(u.name || u.email)[0].toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{u.name || 'No name'} {u._id === me.id && <span className="text-xs font-normal text-zinc-400">(you)</span>}</p>
              <p className="truncate text-sm text-zinc-500">{u.email}</p>
            </div>
            <StatusBadge tone={ROLE_TONE[u.role]}>{u.role}</StatusBadge>
            <select className="input !w-36 !py-2" aria-label={`Role for ${u.email}`} value={u.role}
              disabled={u._id === me.id || !hasPin} title={!hasPin ? 'Create a security PIN first' : undefined}
              onChange={(e) => changeRole(u, e.target.value)}>
              <option value="user">User</option>
              <option value="moderator">Moderator</option>
              <option value="admin">Admin</option>
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}
