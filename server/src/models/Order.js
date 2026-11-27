
import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    title: String,
    image: String,
    unitPrice: Number,
    quantity: Number
  }],

  shippingAddress: {
    name: String,
    phone: String,
    line1: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'India' }
  },

  subtotal: { type: Number, required: true, min: 0 },
  shippingFee: { type: Number, default: 0 },
  total: { type: Number, required: true, min: 0 },

  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },

  paymentMethod: {
    type: String,
    enum: ['later', 'cod'],
    default: 'later'
  },

  status: {
    type: String,
    enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'],
    default: 'placed'
  }
}, { timestamps: true })

export default mongoose.model('Order', orderSchema)
