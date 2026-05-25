import { Router } from 'express'
import { submitAnswers } from '../controllers/answerController.js'

const router = Router()

// POST /api/answer/submit - 提交答题数据
router.post('/submit', submitAnswers)

export default router
