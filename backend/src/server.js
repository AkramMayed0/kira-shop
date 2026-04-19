import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import productRoutes  from './routes/products.js'
import authRoutes     from './routes/auth.js'
import settingsRoutes from './routes/settings.js'
import reviewRoutes   from './routes/reviews.js'
import customerRoutes from './routes/customers.js'

dotenv.config()

const app = express()

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/products',  productRoutes)
app.use('/api/auth',      authRoutes)
app.use('/api/settings',  settingsRoutes)
app.use('/api/reviews',   reviewRoutes)
app.use('/api/customers', customerRoutes)

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    const PORT = process.env.PORT || 5000
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`)
      console.log(`👤 Admin: ${process.env.ADMIN_USERNAME}`)
    })
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message)
    process.exit(1)
  })