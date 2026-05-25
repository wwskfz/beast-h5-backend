// 用户类型
export interface User {
  id: string
  deviceId: string
  openId?: string
  createdAt: number
  lastActiveAt: number
}

// 答案类型
export interface Answer {
  questionId: number
  answer: string
  duration: number
}

// 五维得分
export interface DimensionScores {
  alertness: number
  pattern: number
  intuition: number
  risk: number
  insight: number
}

// 原始得分
export interface RawScores extends DimensionScores {
  aiCollaboration: number
  behavior: number
  growth: number
}

// 野兽类型
export interface BeastType {
  main: string
  subLabel?: string
  beast: string
  level: string
  description?: string
}

// 成长建议
export interface GrowthAdvice {
  weeklyChallenge: {
    action: string
    reason: string
    pitfall: string
  }
  longBoard: {
    action: string
    advantage: string
    usage: string
  }
  monthlyGoal: {
    goal: string
    steps: string[]
  }
}

// 报告类型
export interface Report {
  id: string
  userId: string
  version: 'quick' | 'full'
  scores: {
    total: number
    percentile: number
    dimensions: DimensionScores
    behavior: number
    aiCollaboration: number
  }
  type: BeastType
  advice: GrowthAdvice
  generatedAt: number
}
