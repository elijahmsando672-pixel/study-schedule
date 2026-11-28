import type { AppState } from './types'

export const EVENT_COLORS: Record<string, string> = {
  Study: '#635BFF',
  Class: '#8B5CF6',
  Assignment: '#F59E0B',
  Exam: '#EF4444',
  Practical: '#14B8A6',
  Personal: '#64748B',
  Break: '#22C55E',
}

export const CATEGORY_LABELS = {
  college: {
    level: 'Semester',
    units: 'Courses',
    assessment: 'CATs',
    context: 'College',
  },
  tvet: {
    level: 'Term',
    units: 'CBET units',
    assessment: 'Competency checks',
    context: 'TVET',
  },
  university: {
    level: 'Academic year',
    units: 'Modules',
    assessment: 'Coursework',
    context: 'University',
  },
  'high-school': {
    level: 'Grade',
    units: 'Subjects',
    assessment: 'Homework',
    context: 'High school',
  },
  'self-learning': {
    level: 'Roadmap stage',
    units: 'Skills',
    assessment: 'Projects',
    context: 'Self-learning',
  },
}

export const initialState: AppState = {
  onboarded: false,
  settings: {
    name: '',
    category: 'college',
    institution: '',
    program: '',
    level: '',
    roadmap: '',
    dailyGoal: 2,
    weeklyGoal: 10,
    sessionDuration: 45,
    breakDuration: 15,
    timezone: 'Africa/Nairobi',
    theme: 'light',
    availability: [],
    notifications: {
      'Study reminders': true,
      'Assignment deadlines': true,
      'Exam reminders': true,
      'Goal reminders': true,
      'Missed sessions': true,
      'Rescheduled sessions': true,
    },
  },
  courses: [],
  tasks: [],
  events: [],
  sessions: [],
  goals: [],
  notes: [],
  flashcardSets: [],
  flashcards: [],
  questions: [],
  notifications: [],
  activity: [],
  streak: 0,
}
