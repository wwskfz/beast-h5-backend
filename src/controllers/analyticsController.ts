import { Request, Response } from 'express'
import { nanoid } from 'nanoid'
import { AnalyticsEvent } from '../models/analyticsEvent.js'
import { AnalyticsSession } from '../models/analyticsSession.js'

export const trackEvent = async (req: Request, res: Response) => {
  try {
    const { eventType, sessionId, userId, deviceId, pageInfo, data } = req.body

    const event = new AnalyticsEvent({
      eventId: nanoid(),
      eventType,
      timestamp: Date.now(),
      sessionId,
      userId,
      deviceId,
      deviceInfo: {
        userAgent: req.headers['user-agent'] || '',
        platform: req.body.platform || 'unknown',
        screenWidth: req.body.screenWidth || 0,
        screenHeight: req.body.screenHeight || 0,
        language: req.headers['accept-language'] || 'zh-CN'
      },
      pageInfo: pageInfo || { path: req.body.path || '/', referrer: req.body.referrer || '' },
      data: data || {}
    })

    await event.save()

    if (sessionId) {
      const update: any = { $inc: { events: 1 } }
      if (eventType === 'test_complete') {
        update.$set = { testCompleted: true, testVersion: data?.version }
      }
      await AnalyticsSession.updateOne({ sessionId }, update)
    }

    res.json({ code: 0, message: 'success' })
  } catch (error) {
    console.error('Track event error:', error)
    res.status(500).json({ code: -1, message: '服务器错误' })
  }
}

export const trackPageView = async (req: Request, res: Response) => {
  try {
    const { sessionId, userId, deviceId, path, referrer, title, duration } = req.body

    const event = new AnalyticsEvent({
      eventId: nanoid(),
      eventType: 'page_view',
      timestamp: Date.now(),
      sessionId,
      userId,
      deviceId,
      deviceInfo: {
        userAgent: req.headers['user-agent'] || '',
        platform: req.body.platform || 'unknown',
        screenWidth: req.body.screenWidth || 0,
        screenHeight: req.body.screenHeight || 0,
        language: req.headers['accept-language'] || 'zh-CN'
      },
      pageInfo: { path, referrer, title }
    })

    await event.save()

    if (sessionId) {
      const session = await AnalyticsSession.findOne({ sessionId })
      if (session) {
        const update: any = {
          $push: { pageSequence: path },
          $set: { exitPage: path },
          $inc: { pageViews: 1 }
        }
        if (duration) {
          update.$inc.duration = duration
        }
        await AnalyticsSession.updateOne({ sessionId }, update)
      }
    }

    res.json({ code: 0, message: 'success' })
  } catch (error) {
    console.error('Track page view error:', error)
    res.status(500).json({ code: -1, message: '服务器错误' })
  }
}

export const trackSession = async (req: Request, res: Response) => {
  try {
    const { action, sessionId, userId, deviceId, pageInfo, referrer, utmParams } = req.body

    if (action === 'start') {
      const session = new AnalyticsSession({
        sessionId,
        userId,
        deviceId,
        startTime: Date.now(),
        entryPage: pageInfo?.path || '/',
        referrer: referrer || '',
        utmSource: utmParams?.source,
        utmMedium: utmParams?.medium,
        utmCampaign: utmParams?.campaign,
        deviceInfo: {
          userAgent: req.headers['user-agent'] || '',
          platform: req.body.platform || 'unknown',
          language: req.headers['accept-language'] || 'zh-CN'
        },
        pageSequence: [pageInfo?.path || '/']
      })

      await session.save()

      await new AnalyticsEvent({
        eventId: nanoid(),
        eventType: 'session_start',
        timestamp: Date.now(),
        sessionId,
        userId,
        deviceId,
        pageInfo,
        data: { utmParams }
      }).save()

    } else if (action === 'end') {
      const session = await AnalyticsSession.findOne({ sessionId })
      if (session) {
        const endTime = Date.now()
        const duration = endTime - session.startTime

        await AnalyticsSession.updateOne(
          { sessionId },
          { $set: { endTime, duration } }
        )

        await new AnalyticsEvent({
          eventId: nanoid(),
          eventType: 'session_end',
          timestamp: endTime,
          sessionId,
          userId: session.userId,
          deviceId: session.deviceId,
          data: { duration }
        }).save()
      }
    }

    res.json({ code: 0, message: 'success' })
  } catch (error) {
    console.error('Track session error:', error)
    res.status(500).json({ code: -1, message: '服务器错误' })
  }
}
