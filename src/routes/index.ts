import { Router } from 'express'
import userRoutes from './user.js'
import answerRoutes from './answer.js'
import reportRoutes from './report.js'
import adminRoutes from './admin.js'

const router = Router()

router.use('/user', userRoutes)
router.use('/answer', answerRoutes)
router.use('/report', reportRoutes)
router.use('/admin', adminRoutes)

export default router
