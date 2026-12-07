import { Router } from 'express';
import Mobile from '../models/Mobile.js';
import Offer from '../models/Offer.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { applyOffers } from '../utils/pricing.js';
import { pick } from '../utils/pick.js';

const router = Router();
const FIELDS = ['name', 'brand', 'price', 'stock', 'image', 'ram', 'storage', 'display',
  'camera', 'battery', 'processor', 'description', 'featured'];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const activeOffers = () => Offer.find({ active: true, endsAt: { $gt: new Date() } }).lean();
const withPrice = (m, offers) => ({ ...m, ...applyOffers(m, offers) });

router.get('/', async (req, res) => {
  const { search, brand, featured, sort } = req.query;
  const filter = {};
  if (search) {
    const rx = new RegExp(escapeRegex(String(search)), 'i');
    filter.$or = [{ name: rx }, { brand: rx }];
  }
  if (brand) filter.brand = String(brand);
  if (featured === 'true') filter.featured = true;

  const [mobiles, offers] = await Promise.all([
    Mobile.find(filter).sort({ createdAt: -1 }).lean(),
    activeOffers(),
  ]);
  const list = mobiles.map((m) => withPrice(m, offers));
  if (sort === 'price-asc') list.sort((a, b) => a.finalPrice - b.finalPrice);
  if (sort === 'price-desc') list.sort((a, b) => b.finalPrice - a.finalPrice);
  res.json(list);
});

router.get('/brands', async (req, res) => res.json((await Mobile.distinct('brand')).sort()));

router.get('/:id', async (req, res) => {
  const mobile = await Mobile.findById(req.params.id).lean();
  if (!mobile) return res.status(404).json({ message: 'Mobile not found' });
  res.json(withPrice(mobile, await activeOffers()));
});

const staff = [requireAuth, requireRole('admin', 'moderator')];

router.post('/', staff, async (req, res) => {
  res.status(201).json(await Mobile.create(pick(req.body, FIELDS)));
});

router.put('/:id', staff, async (req, res) => {
  const doc = await Mobile.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), {
    new: true, runValidators: true,
  });
  if (!doc) return res.status(404).json({ message: 'Mobile not found' });
  res.json(doc);
});

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  await Mobile.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

export default router;
