const jwt = require('jsonwebtoken')

const ALGORITHMS = ['HS256']

function sendError(res, status, code, message) {
  return res.status(status).json({
    success: false,
    code,
    msg: message,
  })
}

function createAuthMiddleware({
  secret = process.env.JWT_SECRET,
  algorithms = ALGORITHMS,
} = {}) {
  return function authenticate(req, res, next) {
    if (!secret) {
      return sendError(
        res,
        500,
        'AUTH_NOT_CONFIGURED',
        'Authentication is not configured.',
      )
    }

    const header = req.headers?.authorization
    const [scheme, token] =
      typeof header === 'string' ? header.split(' ') : []

    if (scheme !== 'Bearer' || !token) {
      return sendError(
        res,
        401,
        'AUTH_REQUIRED',
        'Authentication required.',
      )
    }

    let payload

    try {
      payload = jwt.verify(token, secret, { algorithms })
    } catch {
      return sendError(res, 401, 'AUTH_INVALID', 'Invalid or expired token.')
    }

    if (!payload?.id) {
      return sendError(res, 401, 'AUTH_INVALID', 'Invalid or expired token.')
    }

    req.user = {
      id: payload.id,
      name: payload.name,
      email: payload.email,
    }

    return next()
  }
}

module.exports = { createAuthMiddleware }
