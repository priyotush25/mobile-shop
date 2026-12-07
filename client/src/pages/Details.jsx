import { useParams } from 'react-router-dom';
import { FiShoppingBag } from 'react-icons/fi';
import PhoneImage from '../components/PhoneImage.jsx';
import Status from '../components/Status.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { money } from '../lib/format.js';

export default function Details() {
  const { id } = useParams();
  const { data: m, loading, error } = useFetch(`/mobiles/${id}`);
  const { add, items } = useCart();
  if (loading || error) return <Status loading={loading} error={error} />;

  const inCart = items.find((i) => i.id === m._id)?.qty || 0;
  const specs = ['display', 'processor', 'ram', 'storage', 'camera', 'battery'].filter((k) => m[k]);

  return (
    <div className="page grid gap-10 md:grid-cols-2">
      <PhoneImage src={m.image} alt={m.name} className="aspect-square rounded-2xl" />
      <div>
        <p className="text-sm uppercase tracking-wide text-zinc-400">{m.brand}</p>
        <h1 className="mt-1 text-3xl font-bold">{m.name}</h1>
        <p className="mt-4 text-2xl font-semibold">
          {money(m.finalPrice)}
          {m.discount > 0 && <span className="ml-3 text-base font-normal text-zinc-400 line-through">{money(m.price)}</span>}
        </p>
        <p className={`mt-2 text-sm ${m.stock ? 'text-green-700' : 'text-red-600'}`}>
          {m.stock ? `In stock (${m.stock})` : 'Sold out'}
        </p>
        {m.description && <p className="mt-4 text-zinc-600">{m.description}</p>}
        <dl className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
          {specs.map((k) => (
            <div key={k} className="grid grid-cols-3 py-3 text-sm">
              <dt className="capitalize text-zinc-500">{k}</dt>
              <dd className="col-span-2">{m[k]}</dd>
            </div>
          ))}
        </dl>
        <button className="btn mt-6 w-full" disabled={!m.stock || inCart >= Math.min(m.stock, 10)} onClick={() => add(m)}>
          <FiShoppingBag /> {inCart ? `Add another (${inCart} in cart)` : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}
