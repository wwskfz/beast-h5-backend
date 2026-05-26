import mongoose, { Schema, Document } from 'mongoose'

export interface IAnalyticsDailyStats extends Document {
  date: string
  timestamp: number
  pv: number
  uv: number
  newUsers: number
  sessions: number
  pageStats: {
    path: string
    pv: number
    uv: number
    avgDuration: number
  }[]
  testStats: {
    starts: number
    completes: number
    quickCompletes: number
    fullCompletes: number
    avgDuration: number
    abandonRate: number
  }
  typeDistribution: Record<string, number>
  scoreDistribution: {
    range: string
    count: number
  }[]
  shareStats: {
    total: number
    posterGenerations: number
    pdfDownloads: number
  }
  deviceStats: {
    platform: string
    count: number
  }[]
  createdAt: Date
  updatedAt: Date
}

const AnalyticsDailyStatsSchema = new Schema<IAnalyticsDailyStats>({
  date: { type: String, required: true, unique: true },
  timestamp: { type: Number, required: true, index: true },
  pv: { type: Number, default: 0 },
  uv: { type: Number, default: 0 },
  newUsers: { type: Number, default: 0 },
  sessions: { type: Number, default: 0 },
  pageStats: [{
    path: String,
    pv: Number,
    uv: Number,
    avgDuration: Number
  }],
  testStats: {
    starts: { type: Number, default: 0 },
    completes: { type: Number, default: 0 },
    quickCompletes: { type: Number, default: 0 },
    fullCompletes: { type: Number, default: 0 },
    avgDuration: { type: Number, default: 0 },
    abandonRate: { type: Number, default: 0 }
  },
  typeDistribution: { type: Map, of: Number, default: {} },
  scoreDistribution: [{
    range: String,
    count: Number
  }],
  shareStats: {
    total: { type: Number, default: 0 },
    posterGenerations: { type: Number, default: 0 },
    pdfDownloads: { type: Number, default: 0 }
  },
  deviceStats: [{
    platform: String,
    count: Number
  }]
}, {
  timestamps: true
})

export const AnalyticsDailyStats = mongoose.model<IAnalyticsDailyStats>('AnalyticsDailyStats', AnalyticsDailyStatsSchema)
