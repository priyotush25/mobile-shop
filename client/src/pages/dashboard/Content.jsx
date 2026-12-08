import CrudManager from './CrudManager.jsx';
import { formatDate, money } from '../../lib/format.js';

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

const mobileBadge = (m) =>
  m.stock === 0 ? { label: 'Sold out', tone: 'red' }
    : m.stock <= 5 ? { label: `${m.stock} left`, tone: 'amber' }
      : { label: 'In stock', tone: 'green' };

const bannerBadge = (b) => (b.active ? { label: 'Active', tone: 'green' } : { label: 'Hidden', tone: 'gray' });

const offerBadge = (o) =>
  !o.active ? { label: 'Hidden', tone: 'gray' }
    : new Date(o.endsAt) < new Date() ? { label: 'Expired', tone: 'red' }
      : { label: 'Active', tone: 'green' };

export const MobilesAdmin = () => (
  <CrudManager key="mobiles" title="Mobiles" noun="Mobile" path="/mobiles" fields={mobileFields} showImage badge={mobileBadge}
    describe={(m) => `${m.brand} · ${money(m.price)} · ${m.stock} in stock${m.featured ? ' · Featured' : ''}`} />
);

export const BannersAdmin = () => (
  <CrudManager key="banners" title="Hero banners" noun="Banner" path="/banners" listPath="/banners?all=true" fields={bannerFields}
    showImage badge={bannerBadge} describe={(b) => `${b.subtitle || 'No subtitle'} · order ${b.order}`} />
);

export const OffersAdmin = () => (
  <CrudManager key="offers" title="Offers" noun="Offer" path="/offers" listPath="/offers?all=true" fields={offerFields}
    badge={offerBadge} describe={(o) => `${o.discountPercent}% off · ${o.brand || 'All brands'} · ends ${formatDate(o.endsAt)}`} />
);
