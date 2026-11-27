import mongoose from 'mongoose'
const productSchema = new mongoose.Schema({
  title:{type:String,required:true,trim:true,maxlength:140},
  description:{type:String,required:true,maxlength:5000},
  category:{type:String,required:true,index:true},
  price:{type:Number,required:true,min:0},
  condition:{type:String,enum:['New','Excellent','Very good','Good','Fair','For parts'],required:true},
  year:{type:String,default:'Unknown'},
  brand:{type:String,default:''},
  images:[{url:String,publicId:String}],
  location:{city:String,state:String,country:{type:String,default:'India'}},
  seller:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
  status:{type:String,enum:['active','reserved','sold','removed'],default:'active',index:true},
  authenticityNotes:{type:String,default:''},
  views:{type:Number,default:0}
},{timestamps:true})
productSchema.index({title:'text',description:'text',brand:'text'})
export default mongoose.model('Product',productSchema)
