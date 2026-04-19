import express from 'express'
import Review from '../models/Review.js'
import Product from '../models/Product.js'
import Customer from '../models/Customer.js'
import authMiddleware from '../middleware/auth.js'
import { customerAuth } from './customers.js'
import { sendReviewConfirmEmail } from '../utils/email.js'

const router = express.Router()

// ── STATIC ROUTES FIRST ──────────────────────────────────

router.get('/featured', async (req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 }).limit(30)
    const productIds = [...new Set(reviews.map(r => r.productId.toString()))]
    const products   = await Product.find({ _id: { $in: productIds } }, 'name category')
    const productMap = {}
    products.forEach(p => { productMap[p._id.toString()] = { name: p.name, category: p.category } })
    const enriched = reviews.map(r => ({
      ...r.toObject(),
      productName:     productMap[r.productId.toString()]?.name     || '',
      productCategory: productMap[r.productId.toString()]?.category || ''
    }))
    res.json(enriched)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.get('/all-admin', authMiddleware, async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 })
    const productIds = [...new Set(reviews.map(r => r.productId.toString()))]
    const products   = await Product.find({ _id: { $in: productIds } }, 'name')
    const productMap = {}
    products.forEach(p => { productMap[p._id.toString()] = p.name })
    const enriched = reviews.map(r => ({
      ...r.toObject(),
      productName: productMap[r.productId.toString()] || ''
    }))
    res.json(enriched)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// ── PARAM ROUTES ─────────────────────────────────────────

router.get('/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId })
      .sort({ createdAt: -1 })
    res.json(reviews)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// POST — requires customer to be logged in
router.post('/:productId', customerAuth, async (req, res) => {
  try {
    const { rating, comment } = req.body
    if (!rating)          return res.status(400).json({ error: 'التقييم مطلوب' })
    if (!comment?.trim()) return res.status(400).json({ error: 'التعليق مطلوب' })

    // One review per customer per product
    const existing = await Review.findOne({
      productId:  req.params.productId,
      customerId: req.customer.id
    })
    if (existing) return res.status(409).json({ error: 'لقد قيّمت هذا المنتج مسبقاً' })

    const review = new Review({
      productId:     req.params.productId,
      customerId:    req.customer.id,
      customerEmail: req.customer.email,
      name:          req.customer.name,
      rating:        Math.min(5, Math.max(1, Number(rating))),
      comment:       String(comment).trim().slice(0, 500)
    })
    await review.save()

    // ── Increment reviewCount on the customer ──────────
    await Customer.findByIdAndUpdate(req.customer.id, { $inc: { reviewCount: 1 } })

    const product = await Product.findById(req.params.productId, 'name').catch(() => null)
    sendReviewConfirmEmail({
      to: req.customer.email, name: req.customer.name,
      productName: product?.name || 'المنتج', rating: review.rating
    }).catch(() => {})

    res.status(201).json(review)
  } catch (err) { res.status(400).json({ error: err.message }) }
})

// DELETE — also decrements reviewCount
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
    if (review) {
      await Customer.findByIdAndUpdate(review.customerId, {
        $inc: { reviewCount: -1 }
      })
    }
    await Review.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router