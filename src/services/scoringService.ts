import type { Answer, DimensionScores, RawScores } from '../types/index.js'

// 维度题目映射（示例）
const DIMENSION_QUESTIONS: Record<string, number[]> = {
  alertness: [6, 7, 8, 9, 10, 11, 12, 13],
  pattern: [14, 15, 16, 17, 18, 19, 20],
  intuition: [21, 22, 23, 24, 25, 26],
  risk: [27, 28, 29, 30, 31, 32],
  insight: [33, 34, 35, 36, 37, 38]
}

const AI_COLLAB_QUESTIONS = [39, 40, 41, 42, 43, 44, 45, 46]
const BEHAVIOR_QUESTIONS = [47, 48, 49]
const GROWTH_QUESTIONS = [50, 51, 52, 53]

export class ScoringService {
  /**
   * 计算各维度原始得分
   */
  calculateRawScores(answers: Answer[]): RawScores {
    const scores: RawScores = {
      alertness: 0,
      pattern: 0,
      intuition: 0,
      risk: 0,
      insight: 0,
      aiCollaboration: 0,
      behavior: 0,
      growth: 0
    }

    // 计算五维得分
    Object.entries(DIMENSION_QUESTIONS).forEach(([dimension, questionIds]) => {
      questionIds.forEach(qId => {
        const answer = answers.find(a => a.questionId === qId)
        if (answer) {
          scores[dimension as keyof DimensionScores] += this.getScoreFromAnswer(answer)
        }
      })
    })

    // 计算人机协同得分
    AI_COLLAB_QUESTIONS.forEach(qId => {
      const answer = answers.find(a => a.questionId === qId)
      if (answer) {
        scores.aiCollaboration += this.getScoreFromAnswer(answer)
      }
    })

    // 计算行为结果得分
    BEHAVIOR_QUESTIONS.forEach(qId => {
      const answer = answers.find(a => a.questionId === qId)
      if (answer) {
        scores.behavior += this.getScoreFromAnswer(answer)
      }
    })

    // 计算动态发展得分
    GROWTH_QUESTIONS.forEach(qId => {
      const answer = answers.find(a => a.questionId === qId)
      if (answer) {
        scores.growth += this.getScoreFromAnswer(answer)
      }
    })

    return scores
  }

  /**
   * 归一化得分（0-20分）
   */
  normalizeScores(raw: RawScores, version: 'quick' | 'full'): DimensionScores & { behavior: number; aiCollaboration: number } {
    const maxScores = version === 'full' 
      ? { alertness: 40, pattern: 35, intuition: 30, risk: 30, insight: 30, aiCollaboration: 40, behavior: 15 }
      : { alertness: 20, pattern: 20, intuition: 15, risk: 15, insight: 15, aiCollaboration: 20, behavior: 8 }

    return {
      alertness: Math.round((raw.alertness / maxScores.alertness) * 20),
      pattern: Math.round((raw.pattern / maxScores.pattern) * 20),
      intuition: Math.round((raw.intuition / maxScores.intuition) * 20),
      risk: Math.round((raw.risk / maxScores.risk) * 20),
      insight: Math.round((raw.insight / maxScores.insight) * 20),
      aiCollaboration: Math.round((raw.aiCollaboration / maxScores.aiCollaboration) * 10),
      behavior: Math.round((raw.behavior / maxScores.behavior) * 10)
    }
  }

  /**
   * 计算综合得分（0-100分）
   */
  calculateTotalScore(normalized: DimensionScores & { behavior: number; aiCollaboration: number }): number {
    const dimensionTotal = 
      normalized.alertness +
      normalized.pattern +
      normalized.intuition +
      normalized.risk +
      normalized.insight

    const aiWeighted = normalized.aiCollaboration * 0.1
    const behaviorWeighted = normalized.behavior * 0.05

    return Math.min(100, Math.round(dimensionTotal + aiWeighted + behaviorWeighted))
  }

  /**
   * 从答案获取分值
   */
  private getScoreFromAnswer(answer: Answer): number {
    const scoreMap: Record<string, number> = {
      'A': 1, 'B': 2, 'C': 4, 'D': 5, 'E': 3
    }
    return scoreMap[answer.answer] || 0
  }
}
