import { Router } from 'express';
import { requireAuth, requireRole, optionalAuth, isStaff } from '../middleware/auth.js';
import { pick } from '../utils/pick.js';

// Shared CRUD for banners and offers
export function contentRouter(Model, fields, { sort, publicFilter }) {
  const router = Router();
  const staff = [requireAuth, requireRole('admin', 'moderator')];

  router.get('/', optionalAuth, async (req, res) => {
    const showAll = req.query.all === 'true' && isStaff(req.user);
    res.json(await Model.find(showAll ? {} : publicFilter()).sort(sort));
  });

  router.post('/', staff, async (req, res) => {
    res.status(201).json(await Model.create(pick(req.body, fields)));
  });

  router.put('/:id', staff, async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, pick(req.body, fields), {
      new: true, runValidators: true,
    });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  });

  router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
    await Model.findByIdAndDelete(req.params.id);
    res.status(204).end();
  });

  return router;
}
