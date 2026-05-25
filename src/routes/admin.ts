import { Router } from 'express'
import {
  getUsers,
  getUserDetail,
  getReports,
  getReportDetail,
  saveReport,
  getStatistics
} from '../controllers/adminController.js'

const router = Router()

// GET /api/admin/statistics - 获取统计数据
router.get('/statistics', getStatistics)

// GET /api/admin/users - 获取用户列表
router.get('/users', getUsers)

// GET /api/admin/users/:id - 获取用户详情
router.get('/users/:id', getUserDetail)

// GET /api/admin/reports - 获取报告列表
router.get('/reports', getReports)

// GET /api/admin/reports/:id - 获取报告详情
router.get('/reports/:id', getReportDetail)

// POST /api/admin/reports - 保存报告
router.post('/reports', saveReport)

export default router
