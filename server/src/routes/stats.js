import { Router } from 'express';
import Order from '../models/Order.js';
import Mobile from '../models/Mobile.js';
import User from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin', 'moderator'));

const TZ = process.env.SHOP_TIMEZONE || 'Asia/Dhaka';
const DAY = 86400000;
// en-CA formats as YYYY-MM-DD
const dayKey = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(date);

// Dashboard numbers. Cancelled orders never count towards revenue.
router.get('/', async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 14, 1), 90);
  const now = Date.now();
  const since = new Date(now - days * DAY);
  const valid = { status: { $ne: 'cancelled' } };

  const [totals, byStatus, daily, topSellers, lowStock, mobileCount, userCount, stockTotals] = await Promise.all([
    Order.aggregate([{ $match: valid }, { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { ...valid, createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      { $match: valid },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.mobile',
          name: { $first: '$items.name' },
          units: { $sum: '$items.qty' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
        },
      },
      { $sort: { units: -1 } },
      { $limit: 5 },
    ]),
    Mobile.find({ stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).select('name brand stock image').lean(),
    Mobile.countDocuments(),
    User.countDocuments(),
    Mobile.aggregate([{ $group: { _id: null, units: { $sum: '$stock' }, value: { $sum: { $multiply: ['$stock', '$price'] } } } }]),
  ]);

  // One row per day, including days with no sales, so charts have no gaps
  const byDay = new Map(daily.map((d) => [d._id, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const key = dayKey(new Date(now - (days - 1 - i) * DAY));
    const row = byDay.get(key);
    return { date: key, revenue: row?.revenue || 0, orders: row?.orders || 0 };
  });

  res.json({
    totals: {
      revenue: totals[0]?.revenue || 0,
      orders: totals[0]?.orders || 0,
      mobiles: mobileCount,
      users: userCount,
      stockUnits: stockTotals[0]?.units || 0,
      stockValue: stockTotals[0]?.value || 0,
    },
    period: {
      days,
      revenue: series.reduce((n, d) => n + d.revenue, 0),
      orders: series.reduce((n, d) => n + d.orders, 0),
    },
    series,
    byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    topSellers: topSellers.map(({ _id, ...rest }) => ({ id: _id, ...rest })),
    lowStock,
  });
});

export default router;
