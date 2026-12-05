const mongoose = require('mongoose')
const connectDB = require('../config/db')
const userModel = require('../models/userModel')

async function initDb() {
  await connectDB()

  const exists = await mongoose.connection.db
    .listCollections({ name: userModel.collection.name })
    .hasNext()

  if (!exists) {
    await userModel.createCollection()
  }

  await userModel.syncIndexes()

  const collections = await mongoose.connection.db
    .listCollections()
    .toArray()
  const indexes = await userModel.collection.indexes()

  console.log(`Database: ${mongoose.connection.name}`)
  console.log(`Collections: ${collections.map((item) => item.name).join(', ')}`)
  console.log(
    `User indexes: ${indexes.map((index) => Object.keys(index.key).join('+')).join(', ')}`,
  )

  await mongoose.disconnect()
}

initDb().catch(async (error) => {
  console.error('Database initialization failed:', error.message)
  await mongoose.disconnect().catch(() => {})
  process.exit(1)
})
