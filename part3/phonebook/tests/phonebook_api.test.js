import { after, before, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import supertest from 'supertest'
import app from '../app.js'
import Person from '../models/person.js'

const api = supertest(app)

let mongoServer

before(async () => {
  mongoServer = await MongoMemoryServer.create()
  await mongoose.connect(mongoServer.getUri())
})

beforeEach(async () => {
  await Person.deleteMany({})
  await Person.insertMany([
    { name: 'Arto Hellas', number: '040-123456' },
    { name: 'Ada Lovelace', number: '39-4453235' },
  ])
})

describe('phonebook backend API', () => {
  test('returns persons as JSON and renders /info', async () => {
    const res = await api.get('/api/persons').expect(200)
    assert.strictEqual(res.body.length, 2)
    assert.ok(res.body[0].id)

    const info = await api.get('/info').expect(200)
    assert.ok(info.text.includes('Phonebook has info for 2 people'))
  })

  test('validates name and number format on POST and PUT', async () => {
    await api
      .post('/api/persons')
      .send({ name: 'Ab', number: '040-123456' })
      .expect(400)

    await api
      .post('/api/persons')
      .send({ name: 'Satvik', number: '1234-5678' })
      .expect(400)

    const created = await api
      .post('/api/persons')
      .send({ name: 'Satvik', number: '040-1234567' })
      .expect(200)

    const updated = await api
      .put(`/api/persons/${created.body.id}`)
      .send({ name: 'Satvik', number: '09-1234567' })
      .expect(200)

    assert.strictEqual(updated.body.number, '09-1234567')

    await api.delete(`/api/persons/${created.body.id}`).expect(204)
  })
})

after(async () => {
  await mongoose.connection.close()
  await mongoServer.stop()
})
