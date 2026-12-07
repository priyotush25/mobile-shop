import 'dotenv/config';
import mongoose from 'mongoose';
import Mobile from '../models/Mobile.js';
import Banner from '../models/Banner.js';
import Offer from '../models/Offer.js';

await mongoose.connect(process.env.MONGODB_URI);

if (await Mobile.countDocuments()) {
  console.log('Database already has mobiles, nothing added.');
} else {
  // Demo data with made-up brands. Replace from the dashboard.
  const spec = (ram, storage) => ({
    ram, storage, display: '6.5" AMOLED 120Hz', camera: '50MP', battery: '5000mAh', processor: 'Octa-core',
  });
  await Mobile.insertMany([
    { name: 'Nova X1', brand: 'Nova', price: 24999, stock: 15, featured: true, ...spec('8GB', '128GB') },
    { name: 'Nova X1 Pro', brand: 'Nova', price: 38999, stock: 8, featured: true, ...spec('12GB', '256GB') },
    { name: 'Orbit A5', brand: 'Orbit', price: 15499, stock: 25, featured: true, ...spec('6GB', '128GB') },
    { name: 'Orbit S9', brand: 'Orbit', price: 52999, stock: 5, featured: true, ...spec('12GB', '256GB') },
    { name: 'Lumo Lite', brand: 'Lumo', price: 11999, stock: 30, ...spec('4GB', '64GB') },
    { name: 'Lumo Max', brand: 'Lumo', price: 29999, stock: 12, ...spec('8GB', '256GB') },
  ]);
  await Banner.create({ title: 'Find your next phone', subtitle: 'Genuine devices, official warranty, cash on delivery.' });
  await Offer.create({
    title: 'Nova launch week', description: '10% off every Nova phone', discountPercent: 10,
    brand: 'Nova', endsAt: new Date(Date.now() + 30 * 864e5),
  });
  console.log('Demo data added.');
}
await mongoose.disconnect();
