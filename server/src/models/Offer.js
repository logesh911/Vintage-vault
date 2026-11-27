import mongoose from 'mongoose'
const offerSchema = new mongoose.Schema({
  product:{type:mongoose.Schema.Types.ObjectId,ref:'Product',required:true},
  buyer:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  seller:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  amount:{type:Number,required:true,min:1},
  message:{type:String,maxlength:500,default:''},
  status:{type:String,enum:['pending','accepted','rejected','countered','withdrawn'],default:'pending'},
  counterAmount:{type:Number,min:1}
},{timestamps:true})
export default mongoose.model('Offer',offerSchema)
