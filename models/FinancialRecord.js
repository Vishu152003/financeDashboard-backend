const mongoose=require('mongoose')
const financialRecordSchema= new mongoose.Schema({
   amount:{type:Number, required:true},
   type:{type:String, enum: ['income','expense'], required:true},
   category:{type:String,required:true, trim:true},
  // use function reference not Date.now() to avoid same timestamp for all documents
   date:{type:Date,required:true, default:Date.now},
   notes:{type:String,  default: ''} ,
   isDeleted:{type:Boolean, default:false},
   createdBy:{type:mongoose.Schema.Types.ObjectId,ref:"user"},
},
   {timestamps:true}

)
financialRecordSchema.index({type:1,date:-1});
financialRecordSchema.index({category:1});

module.exports=mongoose.model('FinancialRecord', financialRecordSchema);