const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

router.post('/register',
  body('name').isString().isLength({min:2}),
  body('email').isEmail(),
  body('password').isLength({min:6}),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if(exists) return res.status(400).send('Email already in use');
    const user = await User.create({ name, email, password });
    res.status(201).json({ id: user._id, email: user.email });
  }
);

router.post('/login',
  body('email').isEmail(),
  body('password').exists(),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if(!user) return res.status(401).send('Invalid credentials');
    const ok = await user.compare(password);
    if(!ok) return res.status(401).send('Invalid credentials');
    const token = jwt.sign({ sub: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  }
);

module.exports = router;
