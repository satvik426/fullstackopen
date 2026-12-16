import { after, before, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import supertest from 'supertest'
import app from '../app.js'
import Blog from '../models/blog.js'
import User from '../models/user.js'
import config from '../utils/config.js'
import helper from './test_helper.js'

const api = supertest(app)

let mongoServer
let authToken
let primaryUserId

before(async () => {
  if (config.MONGODB_URI) {
    await mongoose.connect(config.MONGODB_URI)
  } else {
    mongoServer = await MongoMemoryServer.create()
    await mongoose.connect(mongoServer.getUri())
  }
})

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('secret', 10)
  const user = new User({
    username: 'satvik',
    name: 'Satvik',
    passwordHash,
  })
  const savedUser = await user.save()
  primaryUserId = savedUser._id

  authToken = jwt.sign(
    { username: savedUser.username, id: savedUser._id },
    config.SECRET
  )

  const blogDocs = helper.initialBlogs.map(
    (blog) => new Blog({ ...blog, user: savedUser._id })
  )
  const savedBlogs = await Blog.insertMany(blogDocs)
  savedUser.blogs = savedBlogs.map((b) => b._id)
  await savedUser.save()
})

describe('when there are initially some blogs saved', () => {
  test('blogs are returned as json', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('unique identifier property of blog posts is named id', async () => {
    const response = await api.get('/api/blogs')
    for (const blog of response.body) {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    }
  })
})

describe('addition of a new blog', () => {
  test('a valid blog can be added with a valid token', async () => {
    const newBlog = {
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstra',
      url: 'https://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
      likes: 12,
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${authToken}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

    const titles = blogsAtEnd.map((b) => b.title)
    assert.ok(titles.includes('Canonical string reduction'))
  })

  test('if likes property is missing it defaults to 0', async () => {
    const newBlog = {
      title: 'Blog without likes',
      author: 'Satvik',
      url: 'https://example.com/no-likes',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${authToken}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  test('blog without title or url is not added', async () => {
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ author: 'Satvik', url: 'https://example.com' })
      .expect(400)

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'Missing URL', author: 'Satvik' })
      .expect(400)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('adding a blog fails with 401 if token is missing', async () => {
    const newBlog = {
      title: 'Unauthorized blog',
      author: 'Someone',
      url: 'https://example.com/unauth',
      likes: 1,
    }

    await api.post('/api/blogs').send(newBlog).expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })
})

describe('deletion and update of a blog', () => {
  test('a blog can be deleted by its creator', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(204)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length - 1)
    const ids = blogsAtEnd.map((b) => b.id)
    assert.ok(!ids.includes(blogToDelete.id))
  })

  test('a blog cannot be deleted by another user', async () => {
    const passwordHash = await bcrypt.hash('othersecret', 10)
    const otherUser = await new User({
      username: 'otheruser',
      name: 'Other User',
      passwordHash,
    }).save()

    const otherToken = jwt.sign(
      { username: otherUser.username, id: otherUser._id },
      config.SECRET
    )

    const blogsAtStart = await helper.blogsInDb()
    const blogToDelete = blogsAtStart[0]
    assert.strictEqual(blogToDelete.user.toString(), primaryUserId.toString())

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(401)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })

  test('likes of a blog can be updated', async () => {
    const blogsAtStart = await helper.blogsInDb()
    const blogToUpdate = blogsAtStart[0]

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({
        title: blogToUpdate.title,
        author: blogToUpdate.author,
        url: blogToUpdate.url,
        likes: blogToUpdate.likes + 1,
      })
      .expect(200)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 1)
  })
})

after(async () => {
  await mongoose.connection.close()
  if (mongoServer) {
    await mongoServer.stop()
  }
})
