import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flame,
  ListTodo,
  NotebookPen,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react'
import { Badge, Button, Card, ColorDot, EmptyState, PageHeader, ProgressBar, SectionHeading, StatCard } from '../components/ui'
import { CATEGORY_LABELS, EVENT_COLORS } from '../lib/data'
import { formatDate, formatHours, formatMinutes, relativeDate, todayKey, uid, weekDates } from '../lib/format'
import { useStore } from '../lib/store'

export default function Dashboard() {
  const { state, setState, navigate, openModal } = useStore()
  const { settings } = state
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const week = weekDates()
  const today = todayKey()
  const todayEvents = state.events.filter((event) => event.date === today).sort((a, b) => a.start.localeCompare(b.start))
  const todayMinutes = state.activity.find((day) => day.date === today)?.minutes ?? 0
  const weekMinutes = state.activity.filter((day) => week.includes(day.date)).reduce((total, day) => total + day.minutes, 0)
  const completedTasks = state.tasks.filter((task) => task.status === 'completed').length
  const goalTarget = Math.max(0.5, settings.weeklyGoal)
  const dailyTarget = Math.max(0.5, settings.dailyGoal)
  const goalPercent = Math.min(100, (weekMinutes / 60 / goalTarget) * 100)
  const weekActivity = week.map((date) => state.activity.find((day) => day.date === date)?.minutes ?? 0)
  const maxActivity = Math.max(...weekActivity, 60)

  const deadlines = [
    ...state.tasks.filter((task) => task.status !== 'completed').map((task) => ({
      id: task.id, title: task.title, date: task.deadline, type: task.category, courseId: task.courseId, kind: 'task' as const,
    })),
    ...state.events.filter((event) => event.type === 'Exam' || event.type === 'Assignment').map((event) => ({
      id: event.id, title: event.title, date: event.date, type: event.type, courseId: event.courseId, kind: 'event' as const,
    })),
  ].filter((item) => item.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5)

  const weakestCourse = [...state.courses].sort((a, b) => a.progress - b.progress)[0]
  const weakestTopic = weakestCourse?.topics.find((topic) => topic.status === 'Learning' || topic.status === 'Practicing')
  const nextSession = state.sessions.filter((session) => session.status === 'planned' && session.date >= today).sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`))[0]
  const firstName = settings.name.split(' ')[0]
  const categoryLabel = CATEGORY_LABELS[settings.category]

  const startEvent = (event: (typeof todayEvents)[number]) => {
    const existing = state.sessions.find((session) => session.date === event.date && session.start === event.start && session.courseId === event.courseId)
    if (existing) { navigate('focus', { sessionId: existing.id }); return }
    const id = uid('session')
    setState((current) => ({
      ...current,
      sessions: [{
        id, courseId: event.courseId, topic: event.topic, date: event.date, start: event.start,
        plannedMinutes: Math.max(15, event.duration), actualMinutes: 0, status: 'planned',
        objective: `Focused work for ${event.title}.`,
      }, ...current.sessions],
    }))
    navigate('focus', { sessionId: id })
  }

  const quickActions = [
    { label: 'Add course', icon: BookOpen, action: () => openModal('course') },
    { label: 'Add task', icon: ListTodo, action: () => openModal('task') },
    { label: 'Schedule session', icon: CalendarDays, action: () => openModal('session') },
    { label: 'Generate study plan', icon: Sparkles, action: () => openModal('auto-schedule') },
    { label: 'Start focus session', icon: Timer, action: () => navigate('focus') },
  ]

  return (
    <div>
      <PageHeader
        eyebrow={categoryLabel.context + ' workspace'}
        title={<>{greetingText()}, {firstName} <span aria-hidden="true">👋</span></>}
        subtitle="Let's make today productive."
        action={<Button onClick={() => openModal('task')}><Plus size={16} /> New task</Button>}
      />

      <section className="hero-card" aria-label="Today overview">
        <div>
          <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 800, opacity: 0.85 }}>{formatDate(today, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h2 style={{ marginTop: 8 }}>You have {todayEvents.length} items on today’s schedule.</h2>
          <p style={{ marginTop: 6 }}>Keep the momentum going — small, steady sessions add up.</p>
          <div className="hero-meta">
            <div><strong>{formatMinutes(todayMinutes)}</strong><span>studied today</span></div>
            <div><strong>{state.streak} days</strong><span>current streak</span></div>
            <div><strong>{state.tasks.filter((task) => task.status !== 'completed').length}</strong><span>open tasks</span></div>
          </div>
          <div className="hero-actions" style={{ marginTop: 18 }}>
            <Button variant="secondary" onClick={() => navigate('focus')}><Play size={15} /> Start focus</Button>
            <Button variant="ghost" onClick={() => openModal('auto-schedule')}><Sparkles size={15} /> Auto-schedule</Button>
          </div>
        </div>
        <div style={{ width: 180, display: 'grid', gap: 10, position: 'relative', zIndex: 1 }}>
          {[{ label: 'Daily goal', value: Math.min(100, (todayMinutes / 60 / dailyTarget) * 100), color: 'rgba(255,255,255,0.95)' }, { label: 'Weekly goal', value: goalPercent, color: 'rgba(255,255,255,0.65)' }].map((item) => (
            <div key={item.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: 5 }}><span>{item.label}</span><strong>{Math.round(item.value)}%</strong></div>
              <ProgressBar value={item.value} color={item.color} label={item.label} />
            </div>
          ))}
        </div>
      </section>

      <div className="grid-4">
        <StatCard label="Study time today" value={formatMinutes(todayMinutes)} detail={`${dailyTarget}h daily goal`} icon={<Clock3 size={20} />} tone="primary" />
        <StatCard label="Weekly study hours" value={formatHours(weekMinutes)} detail={`${settings.weeklyGoal}h weekly target`} icon={<TrendingUp size={20} />} tone="teal" />
        <StatCard label="Completed tasks" value={`${completedTasks}/${state.tasks.length}`} detail={`${state.tasks.filter((task) => task.status === 'in-progress').length} in progress`} icon={<CheckCircle2 size={20} />} tone="success" />
        <StatCard label="Current streak" value={`${state.streak} days`} detail="Keep it going" icon={<Flame size={20} />} tone="warning" />
      </div>

      <div className="dashboard-grid">
        <div className="stack">
          <Card>
            <SectionHeading title="Today’s schedule" subtitle="Your planned classes, sessions and commitments." action={<Button variant="ghost" size="sm" onClick={() => navigate('planner')}>Open planner <ArrowRight size={14} /></Button>} />
            {todayEvents.length ? (
              <div className="list">
                {todayEvents.map((event) => {
                  const course = state.courses.find((item) => item.id === event.courseId)
                  return (
                    <div key={event.id} className="list-row">
                      <span className="time-chip">{event.start}</span>
                      <div className="list-row-main">
                        <strong>{event.title}</strong>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <ColorDot color={EVENT_COLORS[event.type] ?? '#635BFF'} size={7} />
                          {course?.name ?? 'Personal'} {event.topic ? `· ${event.topic}` : ''}
                        </span>
                      </div>
                      <div className="list-row-side"><strong>{formatMinutes(event.duration)}</strong><span>{event.type}</span></div>
                      <Button size="sm" variant={event.type === 'Study' ? 'primary' : 'soft'} onClick={() => event.type === 'Study' ? startEvent(event) : openModal('event', { eventId: event.id })}>
                        {event.type === 'Study' ? <Play size={13} /> : null}{event.type === 'Study' ? 'Start' : 'Details'}
                      </Button>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="empty-state"><div className="empty-icon"><CalendarDays size={22} /></div><h3>Nothing scheduled today</h3><p>Add a session or open the planner to build your day.</p><Button onClick={() => openModal('event')}>Create event</Button></div>
            )}
          </Card>

          <Card>
            <SectionHeading title="Weekly study activity" subtitle="Minutes logged Monday through Sunday." action={<Badge tone="primary">{formatHours(weekMinutes)} total</Badge>} />
            <div className="chart-wrap">
              <div className="bar-chart">
                {dayNames.map((day, index) => (
                  <div key={day} className="bar-column" title={`${day}: ${weekActivity[index]} minutes`}>
                    <div className="bar-stack">
                      <div className="bar-actual" style={{ height: `${Math.max(3, (weekActivity[index] / maxActivity) * 100)}%` }} />
                    </div>
                    <span className="bar-label">{day}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="legend"><span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--primary)' }} /> Actual study time</span></div>
          </Card>

          <Card>
            <SectionHeading title="Course progress" subtitle="Where you are across your learning areas." action={<Button variant="ghost" size="sm" onClick={() => navigate('learning')}>View all <ArrowRight size={14} /></Button>} />
            <div className="course-progress-grid">
              {state.courses.length ? state.courses.slice(0, 4).map((course) => (
                <button key={course.id} type="button" className="card card-padded" style={{ textAlign: 'left', borderColor: 'var(--border)' }} onClick={() => navigate('learning', { courseId: course.id })}>
                  <div className="course-mini">
                    <span className="course-swatch" style={{ background: course.color }}>{course.name.charAt(0)}</span>
                    <div style={{ flex: 1, minWidth: 0 }}><strong style={{ fontSize: '0.82rem', display: 'block' }}>{course.name}</strong><span style={{ color: 'var(--muted)', fontSize: '0.7rem' }}>{course.code}</span></div>
                  </div>
                  <div style={{ marginTop: 12 }}><ProgressBar value={course.progress} color={course.color} label={`${course.name} progress`} /></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.74rem', color: 'var(--muted)' }}><span>{course.topics.filter((topic) => topic.status === 'Mastered').length}/{course.topics.length} topics</span><strong style={{ color: 'var(--text)' }}>{course.progress}%</strong></div>
                </button>
              )) : <EmptyState icon={<BookOpen size={22} />} title="No courses yet" description="Add your first learning area to track progress." action={<Button onClick={() => openModal('course')}>Add course</Button>} />}
            </div>
          </Card>
        </div>

        <div className="stack">
          <Card>
            <SectionHeading title="Upcoming deadlines" action={<Button variant="ghost" size="sm" onClick={() => navigate('tasks')}>View tasks</Button>} />
            {deadlines.length ? (
              <div className="list">
                {deadlines.map((item) => {
                  const course = state.courses.find((courseItem) => courseItem.id === item.courseId)
                  return (
                    <button key={item.id} type="button" className="list-row" style={{ width: '100%', textAlign: 'left' }} onClick={() => item.kind === 'event' ? openModal('event', { eventId: item.id }) : navigate('tasks', { taskId: item.id })}>
                      <span className={`badge badge-${item.type === 'Exam' ? 'danger' : item.type === 'Assignment' ? 'warning' : 'primary'}`}>{item.type}</span>
                      <div className="list-row-main"><strong>{item.title}</strong><span>{course?.name ?? 'Personal'}</span></div>
                      <div className="list-row-side"><strong>{formatDate(item.date)}</strong><span>{relativeDate(item.date)}</span></div>
                    </button>
                  )
                })}
              </div>
            ) : <p style={{ color: 'var(--muted)' }}>No upcoming deadlines.</p>}
          </Card>

          <Card>
            <SectionHeading title="Weekly goal" subtitle={`${settings.weeklyGoal} hours target`} />
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '2rem', fontWeight: 800 }}>{(weekMinutes / 60).toFixed(1)}</span>
              <span style={{ color: 'var(--muted)' }}>of {goalTarget} hours</span>
            </div>
            <div style={{ marginTop: 12 }}><ProgressBar value={goalPercent} color="var(--primary)" height={10} label="Weekly study goal" /></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, color: 'var(--muted)', fontSize: '0.75rem' }}><span>{Math.round(goalPercent)}% complete</span><span>{Math.max(0, goalTarget - weekMinutes / 60).toFixed(1)}h to go</span></div>
            <Button variant="soft" full style={{ marginTop: 16 }} onClick={() => navigate('goals')}><Target size={15} /> Manage goals</Button>
          </Card>

          <Card>
            <SectionHeading title="Smart recommendations" subtitle="Based on your current progress." />
            <div className="stack" style={{ gap: 10 }}>
              <div className="recommendation">
                <span className="recommendation-icon"><CalendarDays size={17} /></span>
                <div><strong>{deadlines[0]?.title ?? 'Plan your next deadline'}</strong><p>{deadlines[0] ? `${relativeDate(deadlines[0].date)} — break it into smaller work blocks.` : 'Add a task to get deadline reminders.'}</p></div>
              </div>
              <div className="recommendation">
                <span className="recommendation-icon"><RotateCcw size={17} /></span>
                <div><strong>Revise {weakestTopic?.name ?? weakestCourse?.name ?? 'weak topics'}</strong><p>{weakestCourse ? `${weakestCourse.progress}% mastered in ${weakestCourse.name}.` : 'Add topics to track mastery.'}</p></div>
              </div>
              <div className="recommendation">
                <span className="recommendation-icon"><Timer size={17} /></span>
                <div><strong>{nextSession ? 'Start your next session' : 'Schedule a focus block'}</strong><p>{nextSession ? `${nextSession.topic} · ${formatDate(nextSession.date)} at ${nextSession.start}.` : 'A 25-minute session can build momentum.'}</p></div>
              </div>
            </div>
            <Button variant="secondary" full style={{ marginTop: 14 }} onClick={() => navigate('revision')}><RotateCcw size={15} /> Open revision center</Button>
          </Card>

          <Card>
            <SectionHeading title="Quick actions" />
            <div className="quick-action-grid">
              {quickActions.map((action) => {
                const Icon = action.icon
                return <button key={action.label} type="button" className="quick-action" onClick={action.action}><Icon size={16} />{action.label}</button>
              })}
            </div>
          </Card>

          <Card>
            <SectionHeading title="Study note" />
            <div className="insight"><NotebookPen size={17} /><div><strong>Capture what you learn</strong><p>Link notes to courses and topics so revision is faster later.</p></div></div>
            <Button variant="ghost" full style={{ marginTop: 10 }} onClick={() => openModal('note')}>Create a note <ArrowRight size={14} /></Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

function greetingText() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}
