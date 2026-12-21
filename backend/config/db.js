const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true })

const mongoose = require('mongoose')

const DEFAULT_DB_NAME = 'EbookFlow'
const ATLAS_URI_PATTERN = /^mongodb\+srv:\/\//i
const ATLAS_HOST_SUFFIX = '.mongodb.net'
const DB_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/
const LOCAL_HOST_PATTERN =
  /^(localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[?::1\]?|.+\.localhost)$/i

const CONNECT_OPTIONS = {
  appName: 'EbookFlow',
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 15000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  tls: true,
  retryWrites: true,
  w: 'majority',
}

const PRIVILEGED_ROLES = new Set([
  'atlasAdmin',
  'root',
  'readWriteAnyDatabase',
  'dbAdminAnyDatabase',
  'clusterAdmin',
  'clusterMonitor',
  'hostManager',
])

function findPrivilegedRoles(roles = []) {
  return roles
    .filter((role) => PRIVILEGED_ROLES.has(role?.role))
    .map((role) => `${role.role}@${role.db || 'admin'}`)
}

function redactMongoUri(value) {
  return String(value || '').replace(
    /mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi,
    '<redacted-mongodb-uri>',
  )
}

function parseUri(uri) {
  return new URL(
    String(uri || '')
      .replace(/^mongodb:\/\//i, 'http://')
      .replace(/^mongodb\+srv:\/\//i, 'https://'),
  )
}

function databaseNameFromUri(uri) {
  try {
    return decodeURIComponent(parseUri(uri).pathname.replace(/^\//, '')).trim()
  } catch {
    return ''
  }
}

function assertSecureAtlasFlags(parsed) {
  const isFalse = (name) => {
    const value = parsed.searchParams.get(name)
    return value !== null && ['false', '0'].includes(value.toLowerCase())
  }
  const isTrue = (name) => {
    const value = parsed.searchParams.get(name)
    return value !== null && ['true', '1'].includes(value.toLowerCase())
  }

  if (
    isFalse('tls') ||
    isFalse('ssl') ||
    isTrue('tlsAllowInvalidCertificates') ||
    isTrue('tlsInsecure')
  ) {
    throw new Error(
      'DBURI must keep TLS enabled and certificate validation on (remove insecure TLS options).',
    )
  }
}

/**
 * Resolve the Atlas connection without logging the URI. Only a MongoDB Atlas
 * mongodb+srv:// URI is accepted: local mongodb:// connections are rejected.
 * When the URI does not include a database path, DB_NAME (or EbookFlow) is
 * used instead of the driver default "test".
 */
function resolveDbConfig(env = process.env) {
  const uri = String(env.DBURI || '').trim()

  if (!uri) {
    throw new Error(
      'DBURI is required. Add your MongoDB Atlas mongodb+srv:// connection string to backend/.env.',
    )
  }

  if (ATLAS_URI_PATTERN.test(uri) === false) {
    if (/^mongodb:\/\//i.test(uri)) {
      throw new Error(
        'DBURI must use MongoDB Atlas (mongodb+srv://). Local mongodb:// connections are disabled.',
      )
    }
    throw new Error(
      'DBURI must be a MongoDB Atlas mongodb+srv:// connection string.',
    )
  }

  let parsed
  try {
    parsed = parseUri(uri)
  } catch {
    throw new Error('DBURI must be a valid MongoDB Atlas mongodb+srv:// URI.')
  }

  const hostname = parsed.hostname.toLowerCase()
  if (!hostname || LOCAL_HOST_PATTERN.test(hostname)) {
    throw new Error('DBURI must point to MongoDB Atlas, not a local host.')
  }
  if (!hostname.endsWith(ATLAS_HOST_SUFFIX)) {
    throw new Error('DBURI must point to a MongoDB Atlas cluster (*.mongodb.net).')
  }
  if (!parsed.username || !parsed.password) {
    throw new Error('DBURI must include the MongoDB Atlas database user credentials.')
  }

  assertSecureAtlasFlags(parsed)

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

async function warnIfOverprivileged() {
  try {
    const status = await mongoose.connection.db
      .admin()
      .command({ connectionStatus: 1 })
    const privileged = findPrivilegedRoles(
      status.authInfo?.authenticatedUserRoles || [],
    )
    if (privileged.length > 0) {
      console.warn(
        `[db] Warning: the Atlas user has privileged role(s): ${privileged.join(', ')}. Use a dedicated database user with readWrite on ${mongoose.connection.name} only.`,
      )
    }
  } catch {
    // Privilege introspection is best-effort and must never block startup.
  }
}

async function connectDB() {
  const { uri, options } = resolveDbConfig()

  try {
    await mongoose.connect(uri, options)
    await mongoose.connection.db.admin().command({ ping: 1 })
    await warnIfOverprivileged()
    console.log(`MongoDB Atlas connected: ${mongoose.connection.name}`)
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
module.exports.findPrivilegedRoles = findPrivilegedRoles
