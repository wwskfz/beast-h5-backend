import type { Report, BeastType, DimensionScores } from '../types/index.js'

export class ReportService {
  /**
   * 生成报告
   */
  async generate(data: {
    userId: string
    version: 'quick' | 'full'
    basicInfo: any
    answers: any[]
    scores: {
      total: number
      percentile: number
      dimensions: DimensionScores & { behavior: number; aiCollaboration: number }
      behavior: number
      aiCollaboration: number
    }
    type: BeastType
  }): Promise<Report> {
    // 生成成长建议
    const advice = this.generateAdvice(data.scores.dimensions, data.type)

    const report: Report = {
      id: `report_${Date.now()}`,
      userId: data.userId,
      version: data.version,
      scores: {
        total: data.scores.total,
        percentile: data.scores.percentile,
        dimensions: {
          alertness: data.scores.dimensions.alertness,
          pattern: data.scores.dimensions.pattern,
          intuition: data.scores.dimensions.intuition,
          risk: data.scores.dimensions.risk,
          insight: data.scores.dimensions.insight
        },
        behavior: data.scores.behavior,
        aiCollaboration: data.scores.aiCollaboration
      },
      type: data.type,
      advice,
      generatedAt: Date.now()
    }

    // TODO: 保存到数据库

    return report
  }

  /**
   * 生成成长建议
   */
  private generateAdvice(scores: DimensionScores, type: BeastType) {
    // 找出最弱维度
    const entries = Object.entries(scores) as [keyof DimensionScores, number][]
    const weakest = entries.reduce((a, b) => a[1] < b[1] ? a : b)
    const strongest = entries.reduce((a, b) => a[1] > b[1] ? a : b)

    const dimensionLabels: Record<keyof DimensionScores, string> = {
      alertness: '机会警觉',
      pattern: '模式识别',
      intuition: '直觉决策',
      risk: '风险智慧',
      insight: '商业洞察'
    }

    const weeklyChallenges: Record<keyof DimensionScores, { action: string; reason: string; pitfall: string }> = {
      alertness: {
        action: '每天记录3个商业信号',
        reason: '你的机会警觉得分较低，需要培养对商业信号的敏感度',
        pitfall: '不要追所有热点，只关注能直接影响你业务的信息'
      },
      pattern: {
        action: '每周拆解1个商业案例',
        reason: '你的模式识别得分较低，需要提升从信息中提炼规律的能力',
        pitfall: '没有放之四海而皆准的成功公式，所有经验都有适用边界'
      },
      intuition: {
        action: '陌生领域先调研再决策',
        reason: '你的直觉决策得分较低，在陌生领域过度依赖直觉容易出错',
        pitfall: '直觉只在你有1000小时以上经验的领域才可靠'
      },
      risk: {
        action: '高回报项目先算止损线',
        reason: '你的风险智慧得分较低，容易忽略隐藏风险',
        pitfall: '永远不要投入你输不起的钱'
      },
      insight: {
        action: '每天观察1个用户行为',
        reason: '你的商业洞察得分较低，需要提升对用户需求的理解',
        pitfall: '用户说的永远不是真相，他们的行为才是'
      }
    }

    const longBoards: Record<keyof DimensionScores, { action: string; advantage: string; usage: string }> = {
      alertness: {
        action: '每周记录3个商业信号',
        advantage: `你的机会警觉超过了全国${strongest[1] * 5}%的测评者`,
        usage: '把你发现的信号分享给同行，积累人脉和影响力'
      },
      pattern: {
        action: '每周拆解1个商业案例',
        advantage: `你的模式识别超过了全国${strongest[1] * 5}%的测评者`,
        usage: '把你的案例拆解写成短文或短视频，打造个人IP'
      },
      intuition: {
        action: '每周快速决策1件小事',
        advantage: `你的直觉决策超过了全国${strongest[1] * 5}%的测评者`,
        usage: '用你的直觉帮团队快速拍板，减少无意义的讨论'
      },
      risk: {
        action: '帮朋友评估1个项目',
        advantage: `你的风险智慧超过了全国${strongest[1] * 5}%的测评者`,
        usage: '为创业者提供风险评估服务，获取超额回报'
      },
      insight: {
        action: '每周访谈1位目标用户',
        advantage: `你的商业洞察超过了全国${strongest[1] * 5}%的测评者`,
        usage: '把你的用户洞察转化为产品优化方案'
      }
    }

    return {
      weeklyChallenge: weeklyChallenges[weakest[0]],
      longBoard: longBoards[strongest[0]],
      monthlyGoal: {
        goal: '完成2个项目的风险评估',
        steps: [
          '列出当前项目的3个最大风险',
          '为每个风险设计止损方案',
          '更新项目执行计划'
        ]
      }
    }
  }
}
