const express = require("express");
const path = require("path");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "CHANGE_ME_IN_PRODUCTION";

const dataDir = path.join(__dirname, "data");
const productsFile = path.join(dataDir, "products.json");
const enquiriesFile = path.join(dataDir, "enquiries.json");
fs.mkdirSync(dataDir, { recursive: true });

function ensureFile(file, initial) {
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(initial, null, 2));
}
ensureFile(productsFile, [
  {id: 1, name:"Gold Jewellery", category:"Gold", description:"Gold jewellery collection. Contact the showroom for current designs and pricing.", image:"https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80"},
  {id: 2, name:"Diamond Jewellery", category:"Diamond", description:"Diamond jewellery enquiries and showroom assistance available.", image:"https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80"},
  {id: 3, name:"Silver Jewellery", category:"Silver", description:"Silver jewellery enquiries and current availability at the showroom.", image:"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80"},
  {id: 4, name:"Bracelets", category:"Bracelets", description:"Ask the showroom about current bracelet designs and availability.", image:"https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=80"}
]);
ensureFile(enquiriesFile, []);

app.use(express.json({limit:"1mb"}));
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname, "public")));

function read(file){ return JSON.parse(fs.readFileSync(file, "utf8")); }
function write(file,data){ fs.writeFileSync(file, JSON.stringify(data,null,2)); }

function auth(req,res,next){
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if(!token) return res.status(401).json({error:"Authentication required"});
  try { req.admin = jwt.verify(token, JWT_SECRET); next(); }
  catch(e){ return res.status(401).json({error:"Invalid or expired token"}); }
}

app.get("/api/business", (req,res)=>res.json({
  name:"A V Jewellers",
  established:1990,
  address:"Shop No 570, Near Hanuman Mandir, Opposite Shoe World, Sachapir Street, Camp, Pune, Maharashtra 411001, India",
  phone:"+91 20 2634 0873",
  email:"a.v.jewls@gmail.com",
  hours:{
    Monday:"10:30 AM – 8:30 PM", Tuesday:"10:30 AM – 8:30 PM",
    Wednesday:"10:30 AM – 8:30 PM", Thursday:"10:30 AM – 8:30 PM",
    Friday:"10:30 AM – 8:30 PM", Saturday:"10:30 AM – 8:30 PM", Sunday:"Closed"
  },
  rating:{value:4.0, count:74, source:"Justdial listing"},
  mapQuery:"A V Jewellers, 564/570 Sachapir Street, Camp, Pune 411001"
}));

app.get("/api/products",(req,res)=>{
  const products = read(productsFile);
  const category = (req.query.category || "").toLowerCase();
  res.json(category ? products.filter(p=>p.category.toLowerCase()===category) : products);
});

app.post("/api/enquiries",(req,res)=>{
  const {name,email,phone,message,product} = req.body;
  if(!name || !message) return res.status(400).json({error:"Name and message are required"});
  const list = read(enquiriesFile);
  const item = {
    id: Date.now(),
    name: String(name).slice(0,100),
    email: String(email||"").slice(0,150),
    phone: String(phone||"").slice(0,40),
    product: String(product||"").slice(0,120),
    message: String(message).slice(0,2000),
    createdAt: new Date().toISOString()
  };
  list.push(item); write(enquiriesFile,list);
  res.status(201).json({message:"Enquiry received. The showroom can contact you using the details provided."});
});

app.post("/api/admin/login",(req,res)=>{
  const {email,password} = req.body;
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "change-this-password";
  if(email !== adminEmail || password !== adminPassword)
    return res.status(401).json({error:"Invalid credentials"});
  const token = jwt.sign({email,role:"admin"},JWT_SECRET,{expiresIn:"8h"});
  res.json({token});
});

app.get("/api/admin/enquiries",auth,(req,res)=>res.json(read(enquiriesFile).reverse()));

app.get("/api/admin/products",auth,(req,res)=>res.json(read(productsFile)));

app.post("/api/admin/products",auth,(req,res)=>{
  const list = read(productsFile);
  const item = {id:Date.now(), name:req.body.name, category:req.body.category||"Other",
    description:req.body.description||"", image:req.body.image||""};
  if(!item.name) return res.status(400).json({error:"Product name required"});
  list.push(item); write(productsFile,list); res.status(201).json(item);
});

app.put("/api/admin/products/:id",auth,(req,res)=>{
  const list=read(productsFile); const id=Number(req.params.id);
  const i=list.findIndex(p=>p.id===id);
  if(i<0) return res.status(404).json({error:"Product not found"});
  list[i]={...list[i],...req.body,id}; write(productsFile,list); res.json(list[i]);
});

app.delete("/api/admin/products/:id",auth,(req,res)=>{
  const list=read(productsFile); const id=Number(req.params.id);
  const next=list.filter(p=>p.id!==id);
  if(next.length===list.length) return res.status(404).json({error:"Product not found"});
  write(productsFile,next); res.json({message:"Deleted"});
});

app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`A V Jewellers website running at http://localhost:${PORT}`));
