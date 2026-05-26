import mongoose, { Schema, Document } from 'mongoose'

export interface IAnalyticsSession extends Document {
  sessionId: string
  userId?: string
  deviceId: string
  startTime: number
  endTime?: number
  duration?: number
  pageViews: number
  events: number
  entryPage: string
  exitPage?: string
  pageSequence: string[]
  deviceInfo: {
    userAgent: string
    platform: string
    language: string
  }
  referrer?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  testCompleted: boolean
  testVersion?: 'quick' | 'full'
  createdAt: Date
  updatedAt: Date
}

const AnalyticsSessionSchema = new Schema<IAnalyticsSession>({
  sessionId: { type: String, required: true, unique: true, index: true },
  userId: { type: String, index: true },
  deviceId: { type: String, required: true, index: true },
  startTime: { type: Number, required: true },
  endTime: Number,
  duration: Number,
  pageViews: { type: Number, default: 0 },
  events: { type: Number, default: 0 },
  entryPage: { type: String, required: true },
  exitPage: String,
  pageSequence: [{ type: String }],
  deviceInfo: {
    userAgent: String,
    platform: String,
    language: String
  },
  referrer: String,
  utmSource: String,
  utmMedium: String,
  utmCampaign: String,
  testCompleted: { type: Boolean, default: false },
  testVersion: { type: String, enum: ['quick', 'full'] }
}, {
  timestamps: true
})

AnalyticsSessionSchema.index({ startTime: -1 })
AnalyticsSessionSchema.index({ userId: 1, startTime: -1 })
AnalyticsSessionSchema.index({ testCompleted: 1, startTime: -1 })

export const AnalyticsSession = mongoose.model<IAnalyticsSession>('AnalyticsSession', AnalyticsSessionSchema)
