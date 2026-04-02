import express from 'express'
import Product from '../models/Product.js'
import authMiddleware from '../middleware/auth.js'

const router = express.Router()

// ─── PUBLIC ───────────────────────────────────────────────

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category } = req.query
    const filter = { visible: true }
    if (category && category !== 'all') filter.category = category
    const products = await Product.find(filter).sort({ order: 1, createdAt: -1 })
    res.json(products)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ─── ADMIN ────────────────────────────────────────────────

// GET /api/products/admin/all  ← must be before /:id or Express treats 'admin' as an id
router.get('/admin/all', authMiddleware, async (req, res) => {
  try {
    const products = await Product.find().sort({ order: 1, createdAt: -1 })
    res.json(products)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ error: 'Product not found' })
    res.json(product)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/products
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, type, category, price, description, badge, badgeType, emoji, bgGradient, visible, order, image } = req.body
    const product = new Product({
      name, type, category,
      price: Number(price),
      description, badge, badgeType, emoji, bgGradient,
      image: image || '',
      visible: visible !== false && visible !== 'false',
      order: Number(order) || 0
    })
    await product.save()
    res.status(201).json(product)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// PUT /api/products/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ error: 'Product not found' })

    const fields = ['name', 'type', 'category', 'price', 'description', 'badge', 'badgeType', 'emoji', 'bgGradient', 'visible', 'order', 'image']
    fields.forEach(f => {
      if (req.body[f] !== undefined) {
        if (f === 'price' || f === 'order') product[f] = Number(req.body[f])
        else if (f === 'visible') product[f] = req.body[f] !== false && req.body[f] !== 'false'
        else product[f] = req.body[f]
      }
    })

    await product.save()
    res.json(product)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// PATCH /api/products/:id/toggle
router.patch('/:id/toggle', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ error: 'Product not found' })
    product.visible = !product.visible
    await product.save()
    res.json({ id: product._id, visible: product.visible })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/products/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ error: 'Product not found' })
    await product.deleteOne()
    res.json({ message: 'Product deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router