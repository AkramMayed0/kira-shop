import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const customerSchema = new mongoose.Schema({
  // ── Core identity ──────────────────────────────────────
  name:     { type: String, required: true, trim: true, maxlength: 80 },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },

  // ── CRM fields (ready for external API sync) ──────────
  phone:    { type: String, default: '', trim: true },
  city:     { type: String, default: '', trim: true },
  country:  { type: String, default: 'YE', trim: true },

  // ── Engagement tracking ────────────────────────────────
  reviewCount:    { type: Number, default: 0 },
  totalOrders:    { type: Number, default: 0 },     // increment when you add orders system
  lastActiveAt:   { type: Date,   default: Date.now },

  // ── Status ────────────────────────────────────────────
  isVerified:     { type: Boolean, default: false }, // for email verification (future)
  isActive:       { type: Boolean, default: true  },

  // ── CRM sync ──────────────────────────────────────────
  crmId:          { type: String,  default: '' },    // external CRM record ID
  crmSyncedAt:    { type: Date,    default: null  },
  tags:           [{ type: String }],                // e.g. ['loyal', 'vip', 'first-order']

  // ── Source tracking ───────────────────────────────────
  source:         { type: String, default: 'web', enum: ['web', 'instagram', 'whatsapp', 'referral'] },
}, { timestamps: true })

// Hash password before save
customerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// Password comparison method
customerSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password)
}

// Never return password in JSON
customerSchema.methods.toSafeObject = function () {
  const obj = this.toObject()
  delete obj.password
  return obj
}

export default mongoose.model('Customer', customerSchema)
