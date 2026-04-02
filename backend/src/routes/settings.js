import express from 'express'
import Settings from '../models/Settings.js'
import authMiddleware from '../middleware/auth.js'

const router = express.Router()

const KEYS = [
  'hero_tshirt', 'hero_hoodie', 'hero_case', 'hero_art',
  'cat_tshirt',  'cat_hoodie',  'cat_case',  'cat_art'
]

router.get('/', async (req, res) => {
  try {
    const docs = await Settings.find({ key: { $in: KEYS } })
    const result = {}
    KEYS.forEach(k => {
      const found = docs.find(d => d.key === k)
      result[k] = found?.value || ''
    })
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.put('/', authMiddleware, async (req, res) => {
  try {
    const updates = req.body
    for (const [key, value] of Object.entries(updates)) {
      if (KEYS.includes(key)) {
        await Settings.findOneAndUpdate({ key }, { value }, { upsert: true, new: true })
      }
    }
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router