import Offer from '../models/Offer.js';
import { contentRouter } from './contentRouter.js';

export default contentRouter(
  Offer,
  ['title', 'description', 'discountPercent', 'brand', 'endsAt', 'active'],
  { sort: { endsAt: 1 }, publicFilter: () => ({ active: true, endsAt: { $gt: new Date() } }) }
);
