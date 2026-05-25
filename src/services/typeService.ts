import type { DimensionScores, BeastType } from '../types/index.js'

// 双核型组合映射
const DUAL_CORE_COMBINATIONS: Record<string, { label: string; beast: string }> = {
  'alertness+pattern': { label: '机会雷达', beast: '🦅' },
  'alertness+intuition': { label: '机会猎手', beast: '🐆' },
  'alertness+risk': { label: '危机猎手', beast: '🐺' },
  'alertness+insight': { label: '需求捕手', beast: '🐬' },
  'pattern+intuition': { label: '趋势预言家', beast: '🦉' },
  'pattern+risk': { label: '规律发现者', beast: '🐘' },
  'pattern+insight': { label: '产品实战派', beast: '🐂' },
  'intuition+risk': { label: '风险掌舵人', beast: '🦈' },
  'intuition+insight': { label: '落地高手', beast: '🐎' },
  'risk+insight': { label: '风控大师', beast: '🦔' }
}

// 单项突出型映射
const SINGLE_DIMENSION_LABELS: Record<string, { label: string; beast: string }> = {
  alertness: { label: '机会敏感者', beast: '🦊' },
  pattern: { label: '规律洞察者', beast: '🐙' },
  intuition: { label: '果断行动派', beast: '🦘' },
  risk: { label: '风控意识者', beast: '🦇' },
  insight: { label: '需求发现者', beast: '🐝' }
}

export class TypeService {
  /**
   * 判定商业嗅觉类型
   */
  determineType(scores: DimensionScores): BeastType {
    // 统计强优势维度（≥15分）
    const strongDimensions = Object.entries(scores)
      .filter(([key, score]) => 
        ['alertness', 'pattern', 'intuition', 'risk', 'insight'].includes(key) && score >= 15
      )
      .map(([key]) => key)

    const strongCount = strongDimensions.length

    switch (strongCount) {
      case 5:
        return {
          main: '六边形战士',
          beast: '🦎',
          level: '顶尖',
          description: '所有维度都顶尖，真正的全能高手'
        }

      case 4:
        return {
          main: '全能型',
          beast: '🦁',
          level: '顶尖',
          description: '四项卓越，接近完美'
        }

      case 3:
        return {
          main: '多面手',
          beast: '🐯',
          level: '双核',
          description: '三项突出，能力全面'
        }

      case 2: {
        const combo = strongDimensions.sort().join('+')
        const comboInfo = DUAL_CORE_COMBINATIONS[combo] || { label: '双核型', beast: '⭐' }
        return {
          main: '双核型',
          subLabel: comboInfo.label,
          beast: comboInfo.beast,
          level: '双核',
          description: '两项突出，形成互补能力'
        }
      }

      case 1: {
        const dim = strongDimensions[0]
        const singleInfo = SINGLE_DIMENSION_LABELS[dim] || { label: '单项突出', beast: '⭐' }
        return {
          main: '单项突出型',
          subLabel: singleInfo.label,
          beast: singleInfo.beast,
          level: '单项',
          description: '一项远超常人'
        }
      }

      case 0: {
        const dimensionScores = {
          alertness: scores.alertness,
          pattern: scores.pattern,
          intuition: scores.intuition,
          risk: scores.risk,
          insight: scores.insight
        }
        
        const maxScore = Math.max(...Object.values(dimensionScores))
        const avgScore = Object.values(dimensionScores).reduce((a, b) => a + b, 0) / 5

        if (maxScore >= 13) {
          return {
            main: '潜力股',
            beast: '🐢',
            level: '成长',
            description: '差一口气就能突破'
          }
        } else if (avgScore >= 8) {
          return {
            main: '成长者',
            beast: '🐣',
            level: '成长',
            description: '正在积累，稳步提升'
          }
        } else {
          return {
            main: '觉醒新手',
            beast: '🌱',
            level: '成长',
            description: '刚起步，未来可期'
          }
        }
      }
    }
  }
}
