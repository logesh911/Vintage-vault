import { Router } from 'express'
import Conversation from '../models/Conversation.js'
import Message from '../models/Message.js'
import Product from '../models/Product.js'
import { protect } from '../middleware/auth.js'
const router=Router()

router.get('/unread-count', protect, async (req, res, next) => {
  try {
    const conversations = await Conversation.distinct(
      '_id',
      { participants: req.user._id }
    )

    const count = await Message.countDocuments({
      conversation: { $in: conversations },
      sender: { $ne: req.user._id },
      readAt: null
    })

    res.json({ count })
  } catch (error) {
    next(error)
  }
})

router.post('/conversations',protect,async(req,res,next)=>{
  try {
    const {productId}=req.body
    const product=await Product.findById(productId)
    if(!product)return res.status(404).json({message:'Product not found'})
      console.log('Buyer ID:', req.user._id.toString())
console.log('Product Seller ID:', product.seller.toString())      
    if(product.seller.toString()===req.user._id.toString())return res.status(400).json({message:'Cannot start a conversation with yourself'})
    let conversation=await Conversation.findOne({product:product._id,participants:{$all:[req.user._id,product.seller],$size:2}})
    if(!conversation)conversation=await Conversation.create({product:product._id,participants:[req.user._id,product.seller]})
    res.status(200).json(conversation)
  }catch(e){next(e)}
})


router.get('/conversations', protect, async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id
    })
      .populate('participants', 'name avatar')
      .populate('product', 'title images')
      .sort({ lastMessageAt: -1 })

    console.log('INBOX USER:', req.user._id.toString())

    console.log('INBOX CONVERSATIONS:',
      conversations.map(c => ({
        conversationId: c._id.toString(),
        participants: c.participants.map(p => ({
          id: p._id.toString(),
          name: p.name
        })),
        product: c.product?.title
      }))
    )

    res.json(conversations)
  } catch (error) {
    next(error)
  }
})


router.get('/:conversationId',protect,async(req,res,next)=>{
  try {
    const conversation=await Conversation.findOne({_id:req.params.conversationId,participants:req.user._id})
    if(!conversation)return res.status(404).json({message:'Conversation not found'})
    res.json(await Message.find({conversation:conversation._id}).populate('sender','name avatar').sort({createdAt:1}).limit(200))
  }catch(e){next(e)}
})
router.post('/:conversationId',protect,async(req,res,next)=>{
  try {
    const conversation=await Conversation.findOne({_id:req.params.conversationId,participants:req.user._id})
    if(!conversation)return res.status(404).json({message:'Conversation not found'})
    const body=String(req.body.body||'').trim()
    if(!body)return res.status(400).json({message:'Message cannot be empty'})
    const message=await Message.create({conversation:conversation._id,sender:req.user._id,body})

    console.log('MESSAGE SAVED:', {
  conversationId: conversation._id.toString(),
  senderId: req.user._id.toString(),
  body: message.body
})

    conversation.lastMessageAt=new Date();await conversation.save()
    const populated=await message.populate('sender','name avatar')
    req.app.get('io')?.to(`conversation:${conversation._id}`).emit('message:new',populated)
    res.status(201).json(populated)
  }catch(e){next(e)}
})
export default router
