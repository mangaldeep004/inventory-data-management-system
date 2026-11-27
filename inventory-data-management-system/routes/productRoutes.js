const express=require('express');
const mongoose=require('mongoose');
const Product=require('../models/product');
const router=express.Router();

function validId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function asyncHandler(fn) {
  return (req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
}

router.post('/',asyncHandler(async(req,res)=>{
  const product=await Product.create(req.body);
  res.status(201).json(product);
}));

router.get('/low-stock',asyncHandler(async(req,res)=>{
  const lowStockItems=await Product.find({$expr:{$lte:['$quantity','$reorderLevel']}}).sort({quantity:1});
  res.status(200).json({count:lowStockItems.length,lowStockItems});
}));

router.get('/summary',asyncHandler(async(req,res)=>{
  const summary=await Product.aggregate([
    {$group:{
      _id:'$category',
      totalItems:{$sum:1},
      totalQuantity:{$sum:'$quantity'},
      totalStockValue:{$sum:{$multiply:['$price','$quantity']}},
      avgPrice:{$avg:'$price'}
    }},
    {$sort:{_id:1}}
  ]);
  res.status(200).json({categories:summary.length,summary});
}));

router.get('/',asyncHandler(async(req,res)=>{
  const page=Math.max(parseInt(req.query.page,10)||1,1);
  const limit=Math.min(Math.max(parseInt(req.query.limit,10)||10,1),100);
  const filter={};

  if(req.query.category) filter.category=new RegExp('^'+req.query.category.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i');
  if(req.query.minPrice!==undefined||req.query.maxPrice!==undefined) {
    filter.price={};
    if(req.query.minPrice!==undefined) filter.price.$gte=Number(req.query.minPrice);
    if(req.query.maxPrice!==undefined) filter.price.$lte=Number(req.query.maxPrice);
  }
  if(req.query.search) {
    const search=req.query.search.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    filter.$or=[{name:new RegExp(search,'i')},{sku:new RegExp(search,'i')},{supplier:new RegExp(search,'i')}];
  }

  const allowedSortFields=['name','sku','category','price','quantity','createdAt'];
  const sortField=allowedSortFields.includes(req.query.sortBy)?req.query.sortBy:'createdAt';
  const sortOrder=req.query.order==='asc'?1:-1;
  const sort={[sortField]:sortOrder};
  const [products,total]=await Promise.all([
    Product.find(filter).sort(sort).skip((page-1)*limit).limit(limit),
    Product.countDocuments(filter)
  ]);

  res.status(200).json({
    total,
    page,
    totalPages:Math.ceil(total/limit),
    count:products.length,
    products
  });
}));

router.get('/:id',asyncHandler(async(req,res)=>{
  if(!validId(req.params.id)) return res.status(400).json({message:'Invalid product ID'});
  const product=await Product.findById(req.params.id);
  if(!product) return res.status(404).json({message:'Product not found'});
  res.status(200).json(product);
}));

router.put('/:id',asyncHandler(async(req,res)=>{
  if(!validId(req.params.id)) return res.status(400).json({message:'Invalid product ID'});
  const allowedFields=['name','sku','category','price','quantity','reorderLevel','supplier'];
  const updates={};
  for(const field of allowedFields) {
    if(Object.prototype.hasOwnProperty.call(req.body,field)) updates[field]=req.body[field];
  }
  const product=await Product.findByIdAndUpdate(req.params.id,updates,{new:true,runValidators:true});
  if(!product) return res.status(404).json({message:'Product not found'});
  res.status(200).json(product);
}));

router.patch('/:id/stock',asyncHandler(async(req,res)=>{
  if(!validId(req.params.id)) return res.status(400).json({message:'Invalid product ID'});
  const change=Number(req.body.change);
  if(!Number.isFinite(change)||!Number.isInteger(change)||change===0) {
    return res.status(400).json({message:'change must be a non-zero integer'});
  }
  const filter={_id:req.params.id};
  if(change<0) filter.quantity={$gte:Math.abs(change)};
  const product=await Product.findOneAndUpdate(filter,{$inc:{quantity:change}},{new:true,runValidators:true});
  if(!product) {
    const exists=await Product.exists({_id:req.params.id});
    if(!exists) return res.status(404).json({message:'Product not found'});
    return res.status(400).json({message:'Insufficient stock for this adjustment'});
  }
  res.status(200).json({message:'Stock updated',product});
}));

router.delete('/:id',asyncHandler(async(req,res)=>{
  if(!validId(req.params.id)) return res.status(400).json({message:'Invalid product ID'});
  const product=await Product.findByIdAndDelete(req.params.id);
  if(!product) return res.status(404).json({message:'Product not found'});
  res.status(200).json({message:'Product deleted',id:product._id});
}));

module.exports=router;
