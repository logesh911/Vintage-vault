import { Router } from 'express'
import Product from '../models/Product.js'
import { protect } from '../middleware/auth.js'
const router=Router()
router.get('/',async(req,res,next)=>{
  try {
    const {q,category,condition,minPrice,maxPrice,sort='newest',page=1,limit=12}=req.query
    const filter={status:'active'}
    if(category) filter.category=category
    if(condition) filter.condition=condition
    if(minPrice || maxPrice) filter.price={$gte:Number(minPrice)||0,...(maxPrice?{$lte:Number(maxPrice)}:{})}
    if(q) filter.$text={$search:q}
    const sortBy=sort==='price-low'?{price:1}:sort==='price-high'?{price:-1}:{createdAt:-1}
    const [items,total]=await Promise.all([Product.find(filter).populate('seller','name avatar').sort(sortBy).skip((Number(page)-1)*Number(limit)).limit(Math.min(Number(limit),50)),Product.countDocuments(filter)])
    res.json({items,total,page:Number(page),pages:Math.ceil(total/Number(limit))})
  }catch(e){next(e)}
})
router.get('/:id',async(req,res,next)=>{
  try {const item=await Product.findByIdAndUpdate(req.params.id,{$inc:{views:1}},{new:true}).populate('seller','name avatar');if(!item)return res.status(404).json({message:'Product not found'});res.json(item)}catch(e){next(e)}
})
router.post('/',protect,async(req,res,next)=>{
  try {const item=await Product.create({...req.body,seller:req.user._id});res.status(201).json(item)}catch(e){next(e)}
})
router.patch('/:id',protect,async(req,res,next)=>{
  try {const item=await Product.findOneAndUpdate({_id:req.params.id,seller:req.user._id},req.body,{new:true,runValidators:true});if(!item)return res.status(404).json({message:'Product not found or not yours'});res.json(item)}catch(e){next(e)}
})
router.delete('/:id',protect,async(req,res,next)=>{
  try {const item=await Product.findOneAndUpdate({_id:req.params.id,seller:req.user._id},{status:'removed'},{new:true});if(!item)return res.status(404).json({message:'Product not found or not yours'});res.json({message:'Listing removed'})}catch(e){next(e)}
})
export default router
