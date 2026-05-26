import mongoose, { Schema, Document } from 'mongoose'

export interface IAnalyticsEvent extends Document {
  eventId: string
  eventType: string
  timestamp: number
  sessionId: string
  userId?: string
  deviceId: string
  deviceInfo: {
    userAgent: string
    platform: string
    screenWidth: number
    screenHeight: number
    language: string
  }
  pageInfo: {
    path: string
    referrer: string
    title: string
  }
  data: Record<string, any>
  createdAt: Date
}

const AnalyticsEventSchema = new Schema<IAnalyticsEvent>({
  eventId: { type: String, required: true, index: true },
  eventType: { 
    type: String, 
    required: true, 
    index: true,
    enum: [
      'page_view',
      'button_click',
      'test_start',
      'test_complete',
      'question_answer',
      'report_view',
      'share_action',
      'poster_generate',
      'pdf_download',
      'user_register',
      'session_start',
      'session_end'
    ]
  },
  timestamp: { type: Number, required: true, index: true },
  sessionId: { type: String, required: true, index: true },
  userId: { type: String, index: true },
  deviceId: { type: String, required: true, index: true },
  deviceInfo: {
    userAgent: String,
    platform: String,
    screenWidth: Number,
    screenHeight: Number,
    language: String
  },
  pageInfo: {
    path: String,
    referrer: String,
    title: String
  },
  data: { type: Schema.Types.Mixed, default: {} }
}, {
  timestamps: { createdAt: true, updatedAt: false }
})

AnalyticsEventSchema.index({ eventType: 1, timestamp: -1 })
AnalyticsEventSchema.index({ sessionId: 1, timestamp: 1 })
AnalyticsEventSchema.index({ userId: 1, timestamp: -1 })
AnalyticsEventSchema.index({ 'pageInfo.path': 1, timestamp: -1 })

export const AnalyticsEvent = mongoose.model<IAnalyticsEvent>('AnalyticsEvent', AnalyticsEventSchema)
