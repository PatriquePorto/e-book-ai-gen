const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const {
  databaseNameFromUri,
  findPrivilegedRoles,
  redactMongoUri,
  resolveDbConfig,
} = require('./db')

const ATLAS_URI =
  'mongodb+srv://app-user:super-secret@ebookflow.abc123.mongodb.net/?retryWrites=true&w=majority'

describe('resolveDbConfig', () => {
  it('uses EbookFlow when an Atlas URI has no database path', () => {
    const config = resolveDbConfig({ DBURI: ATLAS_URI })

    assert.equal(config.uri, ATLAS_URI)
    assert.equal(config.dbName, 'EbookFlow')
    assert.equal(config.options.dbName, 'EbookFlow')
    assert.equal(config.options.appName, 'EbookFlow')
    assert.equal(config.options.serverSelectionTimeoutMS, 15000)
    assert.equal(config.options.tls, true)
    assert.equal(config.options.retryWrites, true)
    assert.equal(config.options.w, 'majority')
  })

  it('keeps the database name embedded in the URI', () => {
    const config = resolveDbConfig({
      DBURI:
        'mongodb+srv://app-user:super-secret@ebookflow.abc123.mongodb.net/ProductionLibrary',
    })

    assert.equal(config.dbName, 'ProductionLibrary')
  })

  it('lets DB_NAME override the URI database', () => {
    const config = resolveDbConfig({
      DBURI:
        'mongodb+srv://app-user:super-secret@ebookflow.abc123.mongodb.net/ProductionLibrary',
      DB_NAME: 'EbookFlow',
    })

    assert.equal(config.dbName, 'EbookFlow')
  })

  it('requires DBURI instead of falling back to a local database', () => {
    assert.throws(() => resolveDbConfig({}), /DBURI is required/)
    assert.throws(
      () => resolveDbConfig({ DBURI: '   ' }),
      /DBURI is required/,
    )
  })

  it('rejects local and non-Atlas MongoDB URIs', () => {
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: 'mongodb://127.0.0.1:27017/EbookFlow',
        }),
      /Local mongodb:\/\/ connections are disabled/,
    )
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: 'mongodb://app-user:secret@cluster.example.com/EbookFlow',
        }),
      /Local mongodb:\/\/ connections are disabled/,
    )
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: 'mongodb+srv://app-user:secret@localhost/EbookFlow',
        }),
      /must point to MongoDB Atlas, not a local host/,
    )
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: 'mongodb+srv://app-user:secret@cluster.example.com/EbookFlow',
        }),
      /must point to a MongoDB Atlas cluster/,
    )
    assert.throws(
      () => resolveDbConfig({ DBURI: 'postgres://localhost/app' }),
      /DBURI must be a MongoDB Atlas mongodb\+srv:\/\/ connection string/,
    )
  })

  it('requires database credentials in the URI', () => {
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: 'mongodb+srv://ebookflow.abc123.mongodb.net/EbookFlow',
        }),
      /must include the MongoDB Atlas database user credentials/,
    )
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: 'mongodb+srv://app-user@ebookflow.abc123.mongodb.net/EbookFlow',
        }),
      /must include the MongoDB Atlas database user credentials/,
    )
  })

  it('rejects insecure TLS query flags', () => {
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: `${ATLAS_URI}&tls=false`,
        }),
      /must keep TLS enabled/,
    )
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: `${ATLAS_URI}&tlsAllowInvalidCertificates=true`,
        }),
      /must keep TLS enabled/,
    )
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: `${ATLAS_URI}&tlsInsecure=true`,
        }),
      /must keep TLS enabled/,
    )
  })

  it('rejects unsafe database names', () => {
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: ATLAS_URI,
          DB_NAME: 'invalid/name',
        }),
      /DB_NAME must be a valid MongoDB database name/,
    )
  })
})

describe('databaseNameFromUri', () => {
  it('reads and decodes the path without exposing credentials', () => {
    assert.equal(
      databaseNameFromUri(
        'mongodb+srv://user:pass@cluster.mongodb.net/My%20Books',
      ),
      'My Books',
    )
    assert.equal(databaseNameFromUri('not-a-uri'), '')
  })
})

describe('redactMongoUri', () => {
  it('removes the full connection string from error messages', () => {
    const message = `failed to connect to ${ATLAS_URI}: timeout`
    const redacted = redactMongoUri(message)

    assert.equal(redacted.includes('super-secret'), false)
    assert.equal(redacted.includes('ebookflow.abc123'), false)
    assert.match(redacted, /<redacted-mongodb-uri>/)
  })
})

describe('findPrivilegedRoles', () => {
  it('flags Atlas admin roles and accepts a readWrite user', () => {
    assert.deepEqual(
      findPrivilegedRoles([{ role: 'atlasAdmin', db: 'admin' }]),
      ['atlasAdmin@admin'],
    )
    assert.deepEqual(
      findPrivilegedRoles([
        { role: 'readWrite', db: 'EbookFlow' },
        { role: 'readWriteAnyDatabase', db: 'admin' },
      ]),
      ['readWriteAnyDatabase@admin'],
    )
    assert.deepEqual(
      findPrivilegedRoles([{ role: 'readWrite', db: 'EbookFlow' }]),
      [],
    )
  })
})
