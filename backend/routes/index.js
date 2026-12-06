var express = require('express');
const mongoose = require('mongoose');
const userModel = require('../models/userModel');
var router = express.Router();
let bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { generateEbookDocument } = require('../services/ebookGenerator');
const { createAuthMiddleware } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const authenticate = createAuthMiddleware({ secret: JWT_SECRET });
const generationLimiter = createRateLimiter({
  windowMs: process.env.GENERATION_RATE_LIMIT_WINDOW_MS,
  max: process.env.GENERATION_RATE_LIMIT_MAX,
});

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

router.post('/generateEbook', authenticate, generationLimiter, async (req, res) => {
  const {
    description,
    language,
    numberOfChapters,
    writingStyle,
    theme,
    themeId,
    languageId,
  } = req.body || {};

  const chapters = Number(numberOfChapters);
  const requiredText = [description, language, writingStyle, theme];

  if (
    !requiredText.every(
      (value) => typeof value === 'string' && value.trim().length > 0,
    ) ||
    !Number.isInteger(chapters) ||
    chapters < 1 ||
    chapters > 20
  ) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_INPUT',
      msg: 'Please provide all the required fields!',
    });
  }

  const controller = new AbortController();
  const onClose = () => {
    if (!res.writableEnded) controller.abort();
  };

  res.on('close', onClose);

  try {
    const result = await generateEbookDocument({
      description: description.trim(),
      language,
      numberOfChapters: chapters,
      writingStyle,
      theme,
      themeId,
      languageId,
      signal: controller.signal,
    });

    if (res.writableEnded || res.destroyed) return;

    return res.json({
      success: true,
      msg: 'Ebook generated successfully!',
      response: result.html,
      title: result.title,
      meta: result.meta,
    });
  } catch (error) {
    if (res.writableEnded || res.destroyed) return;

    if (controller.signal.aborted || error?.name === 'AbortError' || error?.code === 'ABORTED') {
      return res.status(499).json({
        success: false,
        code: 'ABORTED',
        msg: 'Generation cancelled.',
      });
    }

    const status = error?.statusCode || 502;

    console.error('[generateEbook]', {
      code: error?.code,
      status,
      message: error?.message,
    });

    return res.status(status).json({
      success: false,
      code: error?.code || 'AI_GENERATION_FAILED',
      msg: 'Failed to generate ebook!',
      error: error?.message,
    });
  } finally {
    res.off('close', onClose);
  }
});

module.exports = router;
