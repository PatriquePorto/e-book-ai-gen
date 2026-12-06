const mongoose = require('mongoose')

const settingsSchema = new mongoose.Schema(
  {
    style: { type: String, trim: true, maxlength: 60, default: '' },
    theme: { type: String, trim: true, maxlength: 60, default: '' },
    language: { type: String, trim: true, maxlength: 60, default: '' },
    chapters: { type: Number, min: 1, max: 20 },
  },
  { _id: false },
)

const ebookSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title is too long'],
    },
    prompt: {
      type: String,
      required: [true, 'Prompt is required'],
      trim: true,
      maxlength: [2000, 'Prompt is too long'],
    },
    html: {
      type: String,
      required: [true, 'HTML is required'],
    },
    status: {
      type: String,
      enum: ['ready'],
      default: 'ready',
    },
    settings: {
      type: settingsSchema,
      default: () => ({}),
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        ret.id = ret._id?.toString?.() ?? ret._id
        delete ret._id
        delete ret.user
        return ret
      },
    },
  },
)

ebookSchema.index({ user: 1, createdAt: -1 })

module.exports = mongoose.model('Ebook', ebookSchema)
