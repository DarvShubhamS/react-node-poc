const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });
const Tour = require('../models/Tour');

const MOCK = [
  { name:"Himalayan Escape", price:12999, days:5, rating:4.7, image:"", summary:"Trek the scenic Himalayas with local guides." },
  { name:"Goa Beaches", price:9999, days:4, rating:4.5, image:"", summary:"Sun, sand, and seafood along the Arabian Sea." },
  { name:"Jaipur Heritage", price:8999, days:3, rating:4.6, image:"", summary:"Explore forts, palaces, and vibrant bazaars." },
  { name:"Kerala Backwaters", price:13999, days:5, rating:4.8, image:"", summary:"Serene houseboat cruises and lush greenery." }
];

(async()=>{
  try{
    if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL missing');
    await mongoose.connect(process.env.DATABASE_URL);
    await Tour.deleteMany({});
    await Tour.insertMany(MOCK);
    console.log('✅ Seeded tours:', MOCK.length);
    process.exit(0);
  }catch(err){
    console.error('Seed error:', err);
    process.exit(1);
  }
})();
