export type Page =
  | 'dashboard'
  | 'planner'
  | 'learning'
  | 'tasks'
  | 'sessions'
  | 'focus'
  | 'goals'
  | 'analytics'
  | 'revision'
  | 'notes'
  | 'notifications'
  | 'settings'

export type LearningCategory = 'college' | 'tvet' | 'university' | 'high-school' | 'self-learning'

export type TopicStatus = 'Not Started' | 'Learning' | 'Practicing' | 'Mastered'

export interface Topic {
  id: string
  name: string
  status: TopicStatus
  progress: number
}

export interface Course {
  id: string
  name: string
  code: string
  color: string
  progress: number
  topics: Topic[]
  weeklyTarget: number
  hoursCompleted: number
  nextDeadline: string
  description: string
}

export type TaskCategory =
  | 'Assignment'
  | 'Homework'
  | 'CAT'
  | 'Exam'
  | 'Project'
  | 'Practical'
  | 'Reading'
  | 'Research'
  | 'Revision'

export type Priority = 'Urgent' | 'High' | 'Medium' | 'Low'
export type TaskStatus = 'todo' | 'in-progress' | 'completed'

export interface ChecklistItem {
  id: string
  text: string
  done: boolean
}

export interface Task {
  id: string
  title: string
  description: string
  courseId: string
  topic: string
  category: TaskCategory
  priority: Priority
  deadline: string
  estimatedMinutes: number
  status: TaskStatus
  checklist: ChecklistItem[]
  notes: string
}

export type EventType = 'Study' | 'Class' | 'Assignment' | 'Exam' | 'Practical' | 'Personal' | 'Break'

export interface CalendarEvent {
  id: string
  title: string
  courseId: string
  topic: string
  type: EventType
  date: string
  start: string
  end: string
  duration: number
  priority: Priority
  description: string
}

export type SessionStatus = 'planned' | 'completed' | 'missed' | 'rescheduled'

export interface StudySession {
  id: string
  courseId: string
  topic: string
  date: string
  start: string
  plannedMinutes: number
  actualMinutes: number
  status: SessionStatus
  objective: string
  completedAt?: string
}

export type GoalType = 'hours' | 'course' | 'topics' | 'exam' | 'roadmap' | 'habit'

export interface Milestone {
  id: string
  title: string
  done: boolean
}

export interface Goal {
  id: string
  title: string
  type: GoalType
  target: number
  current: number
  unit: string
  deadline: string
  color: string
  milestones: Milestone[]
}

export interface Note {
  id: string
  title: string
  content: string
  courseId: string
  topic: string
  tags: string[]
  folder: string
  favorite: boolean
  updatedAt: string
}

export interface FlashcardSet {
  id: string
  title: string
  courseId: string
  topic: string
  description: string
  color: string
}

export interface Flashcard {
  id: string
  setId: string
  front: string
  back: string
  box: number
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface QuizQuestion {
  id: string
  courseId: string
  topic: string
  question: string
  options: string[]
  correct: number
  difficulty: Difficulty
}

export type NotificationCategory =
  | 'Study reminders'
  | 'Assignment deadlines'
  | 'Exam reminders'
  | 'Goal reminders'
  | 'Missed sessions'
  | 'Rescheduled sessions'

export interface AppNotification {
  id: string
  title: string
  body: string
  category: NotificationCategory
  time: string
  read: boolean
}

export interface UserSettings {
  name: string
  category: LearningCategory
  institution: string
  program: string
  level: string
  roadmap: string
  dailyGoal: number
  weeklyGoal: number
  sessionDuration: number
  breakDuration: number
  timezone: string
  theme: 'light' | 'dark'
  availability: string[]
  notifications: Record<NotificationCategory, boolean>
}

export interface ActivityDay {
  date: string
  minutes: number
}

export interface AppState {
  onboarded: boolean
  settings: UserSettings
  courses: Course[]
  tasks: Task[]
  events: CalendarEvent[]
  sessions: StudySession[]
  goals: Goal[]
  notes: Note[]
  flashcardSets: FlashcardSet[]
  flashcards: Flashcard[]
  questions: QuizQuestion[]
  notifications: AppNotification[]
  activity: ActivityDay[]
  streak: number
}

export type ModalType =
  | 'course'
  | 'topic'
  | 'task'
  | 'session'
  | 'goal'
  | 'note'
  | 'event'
  | 'auto-schedule'
  | 'search'
  | 'session-complete'
  | 'reschedule'
  | 'confirm'
  | 'flashcard-set'
  | 'quiz-setup'
  | 'notification-settings'
  | null

export interface ModalState {
  type: ModalType
  payload?: Record<string, unknown>
}

export interface RouteState {
  page: Page
  courseId?: string
  sessionId?: string
  taskId?: string
}
