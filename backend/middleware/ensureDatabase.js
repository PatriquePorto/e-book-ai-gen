/**
 * Lazy MongoDB connection for serverless environments (Vercel). In a
 * long-running server bin/www connects once before listening; on Vercel the
 * Express entry is invoked per request, so the first request opens the
 * connection and concurrent requests share the same pending promise.
 */
function createEnsureDatabase({ connectDb, isConnected, onError } = {}) {
  if (typeof connectDb !== 'function' || typeof isConnected !== 'function') {
    throw new TypeError('connectDb and isConnected are required.')
  }

  let pending = null

  return async function ensureDatabase(req, res, next) {
    if (isConnected()) return next()

    if (!pending) {
      pending = Promise.resolve()
        .then(() => connectDb())
        .finally(() => {
          pending = null
        })
    }

    try {
      await pending
      return next()
    } catch (error) {
      if (typeof onError === 'function') onError(error)
      return res.status(503).json({
        success: false,
        code: 'DATABASE_UNAVAILABLE',
        msg: 'Database connection is not available.',
      })
    }
  }
}

module.exports = { createEnsureDatabase }
