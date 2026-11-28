import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  Plus,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  PageHeader,
  ProgressBar,
  SearchInput,
  SectionHeading,
  Segmented,
  Select,
  StatCard,
  Toolbar,
} from '../components/ui'
import { CATEGORY_LABELS } from '../lib/data'
import { formatDate, formatHours, formatMinutes, relativeDate, todayKey } from '../lib/format'
import { useStore } from '../lib/store'
import type { Task, Topic, TopicStatus } from '../lib/types'

type CourseTab = 'overview' | 'topics' | 'tasks' | 'sessions' | 'resources' | 'progress'

const tabOptions: { value: CourseTab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'topics', label: 'Topics' },
  { value: 'tasks', label: 'Tasks' },
  { value: 'sessions', label: 'Study Sessions' },
  { value: 'resources', label: 'Resources' },
  { value: 'progress', label: 'Progress' },
]
const topicStatuses: TopicStatus[] = ['Not Started', 'Learning', 'Practicing', 'Mastered']
const statusProgress: Record<TopicStatus, number> = {
  'Not Started': 0,
  Learning: 40,
  Practicing: 75,
  Mastered: 100,
}

function statusTone(status: TopicStatus): 'neutral' | 'primary' | 'teal' | 'success' {
  if (status === 'Mastered') return 'success'
  if (status === 'Practicing') return 'teal'
  if (status === 'Learning') return 'primary'
  return 'neutral'
}

function recalculateProgress(topics: Topic[]) {
  if (!topics.length) return 0
  return Math.round(topics.reduce((total, topic) => total + topic.progress, 0) / topics.length)
}

