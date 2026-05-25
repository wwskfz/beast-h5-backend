import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import type { User, Report } from '../types/index.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DATA_DIR = path.join(__dirname, '../../data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')
const REPORTS_FILE = path.join(DATA_DIR, 'reports.json')

// 确保数据文件存在
function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, '[]', 'utf-8')
  }
  if (!fs.existsSync(REPORTS_FILE)) {
    fs.writeFileSync(REPORTS_FILE, '[]', 'utf-8')
  }
}

ensureDataFiles()

// 读取JSON文件
function readJSON<T>(filePath: string): T[] {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    return JSON.parse(content) as T[]
  } catch {
    return []
  }
}

// 写入JSON文件
function writeJSON<T>(filePath: string, data: T[]): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

export class StorageService {
  // ========== 用户相关 ==========

  saveUser(user: User): User {
    const users = readJSON<User>(USERS_FILE)
    const existingIndex = users.findIndex(u => u.id === user.id)
    if (existingIndex >= 0) {
      users[existingIndex] = user
    } else {
      users.push(user)
    }
    writeJSON(USERS_FILE, users)
    return user
  }

  getUser(id: string): User | null {
    const users = readJSON<User>(USERS_FILE)
    return users.find(u => u.id === id) || null
  }

  getUsers(options?: {
    page?: number
    pageSize?: number
    search?: string
  }): { list: User[]; total: number; page: number; pageSize: number } {
    const users = readJSON<User>(USERS_FILE)
    let filtered = users

    if (options?.search) {
      const keyword = options.search.toLowerCase()
      filtered = users.filter(u =>
        u.id.toLowerCase().includes(keyword) ||
        u.deviceId.toLowerCase().includes(keyword) ||
        (u.openId && u.openId.toLowerCase().includes(keyword))
      )
    }

    // 按创建时间倒序
    filtered.sort((a, b) => b.createdAt - a.createdAt)

    const page = options?.page || 1
    const pageSize = options?.pageSize || 20
    const start = (page - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)

    return { list, total: filtered.length, page, pageSize }
  }

  // ========== 报告相关 ==========

  saveReport(report: Report): Report {
    const reports = readJSON<Report>(REPORTS_FILE)
    const existingIndex = reports.findIndex(r => r.id === report.id)
    if (existingIndex >= 0) {
      reports[existingIndex] = report
    } else {
      reports.push(report)
    }
    writeJSON(REPORTS_FILE, reports)
    return report
  }

  getReport(id: string): Report | null {
    const reports = readJSON<Report>(REPORTS_FILE)
    return reports.find(r => r.id === id) || null
  }

  getReports(options?: {
    page?: number
    pageSize?: number
    type?: string
    version?: string
    userId?: string
  }): { list: (Report & { userName?: string })[]; total: number; page: number; pageSize: number } {
    const reports = readJSON<Report>(REPORTS_FILE)
    let filtered = reports

    if (options?.type) {
      filtered = filtered.filter(r => r.type.main === options.type)
    }
    if (options?.version) {
      filtered = filtered.filter(r => r.version === options.version)
    }
    if (options?.userId) {
      filtered = filtered.filter(r => r.userId === options.userId)
    }

    // 按生成时间倒序
    filtered.sort((a, b) => b.generatedAt - a.generatedAt)

    const page = options?.page || 1
    const pageSize = options?.pageSize || 20
    const start = (page - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)

    // 关联用户信息
    const users = readJSON<User>(USERS_FILE)
    const userMap = new Map(users.map(u => [u.id, u]))

    const listWithUser = list.map(r => ({
      ...r,
      userName: userMap.get(r.userId)?.openId || userMap.get(r.userId)?.deviceId || r.userId
    }))

    return { list: listWithUser, total: filtered.length, page, pageSize }
  }

  // ========== 统计数据 ==========

  getStatistics(): {
    totalUsers: number
    totalReports: number
    todayNewUsers: number
    todayNewReports: number
    averageScore: number
    typeDistribution: Record<string, number>
    dimensionAverages: {
      alertness: number
      pattern: number
      intuition: number
      risk: number
      insight: number
    }
    dailyTrend: { date: string; users: number; reports: number }[]
  } {
    const users = readJSON<User>(USERS_FILE)
    const reports = readJSON<Report>(REPORTS_FILE)

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayTimestamp = today.getTime()

    const todayNewUsers = users.filter(u => u.createdAt >= todayTimestamp).length
    const todayNewReports = reports.filter(r => r.generatedAt >= todayTimestamp).length

    // 平均分
    const averageScore = reports.length > 0
      ? Math.round(reports.reduce((sum, r) => sum + r.scores.total, 0) / reports.length)
      : 0

    // 类型分布
    const typeDistribution: Record<string, number> = {}
    reports.forEach(r => {
      const typeName = r.type.main
      typeDistribution[typeName] = (typeDistribution[typeName] || 0) + 1
    })

    // 维度平均分
    const dimensionAverages = {
      alertness: 0,
      pattern: 0,
      intuition: 0,
      risk: 0,
      insight: 0
    }

    if (reports.length > 0) {
      reports.forEach(r => {
        dimensionAverages.alertness += r.scores.dimensions.alertness
        dimensionAverages.pattern += r.scores.dimensions.pattern
        dimensionAverages.intuition += r.scores.dimensions.intuition
        dimensionAverages.risk += r.scores.dimensions.risk
        dimensionAverages.insight += r.scores.dimensions.insight
      })
      dimensionAverages.alertness = Math.round(dimensionAverages.alertness / reports.length * 10) / 10
      dimensionAverages.pattern = Math.round(dimensionAverages.pattern / reports.length * 10) / 10
      dimensionAverages.intuition = Math.round(dimensionAverages.intuition / reports.length * 10) / 10
      dimensionAverages.risk = Math.round(dimensionAverages.risk / reports.length * 10) / 10
      dimensionAverages.insight = Math.round(dimensionAverages.insight / reports.length * 10) / 10
    }

    // 每日趋势（最近30天）
    const dailyTrend: { date: string; users: number; reports: number }[] = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dayStart = d.getTime()
      const dayEnd = dayStart + 86400000
      const dateStr = `${d.getMonth() + 1}/${d.getDate()}`

      dailyTrend.push({
        date: dateStr,
        users: users.filter(u => u.createdAt >= dayStart && u.createdAt < dayEnd).length,
        reports: reports.filter(r => r.generatedAt >= dayStart && r.generatedAt < dayEnd).length
      })
    }

    return {
      totalUsers: users.length,
      totalReports: reports.length,
      todayNewUsers,
      todayNewReports,
      averageScore,
      typeDistribution,
      dimensionAverages,
      dailyTrend
    }
  }
}

export const storageService = new StorageService()
