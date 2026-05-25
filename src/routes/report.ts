import { Router } from 'express'
import { generateReport, downloadPDF } from '../controllers/reportController.js'

const router = Router()

// POST /api/report/generate - 生成报告
router.post('/generate', generateReport)

// GET /api/report/download/:reportId - 下载PDF报告
router.get('/download/:reportId', downloadPDF)

export default router
