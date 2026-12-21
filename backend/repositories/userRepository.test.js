const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const { createUserRepository } = require('./userRepository')

function createFakeModel() {
  const calls = []

  return {
    calls,
    findById(userId) {
      calls.push({ op: 'findById', userId })
      return {
        lean: async () => null,
        select(select) {
          calls.push({ op: 'select', select })
          return {
            lean: async () => null,
          }
        },
      }
    },
    findByIdAndUpdate(userId, update, options) {
      calls.push({ op: 'findByIdAndUpdate', userId, update, options })
      return {
        lean: async () => null,
      }
    },
    async findByIdAndDelete(userId) {
      calls.push({ op: 'findByIdAndDelete', userId })
      return { _id: userId }
    },
  }
}

const USER_ID = '64b000000000000000000001'

describe('createUserRepository', () => {
  it('deletes a user by id', async () => {
    const model = createFakeModel()
    const repository = createUserRepository({ model })

    const deleted = await repository.deleteById(USER_ID)

    assert.deepEqual(model.calls, [{ op: 'findByIdAndDelete', userId: USER_ID }])
    assert.equal(deleted._id, USER_ID)
  })
})
