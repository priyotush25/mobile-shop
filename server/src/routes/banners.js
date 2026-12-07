import Banner from '../models/Banner.js';
import { contentRouter } from './contentRouter.js';

export default contentRouter(
  Banner,
  ['title', 'subtitle', 'image', 'buttonText', 'link', 'order', 'active'],
  { sort: { order: 1, createdAt: -1 }, publicFilter: () => ({ active: true }) }
);
