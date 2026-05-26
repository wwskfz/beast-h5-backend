import { Router } from 'express'
import { getDashboardStats, getStatsByDateRange } from '../controllers/analyticsAdminController.js'

const router = Router()

// GET /api/admin/analytics/dashboard - 仪表盘数据
router.get('/dashboard', getDashboardStats)

// GET /api/admin/analytics/stats - 按日期范围查询统计
router.get('/stats', getStatsByDateRange)

export default router
