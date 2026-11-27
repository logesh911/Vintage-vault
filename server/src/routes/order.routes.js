import { Router } from 'express'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import { protect } from '../middleware/auth.js'
const router=Router()
router.post('/',protect,async(req,res,next)=>{
  try {
    const {items,shippingAddress,paymentMethod='later'}=req.body
    if(!Array.isArray(items)||!items.length||!shippingAddress?.name||!shippingAddress?.phone||!shippingAddress?.line1) return res.status(400).json({message:'Order items and complete shipping address are required'})
    const ids=items.map(i=>i.product)
    const products=await Product.find({_id:{$in:ids},status:'active'})
    if(products.length!==items.length) return res.status(400).json({message:'One or more products are unavailable'})
    const orderItems=items.map(line=>{const p=products.find(x=>x._id.toString()===line.product);return {product:p._id,seller:p.seller,title:p.title,unitPrice:p.price,quantity:Math.max(1,Math.min(10,Number(line.quantity)||1))}})
    const subtotal=orderItems.reduce((s,i)=>s+i.unitPrice*i.quantity,0)
    const order=await Order.create({buyer:req.user._id,items:orderItems,shippingAddress,subtotal,total:subtotal,paymentMethod})
    res.status(201).json(order)
  }catch(e){next(e)}
})
router.get('/mine',protect,async(req,res,next)=>{try{res.json(await Order.find({buyer:req.user._id}).sort({createdAt:-1}))}catch(e){next(e)}})
export default router
