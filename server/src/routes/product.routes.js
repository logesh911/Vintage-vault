
import { Router } from 'express'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import Product from '../models/Product.js'
import { protect } from '../middleware/auth.js'

const router = Router()

const uploadDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../uploads'
)

fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    cb(null, `product-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return cb(new Error('Only JPG, PNG and WEBP images are allowed'))
    }
    cb(null, true)
  }
})

const productFields = [
  'title', 'description', 'category', 'price',
  'condition', 'year', 'brand', 'images'
]

function safeProductData(body) {
  const data = {}

  for (const field of productFields) {
    if (body[field] !== undefined) data[field] = body[field]
  }

  return data
}

// Get all active marketplace products
router.get('/', async (req, res, next) => {
  try {
    const {
      q, category, condition, minPrice, maxPrice,
      sort = 'newest', page = 1, limit = 12
    } = req.query

    const filter = { status: 'active' }

    if (category) filter.category = category
    if (condition) filter.condition = condition

    if (minPrice || maxPrice) {
      filter.price = {
        $gte: Number(minPrice) || 0,
        ...(maxPrice ? { $lte: Number(maxPrice) } : {})
      }
    }

    if (q) filter.$text = { $search: q }

    const sortBy = sort === 'price-low'
      ? { price: 1 }
      : sort === 'price-high'
        ? { price: -1 }
        : { createdAt: -1 }

    const currentPage = Math.max(1, Number(page) || 1)
    const currentLimit = Math.min(Math.max(1, Number(limit) || 12), 50)

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('seller', 'name avatar')
        .sort(sortBy)
        .skip((currentPage - 1) * currentLimit)
        .limit(currentLimit),
      Product.countDocuments(filter)
    ])

    res.json({
      items,
      total,
      page: currentPage,
      pages: Math.ceil(total / currentLimit)
    })
  } catch (error) {
    next(error)
  }
})

// IMPORTANT: Keep /mine before /:id
router.get('/mine', protect, async (req, res, next) => {
  try {
    const products = await Product.find({
      seller: req.user._id,
      status: { $ne: 'removed' }
    }).sort({ createdAt: -1 })

    res.json(products)
  } catch (error) {
    next(error)
  }
})

// Upload product image

router.post(
  '/upload-images',
  protect,
  upload.array('images', 3),
  async (req, res, next) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          message: 'Please select at least one image'
        })
      }

      const images = req.files.map(file => ({
        url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
        publicId: ''
      }))

      res.status(201).json({ images })
    } catch (error) {
      next(error)
    }
  }
)


// Get one product
router.get('/:id', async (req, res, next) => {
  try {
    const item = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('seller', 'name avatar')

    if (!item || item.status === 'removed') {
      return res.status(404).json({ message: 'Product not found' })
    }

    res.json(item)
  } catch (error) {
    next(error)
  }
})

// Create product
router.post('/', protect, async (req, res, next) => {
  try {
    const data = safeProductData(req.body)

    if (!data.title || !data.description ||
        !data.category || data.price === undefined ||
        !data.condition || !Array.isArray(data.images) ||
        !data.images[0]?.url) {
      return res.status(400).json({
        message: 'Complete all required product details and upload an image'
      })
    }

    const item = await Product.create({
      ...data,
      seller: req.user._id
    })

    res.status(201).json(item)
  } catch (error) {
    next(error)
  }
})

// Edit own product
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const data = safeProductData(req.body)

    const item = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        seller: req.user._id,
        status: { $ne: 'removed' }
      },
      data,
      { new: true, runValidators: true }
    )

    if (!item) {
      return res.status(404).json({
        message: 'Product not found or you do not own this listing'
      })
    }

    res.json(item)
  } catch (error) {
    next(error)
  }
})

// Soft-delete own product
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const item = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        seller: req.user._id,
        status: { $ne: 'removed' }
      },
      { status: 'removed' },
      { new: true }
    )

    if (!item) {
      return res.status(404).json({
        message: 'Product not found or you do not own this listing'
      })
    }

    res.json({ message: 'Listing removed successfully' })
  } catch (error) {
    next(error)
  }
})

export default router
