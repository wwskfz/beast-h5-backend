import { Router } from 'express'
import { trackEvent, trackPageView, trackSession } from '../controllers/analyticsController.js'

const router = Router()

router.post('/event', trackEvent)
router.post('/pageview', trackPageView)
router.post('/session', trackSession)

export default router
