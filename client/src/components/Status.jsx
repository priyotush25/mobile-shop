import { FiAlertCircle, FiInbox, FiRefreshCw } from 'react-icons/fi';

// Loading spinner, error with optional retry, or an empty state
export default function Status({ loading, error, empty, onRetry, action }) {
  if (loading) {
    return (
      <div className="grid place-items-center py-16" role="status" aria-label="Loading">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-brand-600" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-14 text-center" role="alert">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-500"><FiAlertCircle size={22} /></span>
        <p className="max-w-sm text-sm text-red-700">{error}</p>
        {onRetry && <button className="btn-outline" onClick={onRetry}><FiRefreshCw /> Try again</button>}
      </div>
    );
  }
  if (empty) {
    return (
      <div className="flex flex-col items-center gap-3 py-14 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-zinc-100 text-zinc-400"><FiInbox size={22} /></span>
        <p className="text-sm text-zinc-500">{empty}</p>
        {action}
      </div>
    );
  }
  return null;
}
