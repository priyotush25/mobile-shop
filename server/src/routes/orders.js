import { Router } from 'express';
import Order from '../models/Order.js';
import Mobile from '../models/Mobile.js';
import Offer from '../models/Offer.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { applyOffers } from '../utils/pricing.js';

const router = Router();
router.use(requireAuth);

const fail = (status, message) => Object.assign(new Error(message), { status });

const restock = (items) =>
  Promise.all(items.map((i) => Mobile.updateOne({ _id: i.mobile }, { $inc: { stock: i.qty } })));

// Prices always come from the database, never from the browser
router.post('/', async (req, res) => {
  const { items, shipping } = req.body || {};
  if (!Array.isArray(items) || !items.length || items.length > 20) throw fail(400, 'Cart is empty or too large');
  if (!shipping?.name || !shipping?.phone || !shipping?.address) throw fail(400, 'Delivery details are required');

  const offers = await Offer.find({ active: true, endsAt: { $gt: new Date() } }).lean();
  const reserved = [];
  try {
    for (const { id, qty } of items) {
      if (!Number.isInteger(qty) || qty < 1 || qty > 10) throw fail(400, 'Quantity must be 1 to 10');
      // Atomic check and decrement prevents overselling
      const mobile = await Mobile.findOneAndUpdate(
        { _id: String(id), stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      ).lean();
      if (!mobile) throw fail(409, 'An item in your cart is out of stock');
      reserved.push({ mobile: mobile._id, name: mobile.name, qty, price: applyOffers(mobile, offers).finalPrice });
    }
    const order = await Order.create({
      user: req.user._id,
      items: reserved,
      total: reserved.reduce((sum, i) => sum + i.price * i.qty, 0),
      shipping: {
        name: String(shipping.name),
        phone: String(shipping.phone),
        address: String(shipping.address),
      },
    });
    res.status(201).json(order);
  } catch (err) {
    await restock(reserved);
    throw err;
  }
});

router.get('/mine', async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

const staff = requireRole('admin', 'moderator');

router.get('/', staff, async (req, res) => {
  res.json(await Order.find().populate('user', 'email').sort({ createdAt: -1 }).limit(200));
});

router.patch('/:id/status', staff, async (req, res) => {
  const status = String(req.body?.status);
  if (!Order.schema.path('status').enumValues.includes(status)) throw fail(400, 'Invalid status');

  // Cancelled orders are final, so stock is returned only once
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, status: { $ne: 'cancelled' } },
    { status },
    { new: true }
  );
  if (!order) throw fail(409, 'Order not found or already cancelled');
  if (status === 'cancelled') await restock(order.items);
  res.json(order);
});

export default router;
