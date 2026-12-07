import CrudManager from './CrudManager.jsx';
import { money } from '../../lib/format.js';

const mobileFields = [
  { name: 'name', label: 'Name', required: true },
  { name: 'brand', label: 'Brand', required: true },
  { name: 'price', label: 'Price', type: 'number', min: 0, required: true },
  { name: 'stock', label: 'Stock', type: 'number', min: 0, step: 1, required: true },
  { name: 'image', label: 'Image URL', type: 'url', wide: true },
  { name: 'ram', label: 'RAM' },
  { name: 'storage', label: 'Storage' },
  { name: 'display', label: 'Display' },
  { name: 'camera', label: 'Camera' },
  { name: 'battery', label: 'Battery' },
  { name: 'processor', label: 'Processor' },
  { name: 'description', label: 'Description', type: 'textarea', wide: true, maxLength: 2000 },
  { name: 'featured', label: 'Show on home page', type: 'checkbox' },
];

const bannerFields = [
  { name: 'title', label: 'Title', required: true, wide: true },
  { name: 'subtitle', label: 'Subtitle', wide: true },
  { name: 'image', label: 'Image URL', type: 'url', wide: true },
  { name: 'buttonText', label: 'Button text', initial: 'Shop now' },
  { name: 'link', label: 'Button link (e.g. /shop)', initial: '/shop', pattern: '/.*' },
  { name: 'order', label: 'Order', type: 'number', initial: 0 },
  { name: 'active', label: 'Active', type: 'checkbox', initial: true },
];

const offerFields = [
  { name: 'title', label: 'Title', required: true },
  { name: 'discountPercent', label: 'Discount %', type: 'number', min: 1, max: 90, required: true },
  { name: 'brand', label: 'Brand (empty = all)' },
  { name: 'endsAt', label: 'Ends at', type: 'datetime-local', required: true },
  { name: 'description', label: 'Description', wide: true },
  { name: 'active', label: 'Active', type: 'checkbox', initial: true },
];

export const MobilesAdmin = () => (
  <CrudManager key="mobiles" title="Mobiles" path="/mobiles" fields={mobileFields}
    describe={(m) => `${m.brand} · ${money(m.price)} · ${m.stock} in stock`} />
);

export const BannersAdmin = () => (
  <CrudManager key="banners" title="Hero banners" path="/banners" listPath="/banners?all=true" fields={bannerFields}
    describe={(b) => `${b.active ? 'Active' : 'Hidden'} · order ${b.order}`} />
);

export const OffersAdmin = () => (
  <CrudManager key="offers" title="Offers" path="/offers" listPath="/offers?all=true" fields={offerFields}
    describe={(o) => `${o.discountPercent}% · ${o.brand || 'All brands'} · ${
      !o.active ? 'Hidden' : new Date(o.endsAt) < new Date() ? 'Expired' : 'Active'}`} />
);
