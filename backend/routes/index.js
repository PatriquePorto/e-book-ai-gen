var express = require('express');
const mongoose = require('mongoose');
const userModel = require('../models/userModel');
var router = express.Router();
let bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/* GET home page. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Express' });
});

router.get('/health', function (req, res) {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];

  res.json({
    success: true,
    service: 'EbookFlow API',
    database: states[mongoose.connection.readyState] || 'unknown',
  });
});

router.post('/signUp', async (req, res) => {
  try {
    let { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        msg: 'Please provide all the required details!',
      });
    }

    let emailUser = await userModel.findOne({
      email: email.trim().toLowerCase(),
    });
    if (emailUser) {
      return res.status(409).json({
        success: false,
        msg: 'Email already exists!',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    let newUser = await userModel.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hash,
    });

    let token = jwt.sign({ id: newUser._id }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return res.status(201).json({
      success: true,
      msg: 'User created successfully!',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, msg: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {

    let { email, password } = req.body;

    if (!email || !password) {
      return res.json({
        success: false,
        msg: 'Please provide all the required details!',
      });
    }

    let user = await userModel.findOne({ email: email.trim().toLowerCase() }).select('+password');  
    if (!user) {
      return res.json({
        success: false,
        msg: 'Invalid email or password!',
      });
    }

    bcrypt.compare(password, user.password, function (err, isMatch) {
      if (err) {
        return res.json({
          success: false,
          msg: 'Error comparing passwords!',
        });
      }

      if (!isMatch) {
        return res.json({
          success: false,
          msg: 'Invalid email or password!',
        });
      }

      let token = jwt.sign({ id: user._id, name: user.name, email: user.email }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
      });

      return res.json({
        success: true,
        msg: 'Login successful!',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      });
    });
  } catch (error) {
    return res.status(500).json({ success: false, msg: error.message });
  }
});

module.exports = router;
