import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'
const router = Router()
const makeToken = user => jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'})
router.post('/register',async(req,res,next)=>{
  try {
    const {name,email,password}=req.body
    if(!name || !email || !password || password.length<8) return res.status(400).json({message:'Name, valid email and password (8+ characters) are required'})
    if(await User.findOne({email})) return res.status(409).json({message:'Email is already registered'})
    const user=await User.create({name,email,password:await bcrypt.hash(password,12)})
    res.status(201).json({token:makeToken(user),user:{id:user._id,name:user.name,email:user.email,role:user.role}})
  } catch(e){next(e)}
})
router.post('/login',async(req,res,next)=>{
  try {
    const {email,password}=req.body
    const user=await User.findOne({email}).select('+password')
    if(!user || !await bcrypt.compare(password,user.password)) return res.status(401).json({message:'Incorrect email or password'})
    res.json({token:makeToken(user),user:{id:user._id,name:user.name,email:user.email,role:user.role}})
  } catch(e){next(e)}
})
router.get('/me',protect,(req,res)=>res.json({user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role,avatar:req.user.avatar}}))
export default router
