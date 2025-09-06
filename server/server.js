const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const morgan = require('morgan');
const path = require('path');

dotenv.config({ path: './config.env' });
const PORT = process.env.PORT || 3001;
const ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const MONGO = process.env.DATABASE_URL;
console.log(process.env)
const app = express();
app.use(cors({ origin: [ORIGIN], credentials: true }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/health', (req,res)=> res.json({ ok:true, node:process.version, ts:Date.now() }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/tours', require('./routes/tours'));

async function start(){
  if(MONGO){
    await mongoose.connect(MONGO);
    console.log('✅ Mongo connected');
  } else {
    console.log('⚠️ No DATABASE_URL provided — API runs without DB (DB routes will 500)');
  }
  app.listen(PORT, ()=> console.log(`API on http://localhost:${PORT}`));
}

start().catch(err => { console.error('Startup error:', err); process.exit(1); });
