export type Role = 'member' | 'admin'
export type UserStatus = 'active' | 'suspended'

export type SessionUser = {
  id: string
  name: string
  email: string
  role: Role
  createdAt: string
}

export type Author = {
  id: string
  name: string
  role: Role
}

export type FeedPost = {
  id: string
  title: string
  content: string
  category: string
  createdAt: string
  author: Author
  commentCount: number
  helpfulCount: number
}

export const FEED_PAGE_SIZE = 8

export type FeedResult = {
  posts: FeedPost[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

export type QuestionImage = {
  id: string
  url: string
}

export type QuestionDetail = FeedPost & {
  images: QuestionImage[]
  helpfulActive: boolean
}

export type Answer = {
  id: string
  content: string
  createdAt: string
  edited: boolean
  author: Author
  helpfulCount: number
  helpfulActive: boolean
}

export type DirectoryUser = {
  id: string
  name: string
  email: string
  role: Role
  status: UserStatus
  createdAt: string
}

export type DirectorySummary = {
  total: number
  members: number
  admins: number
  suspended: number
}

export type DirectoryResult = {
  users: DirectoryUser[]
  summary: DirectorySummary
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type ModerationOutcome = {
  commentId: string
  author: string
  action: 'keep' | 'sanitize' | 'hide'
  reason: string
}

export type ModerationEngine = 'ai' | 'rules'

export type ModerationSummary = {
  id: string
  createdAt: string
  adminName: string
  engine: ModerationEngine
  scanned: number
  changed: number
  outcomes: ModerationOutcome[]
}

export type ActionState = {
  ok?: boolean
  error?: string
  notice?: string
}
