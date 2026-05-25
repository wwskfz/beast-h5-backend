import { Router } from 'express'
import { identifyUser, getUserReport, getWXConfig } from '../controllers/userController.js'

const router = Router()

// POST /api/user/identify - 用户识别
router.post('/identify', identifyUser)

// GET /api/user/report - 获取用户历史报告
router.get('/report', getUserReport)

// GET /api/user/wx-config - 获取微信JS-SDK配置
router.get('/wx-config', getWXConfig)

export default router
