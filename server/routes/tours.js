const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const Tour = require('../models/Tour');
const auth = require('../middleware/auth');

const router = express.Router();

// local uploads storage
const storage = multer.diskStorage({
  destination: (req,file,cb)=> cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req,file,cb)=> {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    cb(null, name);
  }
});
const upload = multer({ storage });

// GET /api/tours
router.get('/', async (req,res)=>{
  const tours = await Tour.find().sort({ createdAt: -1 }).lean();
  res.json(tours);
});

// POST /api/tours (protected)
router.post('/',
  auth,
  body('name').isString().trim().isLength({ min: 2 }),
  body('price').isNumeric(),
  body('days').isNumeric().custom(v => v >= 1),
  body('rating').optional().isNumeric().custom(v => v >= 0 && v <= 5),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){ return res.status(400).json({ errors: errors.array() }); }
    const tour = await Tour.create({ ...req.body, owner: req.user.sub });
    res.status(201).json(tour);
  }
);

// POST /api/tours/upload (protected) -> returns { url }
router.post('/upload', auth, upload.single('image'), async (req,res)=>{
  if(!req.file) return res.status(400).send('No file');
  const url = `/uploads/${req.file.filename}`;
  res.json({ url });
});

// GET /api/tours/:id
router.get('/:id', async (req,res)=>{
  const tour = await Tour.findById(req.params.id);
  if(!tour) return res.status(404).send('Not found');
  res.json(tour);
});

// DELETE /api/tours/:id (protected, owner-only)
router.delete('/:id', auth, async (req,res)=>{
  const tour = await Tour.findById(req.params.id);
  if(!tour) return res.status(404).send('Not found');
  if(String(tour.owner) !== String(req.user.sub)) return res.status(403).send('Forbidden');
  await tour.deleteOne();
  res.json({ ok:true });
});

module.exports = router;
