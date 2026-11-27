import { Router } from 'express'
import Offer from '../models/Offer.js'
import Product from '../models/Product.js'
import { protect } from '../middleware/auth.js'
const router=Router()
router.post('/',protect,async(req,res,next)=>{
  try {
    const {productId,amount,message=''}=req.body
    const product=await Product.findOne({_id:productId,status:'active'})
    if(!product)return res.status(404).json({message:'Active product not found'})
    if(product.seller.toString()===req.user._id.toString())return res.status(400).json({message:'You cannot make an offer on your own listing'})
    if(Number(amount)<=0 || Number(amount)>=product.price)return res.status(400).json({message:'Offer must be greater than zero and below asking price'})
    const offer=await Offer.create({product:product._id,buyer:req.user._id,seller:product.seller,amount:Number(amount),message})
    res.status(201).json(offer)
  }catch(e){next(e)}
})
router.get('/mine',protect,async(req,res,next)=>{try{res.json(await Offer.find({$or:[{buyer:req.user._id},{seller:req.user._id}]}).populate('product','title price').sort({createdAt:-1}))}catch(e){next(e)}})
router.patch('/:id/respond',protect,async(req,res,next)=>{
  try {
    const {status,counterAmount}=req.body
    if(!['accepted','rejected','countered'].includes(status))return res.status(400).json({message:'Invalid response'})
    const offer=await Offer.findOne({_id:req.params.id,seller:req.user._id})
    if(!offer)return res.status(404).json({message:'Offer not found'})
    offer.status=status
    if(status==='countered'){if(!counterAmount||Number(counterAmount)<=0)return res.status(400).json({message:'A valid counter amount is required'});offer.counterAmount=Number(counterAmount)}
    await offer.save();res.json(offer)
  }catch(e){next(e)}
})
export default router
