const assert = require('node:assert/strict')
const { describe, it } = require('node:test')
const { createEbookRepository } = require('./ebookRepository')

function createFakeModel() {
  const calls = []

  return {
    calls,
    find(filter) {
      calls.push({ op: 'find', filter })
      return {
        sort(spec) {
          calls.push({ op: 'sort', spec })
          return {
            async lean() {
              calls.push({ op: 'lean' })
              return []
            },
          }
        },
      }
    },
    async create(doc) {
      calls.push({ op: 'create', doc })
      return { ...doc, _id: 'created-id' }
    },
    findOne(filter) {
      calls.push({ op: 'findOne', filter })
      return {
        async lean() {
          calls.push({ op: 'lean' })
          return null
        },
      }
    },
    async findOneAndDelete(filter) {
      calls.push({ op: 'findOneAndDelete', filter })
      return null
    },
    async deleteMany(filter) {
      calls.push({ op: 'deleteMany', filter })
      return { deletedCount: 2 }
    },
  }
}

const USER_ID = '64b000000000000000000001'
const EBOOK_ID = '64b000000000000000000002'

describe('createEbookRepository', () => {
  it('lists only the e-books that belong to the user, newest first', async () => {
    const model = createFakeModel()
    const repository = createEbookRepository({ model })

    await repository.listByUser(USER_ID)

    assert.deepEqual(model.calls, [
      { op: 'find', filter: { user: USER_ID } },
      { op: 'sort', spec: { createdAt: -1 } },
      { op: 'lean' },
    ])
  })

  it('creates an e-book scoped to the user', async () => {
    const model = createFakeModel()
    const repository = createEbookRepository({ model })
    const data = {
      title: 'Foco',
      prompt: 'Um guia sobre foco.',
      html: '<html></html>',
      settings: { style: 'professional', theme: 'modern', language: 'pt-BR', chapters: 5 },
    }

    await repository.createForUser(USER_ID, data)

    assert.deepEqual(model.calls, [
      { op: 'create', doc: { ...data, user: USER_ID } },
    ])
  })

  it('looks up a single e-book by id and user', async () => {
    const model = createFakeModel()
    const repository = createEbookRepository({ model })

    await repository.findByIdForUser(USER_ID, EBOOK_ID)

    assert.deepEqual(model.calls, [
      { op: 'findOne', filter: { _id: EBOOK_ID, user: USER_ID } },
      { op: 'lean' },
    ])
  })

  it('updates a single e-book by id and user', async () => {
    const model = createFakeModel()
    model.findOneAndUpdate = (filter, update, options) => {
      model.calls.push({ op: 'findOneAndUpdate', filter, update, options })
      return {
        async lean() {
          model.calls.push({ op: 'lean' })
          return { _id: EBOOK_ID, user: USER_ID, title: 'Novo título' }
        },
      }
    }
    const repository = createEbookRepository({ model })
    const data = { title: 'Novo título', html: '<html>editado</html>' }

    await repository.updateByIdForUser(USER_ID, EBOOK_ID, data)

    assert.deepEqual(model.calls, [
      {
        op: 'findOneAndUpdate',
        filter: { _id: EBOOK_ID, user: USER_ID },
        update: { $set: data },
        options: { new: true, runValidators: true },
      },
      { op: 'lean' },
    ])
  })

  it('deletes a single e-book by id and user', async () => {
    const model = createFakeModel()
    const repository = createEbookRepository({ model })

    await repository.deleteByIdForUser(USER_ID, EBOOK_ID)

    assert.deepEqual(model.calls, [
      { op: 'findOneAndDelete', filter: { _id: EBOOK_ID, user: USER_ID } },
    ])
  })

  it('deletes every e-book owned by a user when the account is removed', async () => {
    const model = createFakeModel()
    const repository = createEbookRepository({ model })

    const result = await repository.deleteByUser(USER_ID)

    assert.deepEqual(model.calls, [
      { op: 'deleteMany', filter: { user: USER_ID } },
    ])
    assert.equal(result.deletedCount, 2)
  })
})
