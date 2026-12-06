const mongoose = require('mongoose')
const connectDB = require('../config/db')
const userModel = require('../models/userModel')
const ebookModel = require('../models/ebookModel')

async function ensureCollection(model) {
  const exists = await mongoose.connection.db
    .listCollections({ name: model.collection.name })
    .hasNext()

  if (!exists) {
    await model.createCollection()
  }

  await model.syncIndexes()
}

function describeIndexes(indexes) {
  return indexes.map((index) => Object.keys(index.key).join('+')).join(', ')
}

async function initDb() {
  await connectDB()

  await ensureCollection(userModel)
  await ensureCollection(ebookModel)

  const collections = await mongoose.connection.db
    .listCollections()
    .toArray()
  const userIndexes = await userModel.collection.indexes()
  const ebookIndexes = await ebookModel.collection.indexes()

  console.log(`Database: ${mongoose.connection.name}`)
  console.log(`Collections: ${collections.map((item) => item.name).join(', ')}`)
  console.log(`User indexes: ${describeIndexes(userIndexes)}`)
  console.log(`Ebook indexes: ${describeIndexes(ebookIndexes)}`)

  await mongoose.disconnect()
}

initDb().catch(async (error) => {
  console.error('Database initialization failed:', error.message)
  await mongoose.disconnect().catch(() => {})
  process.exit(1)
})
