const Ebook = require('../models/ebookModel')

function createEbookRepository({ model = Ebook } = {}) {
  return {
    listByUser(userId) {
      return model.find({ user: userId }).sort({ createdAt: -1 }).lean()
    },

    createForUser(userId, data) {
      return model.create({ ...data, user: userId })
    },

    findByIdForUser(userId, id) {
      return model.findOne({ _id: id, user: userId }).lean()
    },

    updateByIdForUser(userId, id, data) {
      return model
        .findOneAndUpdate(
          { _id: id, user: userId },
          { $set: data },
          { new: true, runValidators: true },
        )
        .lean()
    },

    deleteByIdForUser(userId, id) {
      return model.findOneAndDelete({ _id: id, user: userId })
    },

    deleteByUser(userId) {
      return model.deleteMany({ user: userId })
    },
  }
}

module.exports = {
  createEbookRepository,
  ...createEbookRepository(),
}
