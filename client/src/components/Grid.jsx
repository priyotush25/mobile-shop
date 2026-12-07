import MobileCard from './MobileCard.jsx';

export default function Grid({ mobiles }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {mobiles.map((m) => <MobileCard key={m._id} mobile={m} />)}
    </div>
  );
}
