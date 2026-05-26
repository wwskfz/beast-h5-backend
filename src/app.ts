import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import router from './routes/index.js'
import analyticsRouter from './routes/analytics.js'
import analyticsAdminRouter from './routes/analyticsAdmin.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// MongoDB连接
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/beast_analytics'

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB连接成功'))
  .catch(err => console.error('❌ MongoDB连接失败:', err))

// 中间件
app.use(cors())
app.use(express.json())

// 路由
app.use('/api', router)
app.use('/api/analytics', analyticsRouter)
app.use('/api/admin/analytics', analyticsAdminRouter)

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() })
})

// 错误处理
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack)
  res.status(500).json({
    code: -1,
    message: err.message || '服务器错误'
  })
})

// 启动服务
app.listen(PORT, () => {
  console.log(`🚀 BEAST测评API服务已启动: http://localhost:${PORT}`)
})

export default app
