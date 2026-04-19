import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import Customer from '../models/Customer.js'
import authMiddleware from '../middleware/auth.js'
import { sendWelcomeEmail } from '../utils/email.js'

const router = express.Router()

// ── Customer JWT middleware ─────────────────────────────
export function customerAuth(req, res, next) {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'يجب تسجيل الدخول' })
  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET)
    if (decoded.role !== 'customer') return res.status(403).json({ error: 'غير مصرح' })
    req.customer = decoded
    next()
  } catch {
    return res.status(401).json({ error: 'جلسة منتهية، الرجاء تسجيل الدخول مجدداً' })
  }
}

function signToken(customer) {
  return jwt.sign(
    { id: customer._id, email: customer.email, name: customer.name, role: 'customer' },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  )
}

// POST /api/customers/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, city, source } = req.body
    if (!name?.trim())       return res.status(400).json({ error: 'الاسم مطلوب' })
    if (!email?.trim())      return res.status(400).json({ error: 'البريد الإلكتروني مطلوب' })
    if (!password)           return res.status(400).json({ error: 'كلمة المرور مطلوبة' })
    if (password.length < 6) return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' })

    const exists = await Customer.findOne({ email: email.toLowerCase().trim() })
    if (exists) return res.status(409).json({ error: 'هذا البريد الإلكتروني مسجل مسبقاً' })

    const customer = new Customer({
      name: name.trim(), email: email.toLowerCase().trim(), password,
      phone: phone?.trim() || '', city: city?.trim() || '',
      source: source || 'web',
    })
    await customer.save()
    const token = signToken(customer)
    sendWelcomeEmail({ to: customer.email, name: customer.name }).catch(() => {})
    res.status(201).json({ token, customer: customer.toSafeObject() })
  } catch (err) { res.status(400).json({ error: err.message }) }
})

// POST /api/customers/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'البريد وكلمة المرور مطلوبان' })
    const customer = await Customer.findOne({ email: email.toLowerCase().trim() })
    if (!customer) return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' })
    if (!customer.isActive) return res.status(403).json({ error: 'الحساب موقوف' })
    const valid = await customer.comparePassword(password)
    if (!valid) return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' })
    customer.lastActiveAt = new Date()
    await customer.save()
    const token = signToken(customer)
    res.json({ token, customer: customer.toSafeObject() })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// GET /api/customers/me
router.get('/me', customerAuth, async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id).select('-password')
    if (!customer) return res.status(404).json({ error: 'المستخدم غير موجود' })
    res.json(customer)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// PUT /api/customers/me — update name, phone, city
router.put('/me', customerAuth, async (req, res) => {
  try {
    const { name, phone, city } = req.body
    const customer = await Customer.findById(req.customer.id)
    if (!customer) return res.status(404).json({ error: 'المستخدم غير موجود' })
    if (name?.trim())  customer.name  = name.trim()
    if (phone !== undefined) customer.phone = phone.trim()
    if (city  !== undefined) customer.city  = city.trim()
    await customer.save()
    res.json(customer.toSafeObject())
  } catch (err) { res.status(400).json({ error: err.message }) }
})

// PUT /api/customers/me/password — change password
router.put('/me/password', customerAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword) return res.status(400).json({ error: 'كلا الحقلين مطلوبان' })
    if (newPassword.length < 6) return res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل' })
    const customer = await Customer.findById(req.customer.id)
    if (!customer) return res.status(404).json({ error: 'المستخدم غير موجود' })
    const valid = await customer.comparePassword(currentPassword)
    if (!valid) return res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة' })
    customer.password = newPassword // will be hashed by pre-save hook
    await customer.save()
    res.json({ success: true })
  } catch (err) { res.status(400).json({ error: err.message }) }
})

// ── Admin ───────────────────────────────────────────────

router.get('/admin/all', authMiddleware, async (req, res) => {
  try {
    const customers = await Customer.find().select('-password').sort({ createdAt: -1 })
    res.json(customers)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.patch('/admin/:id/tag', authMiddleware, async (req, res) => {
  try {
    const { tag } = req.body
    const customer = await Customer.findByIdAndUpdate(
      req.params.id, { $addToSet: { tags: tag } }, { new: true }
    ).select('-password')
    res.json(customer)
  } catch (err) { res.status(400).json({ error: err.message }) }
})

router.delete('/admin/:id', authMiddleware, async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router