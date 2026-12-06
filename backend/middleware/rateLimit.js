const DEFAULT_WINDOW_MS = 15 * 60 * 1000
const DEFAULT_MAX = 5
const PRUNE_THRESHOLD = 1000

function toPositiveInt(value, fallback) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

function defaultKeyGenerator(req) {
  return String(req.user?.id ?? req.ip ?? 'anonymous')
}

function createRateLimiter({
  windowMs = DEFAULT_WINDOW_MS,
  max = DEFAULT_MAX,
  keyGenerator = defaultKeyGenerator,
  now = Date.now,
  message = 'Too many requests. Please try again later.',
} = {}) {
  const window = toPositiveInt(windowMs, DEFAULT_WINDOW_MS)
  const limit = toPositiveInt(max, DEFAULT_MAX)
  const buckets = new Map()

  function prune(current) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= current) buckets.delete(key)
    }
  }

  function setQuotaHeaders(res, remaining, resetAt, current) {
    if (typeof res.setHeader !== 'function') return

    res.setHeader('RateLimit-Limit', String(limit))
    res.setHeader('RateLimit-Remaining', String(Math.max(0, remaining)))
    res.setHeader(
      'RateLimit-Reset',
      String(Math.max(1, Math.ceil((resetAt - current) / 1000))),
    )
  }

  return function rateLimit(req, res, next) {
    const key = keyGenerator(req)
    const current = now()
    let bucket = buckets.get(key)

    if (!bucket || bucket.resetAt <= current) {
      bucket = { count: 0, resetAt: current + window }
      buckets.set(key, bucket)

      if (buckets.size > PRUNE_THRESHOLD) prune(current)
    }

    if (bucket.count >= limit) {
      const retryAfter = Math.max(
        1,
        Math.ceil((bucket.resetAt - current) / 1000),
      )

      if (typeof res.setHeader === 'function') {
        res.setHeader('Retry-After', String(retryAfter))
      }
      setQuotaHeaders(res, 0, bucket.resetAt, current)

      return res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        msg: message,
        retryAfter,
      })
    }

    bucket.count += 1
    setQuotaHeaders(res, limit - bucket.count, bucket.resetAt, current)

    return next()
  }
}

module.exports = { createRateLimiter }
