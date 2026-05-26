import { Request, Response } from 'express'
import { AnalyticsEvent } from '../models/analyticsEvent.js'
import { AnalyticsSession } from '../models/analyticsSession.js'

/**
 * 获取仪表盘数据（今日统计）
 */
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const startTimestamp = today.getTime()
    const endTimestamp = tomorrow.getTime()

    // 今日PV
    const todayPV = await AnalyticsEvent.countDocuments({
      eventType: 'page_view',
      timestamp: { $gte: startTimestamp, $lt: endTimestamp }
    })

    // 今日UV（独立设备）
    const todayUV = await AnalyticsEvent.distinct('deviceId', {
      eventType: 'page_view',
      timestamp: { $gte: startTimestamp, $lt: endTimestamp }
    }).then(ids => ids.length)

    // 今日测评开始
    const todayStarts = await AnalyticsEvent.countDocuments({
      eventType: 'test_start',
      timestamp: { $gte: startTimestamp, $lt: endTimestamp }
    })

    // 今日测评完成
    const todayCompletes = await AnalyticsEvent.countDocuments({
      eventType: 'test_complete',
      timestamp: { $gte: startTimestamp, $lt: endTimestamp }
    })

    // 近7天趋势
    const trend = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)

      const dayPV = await AnalyticsEvent.countDocuments({
        eventType: 'page_view',
        timestamp: { $gte: date.getTime(), $lt: nextDate.getTime() }
      })

      trend.push({
        date: `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
        pv: dayPV
      })
    }

    res.json({
      code: 0,
      data: {
        today: {
          pv: todayPV,
          uv: todayUV,
          starts: todayStarts,
          completes: todayCompletes
        },
        trend
      },
      message: 'success'
    })
  } catch (error) {
    console.error('Get dashboard stats error:', error)
    res.status(500).json({ code: -1, message: '服务器错误' })
  }
}

/**
 * 按日期范围查询统计
 */
export const getStatsByDateRange = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query

    if (!startDate || !endDate) {
      return res.status(400).json({ code: -1, message: '请提供开始和结束日期' })
    }

    const start = new Date(startDate as string)
    start.setHours(0, 0, 0, 0)
    const end = new Date(endDate as string)
    end.setHours(23, 59, 59, 999)

    const startTimestamp = start.getTime()
    const endTimestamp = end.getTime()

    // 总PV
    const totalPV = await AnalyticsEvent.countDocuments({
      eventType: 'page_view',
      timestamp: { $gte: startTimestamp, $lte: endTimestamp }
    })

    // 总UV
    const totalUV = await AnalyticsEvent.distinct('deviceId', {
      eventType: 'page_view',
      timestamp: { $gte: startTimestamp, $lte: endTimestamp }
    }).then(ids => ids.length)

    // 测评开始
    const testStarts = await AnalyticsEvent.countDocuments({
      eventType: 'test_start',
      timestamp: { $gte: startTimestamp, $lte: endTimestamp }
    })

    // 测评完成
    const testCompletes = await AnalyticsEvent.countDocuments({
      eventType: 'test_complete',
      timestamp: { $gte: startTimestamp, $lte: endTimestamp }
    })

    // 每日趋势
    const trend = []
    const currentDate = new Date(start)
    while (currentDate <= end) {
      const nextDate = new Date(currentDate)
      nextDate.setDate(nextDate.getDate() + 1)

      const dayPV = await AnalyticsEvent.countDocuments({
        eventType: 'page_view',
        timestamp: { $gte: currentDate.getTime(), $lt: nextDate.getTime() }
      })

      const dayStarts = await AnalyticsEvent.countDocuments({
        eventType: 'test_start',
        timestamp: { $gte: currentDate.getTime(), $lt: nextDate.getTime() }
      })

      const dayCompletes = await AnalyticsEvent.countDocuments({
        eventType: 'test_complete',
        timestamp: { $gte: currentDate.getTime(), $lt: nextDate.getTime() }
      })

      trend.push({
        date: `${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`,
        pv: dayPV,
        starts: dayStarts,
        completes: dayCompletes
      })

      currentDate.setDate(currentDate.getDate() + 1)
    }

    // 转化漏斗数据
    const pageViewCount = await AnalyticsEvent.countDocuments({
      eventType: 'page_view',
      timestamp: { $gte: startTimestamp, $lte: endTimestamp }
    })

    const shareCount = await AnalyticsEvent.countDocuments({
      eventType: { $in: ['share_action', 'poster_generate', 'pdf_download'] },
      timestamp: { $gte: startTimestamp, $lte: endTimestamp }
    })

    res.json({
      code: 0,
      data: {
        summary: {
          pv: totalPV,
          uv: totalUV,
          starts: testStarts,
          completes: testCompletes
        },
        trend,
        funnel: {
          pageView: pageViewCount,
          testStart: testStarts,
          testComplete: testCompletes,
          share: shareCount
        }
      },
      message: 'success'
    })
  } catch (error) {
    console.error('Get stats by date range error:', error)
    res.status(500).json({ code: -1, message: '服务器错误' })
  }
}
