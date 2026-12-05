const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const mongoose = require('mongoose')

const dbURI = process.env.DBURI || 'mongodb://127.0.0.1:27017/EbookFlow'

async function connectDB() {
  await mongoose.connect(dbURI, { serverSelectionTimeoutMS: 5000 })
  console.log(`MongoDB connected: ${mongoose.connection.name}`)
}

module.exports = connectDB
