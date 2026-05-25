import { Request, Response } from 'express'
import { storageService } from '../services/storageService.js'

/**
 * 获取用户列表
 */
export const getUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 20
    const search = req.query.search as string

    const result = storageService.getUsers({ page, pageSize, search })

    res.json({
      code: 0,
      data: result,
      message: 'success'
    })
  } catch (error) {
    res.status(500).json({
      code: -1,
      message: error instanceof Error ? error.message : '服务器错误'
    })
  }
}

/**
 * 获取用户详情
 */
export const getUserDetail = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const user = storageService.getUser(id)

    if (!user) {
      res.status(404).json({
        code: -1,
        message: '用户不存在'
      })
      return
    }

    // 获取该用户的报告列表
    const reports = storageService.getReports({ userId: id, page: 1, pageSize: 100 })

    res.json({
      code: 0,
      data: {
        ...user,
        reports: reports.list
      },
      message: 'success'
    })
  } catch (error) {
    res.status(500).json({
      code: -1,
      message: error instanceof Error ? error.message : '服务器错误'
    })
  }
}

/**
 * 获取报告列表
 */
export const getReports = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 20
    const type = req.query.type as string
    const version = req.query.version as string

    const result = storageService.getReports({ page, pageSize, type, version })

    res.json({
      code: 0,
      data: result,
      message: 'success'
    })
  } catch (error) {
    res.status(500).json({
      code: -1,
      message: error instanceof Error ? error.message : '服务器错误'
    })
  }
}

/**
 * 获取报告详情
 */
export const getReportDetail = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const report = storageService.getReport(id)

    if (!report) {
      res.status(404).json({
        code: -1,
        message: '报告不存在'
      })
      return
    }

    // 关联用户信息
    const user = storageService.getUser(report.userId)

    res.json({
      code: 0,
      data: {
        ...report,
        user: user ? {
          id: user.id,
          deviceId: user.deviceId,
          openId: user.openId,
          createdAt: user.createdAt
        } : null
      },
      message: 'success'
    })
  } catch (error) {
    res.status(500).json({
      code: -1,
      message: error instanceof Error ? error.message : '服务器错误'
    })
  }
}

/**
 * 保存报告（前端提交测评结果时调用）
 */
export const saveReport = async (req: Request, res: Response) => {
  try {
    const reportData = req.body

    // 如果报告数据中包含用户信息，同时保存用户
    if (reportData.userId) {
      const existingUser = storageService.getUser(reportData.userId)
      if (!existingUser) {
        storageService.saveUser({
          id: reportData.userId,
          deviceId: reportData.deviceId || reportData.userId,
          openId: reportData.openId,
          createdAt: Date.now(),
          lastActiveAt: Date.now()
        })
      } else {
        storageService.saveUser({
          ...existingUser,
          lastActiveAt: Date.now()
        })
      }
    }

    const report = storageService.saveReport(reportData)

    res.json({
      code: 0,
      data: report,
      message: 'success'
    })
  } catch (error) {
    res.status(500).json({
      code: -1,
      message: error instanceof Error ? error.message : '服务器错误'
    })
  }
}

/**
 * 获取统计数据
 */
export const getStatistics = async (_req: Request, res: Response) => {
  try {
    const statistics = storageService.getStatistics()

    res.json({
      code: 0,
      data: statistics,
      message: 'success'
    })
  } catch (error) {
    res.status(500).json({
      code: -1,
      message: error instanceof Error ? error.message : '服务器错误'
    })
  }
}
