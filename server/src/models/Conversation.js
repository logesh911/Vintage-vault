import mongoose from 'mongoose'
const conversationSchema = new mongoose.Schema({
  participants:[{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}],
  product:{type:mongoose.Schema.Types.ObjectId,ref:'Product'},
  lastMessageAt:{type:Date,default:Date.now}
},{timestamps:true})
conversationSchema.index({participants:1,product:1})
export default mongoose.model('Conversation',conversationSchema)
