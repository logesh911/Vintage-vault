
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'

import authRoutes from './routes/auth.routes.js'
import productRoutes from './routes/product.routes.js'
import orderRoutes from './routes/order.routes.js'
import offerRoutes from './routes/offer.routes.js'
import messageRoutes from './routes/message.routes.js'

const app = express()

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.resolve(currentDir, '../uploads')

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}))

app.use(express.json({ limit: '2mb' }))

// Serve uploaded product images
app.use('/uploads', express.static(uploadsDir))

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Vintage Vault API'
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/offers', offerRoutes)
app.use('/api/messages', messageRoutes)

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' })
})

app.use((err, req, res, next) => {
  console.error(err)

  res.status(err.status || 500).json({
    message: err.message || 'Server error'
  })
})

export default app
