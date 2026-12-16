import app from './app.js'
import config from './utils/config.js'
import logger from './utils/logger.js'
import mongoose from 'mongoose'

if (!config.MONGODB_URI && process.env.NODE_ENV === 'test') {
  const { MongoMemoryServer } = await import('mongodb-memory-server')
  const mongoServer = await MongoMemoryServer.create()
  await mongoose.connect(mongoServer.getUri())
  logger.info('connected to local test MongoDB')
}

app.listen(config.PORT, () => {
  logger.info(`Server running on port ${config.PORT}`)
})
