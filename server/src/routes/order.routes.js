
import { Router } from 'express'
import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import { protect } from '../middleware/auth.js'

const router = Router()

// PLACE ORDER
router.post('/', protect, async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod = 'later' } = req.body

    if (
      !Array.isArray(items) ||
      !items.length ||
      !shippingAddress?.name ||
      !shippingAddress?.phone ||
      !shippingAddress?.line1 ||
      !shippingAddress?.city ||
      !shippingAddress?.postalCode
    ) {
      return res.status(400).json({
        message: 'Complete order and delivery details are required'
      })
    }

    if (!['later', 'cod'].includes(paymentMethod)) {
      return res.status(400).json({
        message: 'Invalid payment method'
      })
    }

    const ids = items.map(item => String(item.product))

    if (ids.some(id => !mongoose.isValidObjectId(id))) {
      return res.status(400).json({
        message: 'Invalid product ID. Please refresh your marketplace and try again.'
      })
    }

    if (new Set(ids).size !== ids.length) {
      return res.status(400).json({
        message: 'Duplicate products are not allowed in order items'
      })
    }

    const products = await Product.find({
      _id: { $in: ids },
      status: 'active'
    })

    if (products.length !== items.length) {
      return res.status(400).json({
        message: 'One or more products are unavailable'
      })
    }

    const orderItems = items.map(line => {
      const product = products.find(
        p => p._id.toString() === String(line.product)
      )

      const quantity = Number(line.quantity)

      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        throw new Error('Product quantity must be between 1 and 10')
      }

      if (product.seller.toString() === req.user._id.toString()) {
        throw new Error('You cannot order your own product')
      }

      return {
        product: product._id,
        seller: product.seller,
        title: product.title,
        image: product.images?.[0]?.url || '',
        unitPrice: product.price,
        quantity
      }
    })

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    )

    const order = await Order.create({
      buyer: req.user._id,
      items: orderItems,
      shippingAddress,
      subtotal,
      total: subtotal,
      paymentMethod
    })

    res.status(201).json({
      message: 'Order placed successfully',
      order
    })
  } catch (error) {
    next(error)
  }
})

// GET CUSTOMER ORDER HISTORY
router.get('/mine', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({
      buyer: req.user._id
    }).sort({ createdAt: -1 })

    res.json(orders)
  } catch (error) {
    next(error)
  }
})

// GET SELLER ORDERS
router.get('/seller', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({
      'items.seller': req.user._id
    })
      .populate('buyer', 'name email')
      .sort({ createdAt: -1 })

    const result = orders.map(order => {
      const data = order.toObject()

      data.items = data.items.filter(
        item => item.seller?.toString() === req.user._id.toString()
      )

      return data
    })

    res.json(result)
  } catch (error) {
    next(error)
  }
})

export default router
