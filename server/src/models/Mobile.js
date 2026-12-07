import mongoose from 'mongoose';

const mobileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: {
      type: Number, default: 0, min: 0,
      validate: { validator: Number.isInteger, message: 'Stock must be a whole number' },
    },
    image: { type: String, default: '' },
    ram: String,
    storage: String,
    display: String,
    camera: String,
    battery: String,
    processor: String,
    description: { type: String, maxlength: 2000 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Mobile', mobileSchema);
