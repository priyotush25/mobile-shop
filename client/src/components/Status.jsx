export default function Status({ loading, error, empty }) {
  if (loading) return <p className="py-12 text-center text-sm text-zinc-500">Loading...</p>;
  if (error) return <p className="py-12 text-center text-sm text-red-600">{error}</p>;
  if (empty) return <p className="py-12 text-center text-sm text-zinc-500">{empty}</p>;
  return null;
}
