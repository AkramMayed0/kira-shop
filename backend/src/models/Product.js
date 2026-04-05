import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['tshirt', 'hoodie', 'case', 'boots', 'art', 'gift']
  },
  price: { type: Number, required: true, min: 0 },
  description: { type: String, default: '', trim: true },
  badge: { type: String, default: '' },
  badgeType: { type: String, default: '', enum: ['', 'art', 'sale'] },
  image: { type: String, default: '' },
  emoji: { type: String, default: '🛍️' },
  bgGradient: { type: String, default: 'linear-gradient(135deg,#0d2e2c,#1a4a47)' },
  visible: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true })

export default mongoose.model('Product', productSchema)