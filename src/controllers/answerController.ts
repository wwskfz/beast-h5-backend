import { Request, Response } from 'express'
import { ScoringService } from '../services/scoringService.js'
import { TypeService } from '../services/typeService.js'
import { ReportService } from '../services/reportService.js'

const scoringService = new ScoringService()
const typeService = new TypeService()
const reportService = new ReportService()

/**
 * 提交答题数据
 */
export const submitAnswers = async (req: Request, res: Response) => {
  try {
    const { userId, deviceId, version, basicInfo, answers } = req.body

    // 1. 计算原始得分
    const rawScores = scoringService.calculateRawScores(answers)

    // 2. 归一化得分
    const normalizedScores = scoringService.normalizeScores(rawScores, version)

    // 3. 计算综合得分
    const totalScore = scoringService.calculateTotalScore(normalizedScores)

    // 4. 判定类型
    const beastType = typeService.determineType(normalizedScores)

    // 5. 生成报告数据
    const report = await reportService.generate({
      userId: userId || deviceId,
      version,
      basicInfo,
      answers,
      scores: {
        total: totalScore,
        percentile: totalScore, // 简化处理
        dimensions: normalizedScores,
        behavior: normalizedScores.behavior,
        aiCollaboration: normalizedScores.aiCollaboration
      },
      type: beastType
    })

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