export default function Learning() {
  const { state, setState, route, navigate, openModal, notify } = useStore()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'attention' | 'complete'>('all')
  const [sort, setSort] = useState<'progress' | 'name' | 'deadline'>('progress')
  const [tab, setTab] = useState<CourseTab>('overview')
  const labels = CATEGORY_LABELS[state.settings.category]

  useEffect(() => {
    setTab('overview')
  }, [route.courseId])

  const visibleCourses = useMemo(() => {
    const query = search.trim().toLowerCase()
    return state.courses
      .filter((course) => {
        if (query && !`${course.name} ${course.code} ${course.description}`.toLowerCase().includes(query)) return false
        if (filter === 'active' && (course.progress <= 0 || course.progress >= 100)) return false
        if (filter === 'attention' && course.progress >= 50) return false
        if (filter === 'complete' && course.progress < 100) return false
        return true
      })
      .sort((a, b) => {
        if (sort === 'name') return a.name.localeCompare(b.name)
        if (sort === 'deadline') return (a.nextDeadline || '9999').localeCompare(b.nextDeadline || '9999')
        return b.progress - a.progress
      })
  }, [state.courses, search, filter, sort])

  const course = state.courses.find((item) => item.id === route.courseId)
  const courseTasks = course ? state.tasks.filter((task) => task.courseId === course.id) : []
  const courseSessions = course
    ? [...state.sessions.filter((session) => session.courseId === course.id)].sort((a, b) => b.date.localeCompare(a.date))
    : []
  const openTasks = courseTasks.filter((task) => task.status !== 'completed')
  const mastered = course?.topics.filter((topic) => topic.status === 'Mastered').length ?? 0

  const updateTopicStatus = (courseId: string, topicId: string, status: TopicStatus) => {
    setState((current) => ({
      ...current,
      courses: current.courses.map((item) => {
        if (item.id !== courseId) return item
        const topics = item.topics.map((topic) => topic.id === topicId
          ? { ...topic, status, progress: statusProgress[status] }
          : topic)
        return { ...item, topics, progress: recalculateProgress(topics) }
      }),
    }))
    notify('Topic progress updated.')
  }

  const removeTopic = (courseId: string, topicId: string, name: string) => {
    openModal('confirm', {
      title: 'Remove topic?',
      message: `“${name}” will be removed from this course.`,
      confirmLabel: 'Remove topic',
      onConfirm: () => {
        setState((current) => ({
          ...current,
          courses: current.courses.map((item) => {
            if (item.id !== courseId) return item
            const topics = item.topics.filter((topic) => topic.id !== topicId)
            return { ...item, topics, progress: recalculateProgress(topics) }
          }),
        }))
        notify('Topic removed.')
      },
    })
  }

  const toggleTask = (task: Task) => {
    const status = task.status === 'completed' ? 'todo' : 'completed'
    setState((current) => ({
      ...current,
      tasks: current.tasks.map((item) => item.id === task.id ? { ...item, status } : item),
    }))
    notify(status === 'completed' ? 'Task completed.' : 'Task reopened.')
  }

  if (route.courseId && !course) {
    return (
      <div>
        <PageHeader title="Course not found" subtitle="This course is no longer in your learning plan." action={<Button variant="secondary" onClick={() => navigate('learning')}><ArrowLeft size={15} /> Back to courses</Button>} />
        <Card><EmptyState icon={<BookOpen size={22} />} title="Nothing to show" description="Choose another course from your learning library." action={<Button onClick={() => navigate('learning')}>View all courses</Button>} /></Card>
      </div>
    )
  }

  if (course) {
    const upcomingTasks = openTasks.sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4)
    const completedSessions = courseSessions.filter((session) => session.status === 'completed').length
    const plannedMinutes = courseSessions.filter((session) => session.status === 'planned').reduce((total, session) => total + session.plannedMinutes, 0)

    const resources: { id: string; title: string; kind: string; meta: string; icon: LucideIcon; action: () => void }[] = [
      ...state.notes.filter((note) => note.courseId === course.id).map((note) => ({
        id: note.id, title: note.title, kind: 'Note', meta: `${note.folder} · Updated ${relativeDate(note.updatedAt)}`,
        icon: FileText, action: () => navigate('notes'),
      })),
      ...state.flashcardSets.filter((set) => set.courseId === course.id).map((set) => ({
        id: set.id, title: set.title, kind: 'Flashcards',
        meta: `${state.flashcards.filter((card) => card.setId === set.id).length} cards · ${set.topic || 'All topics'}`,
        icon: Layers, action: () => navigate('revision'),
      })),
      {
        id: `${course.id}-questions`, title: `${course.name} practice questions`, kind: 'Quiz bank',
        meta: `${state.questions.filter((question) => question.courseId === course.id).length} questions available`,
        icon: ListChecks, action: () => navigate('revision'),
      },
      {
        id: `${course.id}-guide`, title: `${course.name} study guide`, kind: 'Template',
        meta: `Create a structured note for this ${labels.units.toLowerCase()}`,
        icon: BookOpen, action: () => openModal('note', { title: `${course.name} study guide`, courseId: course.id }),
      },
    ]

    let content = (
      <div className="grid-2">
        <Card>
          <SectionHeading title="About this course" subtitle={`${labels.units} · ${labels.assessment}`} />
          <p style={{ color: 'var(--muted)' }}>{course.description}</p>
          <div className="list" style={{ marginTop: 16 }}>
            <div className="list-row"><div className="list-row-main"><span>Next deadline</span></div><strong>{course.nextDeadline ? relativeDate(course.nextDeadline) : 'Not set'}</strong></div>
            <div className="list-row"><div className="list-row-main"><span>Weekly target</span></div><strong>{course.weeklyTarget} hours</strong></div>
            <div className="list-row"><div className="list-row-main"><span>Hours logged</span></div><strong>{formatHours(course.hoursCompleted)}</strong></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <div className="goal-value"><span>Course progress</span><strong>{course.progress}%</strong></div>
            <ProgressBar value={course.progress} color={course.color} />
          </div>
        </Card>
        <Card>
          <SectionHeading
            title="Up next"
            subtitle={`Open ${labels.assessment.toLowerCase()} for this course`}
            action={<Button size="sm" variant="soft" onClick={() => openModal('task', { courseId: course.id })}><Plus size={14} /> New task</Button>}
          />
          {upcomingTasks.length ? (
            <div className="list">
              {upcomingTasks.map((task) => (
                <div key={task.id} className="list-row">
                  <span className="time-chip">{formatDate(task.deadline)}</span>
                  <button type="button" className="list-row-main" style={{ background: 'transparent', border: 0, textAlign: 'left', color: 'inherit' }} onClick={() => openModal('task', { taskId: task.id })}>
                    <strong>{task.title}</strong>
                    <span>{task.category} · {formatMinutes(task.estimatedMinutes)}</span>
                  </button>
                  <Badge tone={task.priority === 'Urgent' ? 'danger' : task.priority === 'High' ? 'warning' : 'neutral'}>{task.priority}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<CheckCircle2 size={22} />} title="All caught up" description="No open tasks for this course right now." />
          )}
          <Button variant="ghost" size="sm" style={{ marginTop: 10 }} onClick={() => openModal('auto-schedule', { courseId: course.id })}><Sparkles size={14} /> Generate study blocks</Button>
        </Card>
      </div>
    )

    if (tab === 'topics') {
      content = (
        <Card>
          <SectionHeading
            title={`${labels.units} breakdown`}
            subtitle={`${mastered} of ${course.topics.length} mastered`}
            action={<Button size="sm" onClick={() => openModal('topic', { courseId: course.id })}><Plus size={15} /> Add topic</Button>}
          />
          {course.topics.length ? (
            <div className="list">
              {course.topics.map((topic) => (
                <div key={topic.id} className="list-row">
                  <div className="list-row-main">
                    <strong>{topic.name}</strong>
                    <div style={{ marginTop: 6 }}><ProgressBar value={topic.progress} color={course.color} height={5} /></div>
                  </div>
                  <Badge tone={statusTone(topic.status)}>{topic.status}</Badge>
                  <Select
                    value={topic.status}
                    onChange={(event) => updateTopicStatus(course.id, topic.id, event.target.value as TopicStatus)}
                    aria-label={`Status for ${topic.name}`}
                    style={{ minWidth: 150 }}
                  >
                    {topicStatuses.map((status) => <option key={status}>{status}</option>)}
                  </Select>
                  <div className="row-actions">
                    <IconButton label={`Remove ${topic.name}`} onClick={() => removeTopic(course.id, topic.id, topic.name)}><Trash2 size={16} /></IconButton>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Layers size={22} />} title="No topics yet" description={`Break this ${labels.units.toLowerCase().replace(/s$/, '')} into topics you can track.`} action={<Button onClick={() => openModal('topic', { courseId: course.id })}>Add first topic</Button>} />
          )}
        </Card>
      )
    }

    if (tab === 'tasks') {
      content = (
        <Card>
          <SectionHeading
            title={`${labels.assessment} and tasks`}
            subtitle={`${openTasks.length} open · ${courseTasks.length - openTasks.length} completed`}
            action={<Button size="sm" onClick={() => openModal('task', { courseId: course.id, deadline: course.nextDeadline || todayKey() })}><Plus size={15} /> New task</Button>}
          />
          {courseTasks.length ? (
            <div className="list">
              {[...courseTasks].sort((a, b) => a.deadline.localeCompare(b.deadline)).map((task) => (
                <div key={task.id} className="list-row task-row">
                  <button
                    type="button"
                    className={`task-check${task.status === 'completed' ? ' is-done' : ''}`}
                    aria-label={task.status === 'completed' ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    onClick={() => toggleTask(task)}
                  >
                    {task.status === 'completed' && <CheckCircle2 size={14} />}
                  </button>
                  <button type="button" className="list-row-main" style={{ background: 'transparent', border: 0, textAlign: 'left', color: 'inherit' }} onClick={() => openModal('task', { taskId: task.id })}>
                    <strong className={`task-title${task.status === 'completed' ? ' is-done' : ''}`}>{task.title}</strong>
                    <span>{task.category} · {task.topic || 'General'} · {formatMinutes(task.estimatedMinutes)}</span>
                  </button>
                  <Badge tone={task.status === 'completed' ? 'success' : task.priority === 'Urgent' ? 'danger' : 'neutral'}>
                    {task.status === 'completed' ? 'Done' : relativeDate(task.deadline)}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<ListChecks size={22} />} title="No tasks yet" description={`Add your first ${labels.assessment.toLowerCase()} or assignment for this course.`} action={<Button onClick={() => openModal('task', { courseId: course.id })}>Create task</Button>} />
          )}
        </Card>
      )
    }

    if (tab === 'sessions') {
      content = (
        <div className="stack" style={{ gap: 16 }}>
          <div className="grid-3">
            <StatCard label="Completed" value={String(completedSessions)} detail="Sessions finished" icon={<CheckCircle2 size={20} />} tone="success" />
            <StatCard label="Planned" value={String(courseSessions.filter((session) => session.status === 'planned').length)} detail="Ready to start" icon={<Clock3 size={20} />} tone="primary" />
            <StatCard label="Upcoming time" value={formatMinutes(plannedMinutes)} detail="Across planned sessions" icon={<CalendarClock size={20} />} tone="teal" />
          </div>
          <Card>
            <SectionHeading
              title="Study sessions"
              subtitle="Scheduled and completed work for this course"
              action={<Button size="sm" variant="soft" onClick={() => openModal('auto-schedule', { courseId: course.id })}><Sparkles size={14} /> Auto-schedule</Button>}
            />
            {courseSessions.length ? (
              <div className="list">
                {courseSessions.map((session) => (
                  <div key={session.id} className="list-row">
                    <span className="time-chip">{formatDate(session.date)}</span>
                    <div className="list-row-main">
                      <strong>{session.topic || 'Focused study'}</strong>
                      <span>{session.start} · {formatMinutes(session.plannedMinutes)} · {session.objective}</span>
                    </div>
                    <Badge tone={session.status === 'completed' ? 'success' : session.status === 'missed' ? 'danger' : session.status === 'rescheduled' ? 'warning' : 'primary'}>
                      {session.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={<Clock3 size={22} />} title="No sessions planned" description="Generate a study plan around your availability." action={<Button onClick={() => openModal('auto-schedule', { courseId: course.id })}>Auto-schedule</Button>} />
            )}
          </Card>
        </div>
      )
    }

    if (tab === 'resources') {
      content = (
        <Card>
          <SectionHeading title="Learning resources" subtitle={`Notes, practice sets and library material for ${course.name}`} />
          <div className="list">
            {resources.map((resource) => {
              const Icon = resource.icon
              return (
                <div key={resource.id} className="list-row">
                  <span className="stat-icon stat-primary" style={{ width: 36, height: 36 }}><Icon size={17} /></span>
                  <button type="button" className="list-row-main" style={{ background: 'transparent', border: 0, textAlign: 'left', color: 'inherit' }} onClick={resource.action}>
                    <strong>{resource.title}</strong>
                    <span>{resource.meta}</span>
                  </button>
                  <Badge tone="neutral">{resource.kind}</Badge>
                  <Button size="sm" variant="ghost" onClick={resource.action}>Open</Button>
                </div>
              )
            })}
          </div>
        </Card>
      )
    }

    if (tab === 'progress') {
      const counts: { label: string; value: number; color: string }[] = [
        { label: 'Mastered', value: course.topics.filter((topic) => topic.status === 'Mastered').length, color: 'var(--success)' },
        { label: 'Practicing', value: course.topics.filter((topic) => topic.status === 'Practicing').length, color: 'var(--secondary)' },
        { label: 'Learning', value: course.topics.filter((topic) => topic.status === 'Learning').length, color: 'var(--primary)' },
        { label: 'Not started', value: course.topics.filter((topic) => topic.status === 'Not Started').length, color: 'var(--border)' },
      ]
      content = (
        <div className="stack" style={{ gap: 16 }}>
          <div className="grid-2">
            <Card>
              <SectionHeading title="Completion" subtitle="Overall course progress" />
              <div className="donut-wrap">
                <div className="donut" style={{ background: `conic-gradient(${course.color} ${course.progress}%, var(--surface-2) 0)` }}>
                  <div className="donut-inner"><strong>{course.progress}%</strong><span>complete</span></div>
                </div>
                <div className="donut-legend">
                  {counts.map((item) => (
                    <div key={item.label} className="donut-legend-row">
                      <span className="legend-swatch" style={{ background: item.color }} />
                      <span>{item.label}</span>
                      <span>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
            <Card>
              <SectionHeading title="Study consistency" subtitle="Logged hours against your weekly target" />
              <div className="goal-value"><span>Hours completed</span><strong>{formatHours(course.hoursCompleted)}</strong></div>
              <ProgressBar value={Math.min(100, (course.hoursCompleted / Math.max(1, course.weeklyTarget * 8)) * 100)} color={course.color} height={12} />
              <p style={{ color: 'var(--muted)', fontSize: '0.74rem', marginTop: 8 }}>Target: {course.weeklyTarget} hours per week. Keep steady blocks across the term.</p>
              <div className="recommendation" style={{ marginTop: 16 }}>
                <span className="recommendation-icon"><Target size={16} /></span>
                <div><strong>Next milestone</strong><p>{course.nextDeadline ? `Complete your next checkpoint by ${formatDate(course.nextDeadline, { month: 'long', day: 'numeric' })}.` : 'Set a deadline to create a milestone.'}</p></div>
              </div>
            </Card>
          </div>
          <Card>
            <SectionHeading title="Topic mastery" subtitle="Progress across every topic in this course" />
            {course.topics.length ? (
              <div className="chart-wrap">
                <div className="bar-chart">
                  {course.topics.map((topic) => (
                    <div key={topic.id} className="bar-column">
                      <div className="bar-stack">
                        <div className="bar-actual" style={{ height: `${topic.progress}%`, background: course.color }} />
                        <div className="bar-planned" style={{ height: `${Math.max(0, 100 - topic.progress)}%` }} />
                      </div>
                      <span className="bar-label" title={topic.name}>{topic.name.split(' ').slice(0, 2).join(' ')}</span>
                    </div>
                  ))}
                </div>
                <div className="legend">
                  <span className="legend-item"><span className="legend-swatch" style={{ background: course.color }} /> Completed</span>
                  <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--surface-2)' }} /> Remaining</span>
                </div>
              </div>
            ) : (
              <EmptyState icon={<TrendingUp size={22} />} title="No progress data yet" description="Add topics to see your mastery chart." action={<Button onClick={() => openModal('topic', { courseId: course.id })}>Add topic</Button>} />
            )}
          </Card>
        </div>
      )
    }

    return (
      <div>
        <PageHeader
          eyebrow={`${labels.context} · ${labels.level}`}
          title={<span className="course-mini"><span className="course-swatch" style={{ background: course.color }}>{course.name.charAt(0)}</span>{course.name}</span>}
          subtitle={`${course.code} · ${course.topics.length} ${labels.units.toLowerCase()} · ${course.progress}% complete`}
          action={
            <>
              <Button variant="secondary" onClick={() => navigate('learning')}><ArrowLeft size={16} /> All {labels.units.toLowerCase()}</Button>
              <Button onClick={() => openModal('task', { courseId: course.id })}><Plus size={16} /> New task</Button>
            </>
          }
        />

        <div className="grid-4" style={{ marginBottom: 18 }}>
          <StatCard label="Overall progress" value={`${course.progress}%`} detail={`${mastered} topics mastered`} icon={<TrendingUp size={20} />} tone="primary" />
          <StatCard label="Hours logged" value={formatHours(course.hoursCompleted)} detail={`${course.weeklyTarget}h weekly target`} icon={<Clock3 size={20} />} tone="teal" />
          <StatCard label="Open tasks" value={String(openTasks.length)} detail={`${labels.assessment} and assignments`} icon={<ListChecks size={20} />} tone="warning" />
          <StatCard label="Next deadline" value={course.nextDeadline ? formatDate(course.nextDeadline) : '—'} detail={course.nextDeadline ? relativeDate(course.nextDeadline) : 'No deadline set'} icon={<CalendarClock size={20} />} tone="purple" />
        </div>

        <div style={{ marginBottom: 18 }}>
          <Segmented options={tabOptions} value={tab} onChange={setTab} label="Course sections" />
        </div>
        {content}
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="My learning"
        title="Your learning library"
        subtitle={`Track every ${labels.units.toLowerCase().replace(/s$/, '')}, topic and ${labels.assessment.toLowerCase()} in one place.`}
        action={<Button onClick={() => openModal('course')}><Plus size={16} /> New course</Button>}
      />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search courses or codes…" />
        <Select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} aria-label="Filter courses">
          <option value="all">All courses</option>
          <option value="active">In progress</option>
          <option value="attention">Needs attention</option>
          <option value="complete">Completed</option>
        </Select>
        <Select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} aria-label="Sort courses">
          <option value="progress">Highest progress</option>
          <option value="name">Name A–Z</option>
          <option value="deadline">Nearest deadline</option>
        </Select>
      </Toolbar>

      {visibleCourses.length ? (
        <div className="grid-3">
          {visibleCourses.map((item) => {
            const masteredCount = item.topics.filter((topic) => topic.status === 'Mastered').length
            return (
              <div key={item.id} className="card card-padded course-card">
                <div className="course-card-top">
                  <div className="course-mini">
                    <span className="course-swatch" style={{ background: item.color }}>{item.name.charAt(0)}</span>
                    <div>
                      <button type="button" style={{ background: 'transparent', border: 0, padding: 0, color: 'inherit', textAlign: 'left' }} onClick={() => navigate('learning', { courseId: item.id })}><h3>{item.name}</h3></button>
                      <span className="course-code">{item.code} · {labels.units}</span>
                    </div>
                  </div>
                  <Badge tone={item.progress >= 80 ? 'success' : item.progress >= 40 ? 'primary' : 'warning'}>{item.progress}%</Badge>
                </div>
                <p style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>{item.description}</p>
                <div>
                  <div className="goal-value"><span>Course progress</span><strong>{item.progress}%</strong></div>
                  <ProgressBar value={item.progress} color={item.color} />
                </div>
                <div className="course-meta">
                  <span><Layers size={14} /> {masteredCount}/{item.topics.length} topics</span>
                  <span><Clock3 size={14} /> {formatHours(item.hoursCompleted)} logged</span>
                  <span><CalendarClock size={14} /> {item.nextDeadline ? relativeDate(item.nextDeadline) : 'No deadline'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <Badge tone="neutral"><GraduationCap size={12} /> {labels.assessment}</Badge>
                  <Button size="sm" variant="soft" onClick={(event) => { event.stopPropagation(); navigate('learning', { courseId: item.id }) }}>
                    Open <ChevronRight size={14} />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={<BookOpen size={22} />}
            title={state.courses.length ? 'No courses match' : 'Start your learning library'}
            description={state.courses.length ? 'Try a different search or filter to find a course.' : `Add your first ${labels.units.toLowerCase().replace(/s$/, '')} to begin tracking progress.`}
            action={<Button onClick={() => openModal('course')}>New course</Button>}
          />
        </Card>
      )}
    </div>
  )
}
