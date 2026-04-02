import mongoose from 'mongoose'

// Stores the 4 category images for Hero + Categories sections
const settingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, default: '' } // base64 image string
}, { timestamps: true })

export default mongoose.model('Settings', settingsSchema)
