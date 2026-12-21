const express = require('express')
const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const userRepository = require('../repositories/userRepository')
const ebookRepository = require('../repositories/ebookRepository')
const { createAuthMiddleware } = require('../middleware/auth')
const { createRateLimiter } = require('../middleware/rateLimit')

const MIN_NAME_LENGTH = 2
const MAX_NAME_LENGTH = 80
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 128
const SALT_ROUNDS = 10

const deleteAccountLimiter = createRateLimiter({
  max: 10,
  message: 'Too many account deletion attempts. Try again later.',
})

function parseNameInput(body = {}) {
  const name = typeof body?.name === 'string' ? body.name.trim() : ''

  if (name.length < MIN_NAME_LENGTH || name.length > MAX_NAME_LENGTH) {
    return { fields: ['name'], value: {} }
  }

  return { fields: [], value: { name } }
}

function parsePasswordInput(body = {}) {
  const fields = []
  const currentPassword =
    typeof body?.currentPassword === 'string' ? body.currentPassword : ''
  const newPassword =
    typeof body?.newPassword === 'string' ? body.newPassword : ''

  if (!currentPassword) fields.push('currentPassword')

  if (
    newPassword.length < MIN_PASSWORD_LENGTH ||
    newPassword.length > MAX_PASSWORD_LENGTH
  ) {
    fields.push('newPassword')
  }

  return { fields, value: { currentPassword, newPassword } }
}

function parseDeleteAccountInput(body = {}) {
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!password) {
    return { fields: ['password'], value: {} }
  }

  return { fields: [], value: { password } }
}

function serializeUser(doc) {
  return {
    id: String(doc._id ?? doc.id),
    name: doc.name,
    email: doc.email,
  }
}

function sendError(res, status, code, msg) {
  return res.status(status).json({ success: false, code, msg })
}

function serverError(res, scope, error) {
  console.error(`[users:${scope}]`, error?.message)
  return sendError(res, 500, 'SERVER_ERROR', 'Could not process the request.')
}

function createUsersRouter({
  repository = userRepository,
  ebooksRepository = ebookRepository,
  authenticate = createAuthMiddleware(),
} = {}) {
  const router = express.Router()

  router.use(authenticate)

  router.patch('/me', async (req, res) => {
    const { fields, value } = parseNameInput(req.body)

    if (fields.length > 0) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_INPUT',
        msg: 'Invalid user data.',
        fields,
      })
    }

    if (!mongoose.isValidObjectId(req.user.id)) {
      return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.')
    }

    try {
      const user = await repository.updateNameById(req.user.id, value.name)
      if (!user) {
        return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.')
      }

      return res.json({ success: true, user: serializeUser(user) })
    } catch (error) {
      return serverError(res, 'update-name', error)
    }
  })

  router.patch('/me/password', async (req, res) => {
    const { fields, value } = parsePasswordInput(req.body)

    if (fields.length > 0) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_INPUT',
        msg: 'Invalid password data.',
        fields,
      })
    }

    if (!mongoose.isValidObjectId(req.user.id)) {
      return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.')
    }

    try {
      const record = await repository.findPasswordById(req.user.id)
      if (!record) {
        return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.')
      }

      const matches = await bcrypt.compare(
        value.currentPassword,
        record.password || '',
      )

      if (!matches) {
        return sendError(
          res,
          400,
          'INVALID_PASSWORD',
          'Current password is incorrect.',
        )
      }

      const hash = await bcrypt.hash(value.newPassword, SALT_ROUNDS)
      const updated = await repository.updatePasswordById(req.user.id, hash)
      if (!updated) {
        return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.')
      }

      return res.json({
        success: true,
        msg: 'Password updated successfully.',
      })
    } catch (error) {
      return serverError(res, 'update-password', error)
    }
  })

  router.delete('/me', deleteAccountLimiter, async (req, res) => {
    const { fields, value } = parseDeleteAccountInput(req.body)

    if (fields.length > 0) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_INPUT',
        msg: 'Password is required to delete the account.',
        fields,
      })
    }

    if (!mongoose.isValidObjectId(req.user.id)) {
      return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.')
    }

    try {
      const record = await repository.findPasswordById(req.user.id)
      if (!record) {
        return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.')
      }

      const matches = await bcrypt.compare(value.password, record.password || '')

      if (!matches) {
        return sendError(
          res,
          400,
          'INVALID_PASSWORD',
          'Password is incorrect.',
        )
      }

      await ebooksRepository.deleteByUser(req.user.id)
      const deleted = await repository.deleteById(req.user.id)

      if (!deleted) {
        return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.')
      }

      return res.json({
        success: true,
        msg: 'Account deleted successfully.',
      })
    } catch (error) {
      return serverError(res, 'delete-account', error)
    }
  })

  return router
}

module.exports = {
  router: createUsersRouter(),
  createUsersRouter,
  parseNameInput,
  parsePasswordInput,
  parseDeleteAccountInput,
}
