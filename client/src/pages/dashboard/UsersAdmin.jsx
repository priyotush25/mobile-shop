import { useState } from 'react';
import Status from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../lib/useFetch.js';
import { api } from '../../lib/api.js';

export default function UsersAdmin() {
  const { user: me } = useAuth();
  const users = useFetch('/users');
  const pinInfo = useFetch('/users/pin');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');

  const run = async (action, done) => {
    try {
      await action();
      setMessage(done);
    } catch (e) {
      setMessage(e.message);
    }
    users.reload();
    pinInfo.reload();
  };

  const hasPin = pinInfo.data?.hasPin;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Users & roles</h1>
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <label className="text-sm">
          <span className="mb-1 block text-zinc-500">
            {hasPin ? 'Enter your security PIN to change roles' : 'Create a 6 digit security PIN'}
          </span>
          <input className="input" type="password" inputMode="numeric" maxLength="6" value={pin}
            autoComplete="off" onChange={(e) => setPin(e.target.value)} />
        </label>
        {pinInfo.data && !hasPin && (
          <button className="btn" onClick={() => run(async () => {
            await api('/users/pin', { method: 'POST', body: { pin } });
            setPin('');
          }, 'PIN saved')}>Save PIN</button>
        )}
      </div>
      {message && <p className="text-sm text-zinc-700">{message}</p>}
      <Status loading={users.loading && !users.data} error={users.error} />
      <ul className="space-y-2">
        {users.data?.map((u) => (
          <li key={u._id} className="card flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{u.name || 'No name'}</p>
              <p className="truncate text-sm text-zinc-500">{u.email}</p>
            </div>
            <select className="input !w-36" aria-label="Role" value={u.role} disabled={u._id === me.id || !hasPin}
              onChange={(e) => run(
                () => api(`/users/${u._id}/role`, { method: 'PATCH', body: { role: e.target.value, pin } }),
                'Role updated')}>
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
