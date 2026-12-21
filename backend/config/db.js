const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const mongoose = require('mongoose')

const DEFAULT_DB_NAME = 'EbookFlow'
const DEFAULT_DB_URI = 'mongodb://127.0.0.1:27017/EbookFlow'
const MONGO_URI_PATTERN = /^mongodb(?:\+srv)?:\/\//i
const DB_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/

const CONNECT_OPTIONS = {
  appName: 'EbookFlow',
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 15000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
}

function redactMongoUri(value) {
  return String(value || '').replace(
    /mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi,
    '<redacted-mongodb-uri>',
  )
}

function databaseNameFromUri(uri) {
  try {
    const parsed = new URL(
      String(uri)
        .replace(/^mongodb:\/\//i, 'http://')
        .replace(/^mongodb\+srv:\/\//i, 'https://'),
    )
    return decodeURIComponent(parsed.pathname.replace(/^\//, '')).trim()
  } catch {
    return ''
  }
}

/**
 * Resolve the MongoDB connection without logging the URI. Works with a local
 * mongodb:// URI and with an Atlas mongodb+srv:// URI. When the URI does not
 * include a database path, DB_NAME (or EbookFlow) is used instead of "test".
 */
function resolveDbConfig(env = process.env) {
  const uri = String(env.DBURI || DEFAULT_DB_URI).trim()

  if (!MONGO_URI_PATTERN.test(uri)) {
    throw new Error('DBURI must start with mongodb:// or mongodb+srv://.')
  }

  const configuredName = String(env.DB_NAME || '').trim()
  const dbName =
    configuredName || databaseNameFromUri(uri) || DEFAULT_DB_NAME

  if (!DB_NAME_PATTERN.test(dbName)) {
    throw new Error(
      'DB_NAME must be a valid MongoDB database name (letters, numbers, hyphen or underscore).',
    )
  }

  return {
    uri,
    dbName,
    options: { ...CONNECT_OPTIONS, dbName },
  }
}

async function connectDB() {
  const { uri, options } = resolveDbConfig()

  try {
    await mongoose.connect(uri, options)
    await mongoose.connection.db.admin().command({ ping: 1 })
    console.log(`MongoDB connected: ${mongoose.connection.name}`)
  } catch (error) {
    const wrapped = new Error(
      redactMongoUri(error?.message || 'Unknown MongoDB connection error.'),
    )
    wrapped.cause = error
    throw wrapped
  }
}

module.exports = connectDB
module.exports.connectDB = connectDB
module.exports.resolveDbConfig = resolveDbConfig
module.exports.databaseNameFromUri = databaseNameFromUri
module.exports.redactMongoUri = redactMongoUri
