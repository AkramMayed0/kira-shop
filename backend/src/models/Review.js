import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  productId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product',  required: true, index: true },
  customerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  customerEmail: { type: String, default: '' },
  name:          { type: String, required: true, trim: true, maxlength: 60 },
  rating:        { type: Number, required: true, min: 1, max: 5 },
  comment:       { type: String, required: true, trim: true, maxlength: 500 },
  verified:      { type: Boolean, default: true }
}, { timestamps: true })

// One review per customer per product
reviewSchema.index({ productId: 1, customerId: 1 }, { unique: true })

export default mongoose.model('Review', reviewSchema)