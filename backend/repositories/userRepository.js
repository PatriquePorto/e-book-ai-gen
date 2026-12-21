const User = require('../models/userModel')

function createUserRepository({ model = User } = {}) {
  return {
    findById(userId) {
      return model.findById(userId).lean()
    },

    findPasswordById(userId) {
      return model.findById(userId).select('+password').lean()
    },

    updateNameById(userId, name) {
      return model
        .findByIdAndUpdate(userId, { name }, { new: true, runValidators: true })
        .lean()
    },

    updatePasswordById(userId, password) {
      return model
        .findByIdAndUpdate(
          userId,
          { password },
          { new: true, runValidators: true },
        )
        .lean()
    },

    deleteById(userId) {
      return model.findByIdAndDelete(userId)
    },
  }
}

module.exports = {
  createUserRepository,
  ...createUserRepository(),
}
