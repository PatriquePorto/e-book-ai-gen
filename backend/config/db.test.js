const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const {
  databaseNameFromUri,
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
  })

  it('keeps the database name embedded in the URI', () => {
    const config = resolveDbConfig({
      DBURI: 'mongodb://127.0.0.1:27017/LocalLibrary',
    })

    assert.equal(config.dbName, 'LocalLibrary')
  })

  it('lets DB_NAME override the URI database', () => {
    const config = resolveDbConfig({
      DBURI: 'mongodb://127.0.0.1:27017/LocalLibrary',
      DB_NAME: 'ProductionLibrary',
    })

    assert.equal(config.dbName, 'ProductionLibrary')
  })

  it('falls back to the local URI when DBURI is empty', () => {
    const config = resolveDbConfig({})

    assert.match(config.uri, /^mongodb:\/\/127\.0\.0\.1:27017\/EbookFlow$/)
    assert.equal(config.dbName, 'EbookFlow')
  })

  it('rejects non-MongoDB URIs and unsafe database names', () => {
    assert.throws(
      () => resolveDbConfig({ DBURI: 'postgres://localhost/app' }),
      /DBURI must start with mongodb/,
    )
    assert.throws(
      () =>
        resolveDbConfig({
          DBURI: 'mongodb://127.0.0.1:27017/EbookFlow',
          DB_NAME: 'invalid/name',
        }),
      /DB_NAME must be a valid MongoDB database name/,
    )
  })
})

describe('databaseNameFromUri', () => {
  it('reads and decodes the path without exposing credentials', () => {
    assert.equal(
      databaseNameFromUri('mongodb+srv://user:pass@cluster.mongodb.net/My%20Books'),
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
