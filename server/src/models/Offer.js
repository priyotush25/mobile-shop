import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    discountPercent: { type: Number, required: true, min: 1, max: 90 },
    brand: { type: String, default: '', trim: true }, // empty = all brands
    endsAt: { type: Date, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Offer', offerSchema);
