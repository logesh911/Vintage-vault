import mongoose from 'mongoose'
const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true,maxlength:80},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  password:{type:String,required:true,select:false},
  role:{type:String,enum:['buyer','seller','admin'],default:'buyer'},
  avatar:{type:String,default:''},
  phone:{type:String,default:''},
  addresses:[{label:String,line1:String,city:String,state:String,postalCode:String,isDefault:Boolean}]
},{timestamps:true})
export default mongoose.model('User',userSchema)
