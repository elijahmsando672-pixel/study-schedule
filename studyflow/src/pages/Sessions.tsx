import { useMemo, useState } from 'react'
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Flame,
  ListChecks,
  PauseCircle,
  Play,
  Plus,
  RotateCcw,
  Timer,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  PageHeader,
  ProgressBar,
  SearchInput,
  SectionHeading,
  Segmented,
  Select,
  StatCard,
  Toolbar,
} from '../components/ui'
import { formatDate, formatLongDate, formatMinutes, parseDate, relativeDate, todayKey, weekDates } from '../lib/format'
import { useStore } from '../lib/store'
import type { SessionStatus, StudySession } from '../lib/types'

type SessionTab = 'planned' | 'completed' | 'missed' | 'rescheduled'
type SessionFilter = 'all' | 'today' | 'week' | 'upcoming' | 'completed' | 'missed'

const tabs: { value: SessionTab; label: string }[] = [
  { value: 'planned', label: 'Planned' },
  { value: 'completed', label: 'Completed' },
  { value: 'missed', label: 'Missed' },
  { value: 'rescheduled', label: 'Rescheduled' },
]

const filters: { value: SessionFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'missed', label: 'Missed' },
]

function statusTone(status: SessionStatus): 'primary' | 'success' | 'danger' | 'warning' {
  if (status === 'completed') return 'success'
  if (status === 'missed') return 'danger'
  if (status === 'rescheduled') return 'warning'
  return 'primary'
}

function statusLabel(status: SessionStatus): string {
  return status === 'planned' ? 'Planned' : status === 'completed' ? 'Completed' : status === 'missed' ? 'Missed' : 'Rescheduled'
}

export default function Sessions() {
  const { state, setState, navigate, openModal, notify } = useStore()
  const [tab, setTab] = useState<SessionTab>('planned')
  const [filter, setFilter] = useState<SessionFilter>('all')
  const [search, setSearch] = useState('')
  const [courseId, setCourseId] = useState('')
  const [detailId, setDetailId] = useState<string | null>(null)

  const today = todayKey()
  const week = useMemo(() => weekDates(parseDate(today)), [today])
  const detail = state.sessions.find((session) => session.id === detailId)
  const detailCourse = state.courses.find((course) => course.id === detail?.courseId)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return state.sessions
      .filter((session) => {
        if (query && !`${session.topic} ${session.objective}`.toLowerCase().includes(query)) return false
        if (courseId && session.courseId !== courseId) return false
        if (session.status !== tab) return false
        if (filter === 'today') return session.date === today
        if (filter === 'week') return week.includes(session.date)
        if (filter === 'upcoming') return session.date > today
        return true
      })
      .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`))
  }, [state.sessions, search, courseId, filter, tab, today, week])

  const completed = state.sessions.filter((session) => session.status === 'completed')
  const planned = state.sessions.filter((session) => session.status === 'planned')
  const missed = state.sessions.filter((session) => session.status === 'missed')
  const todaySessions = state.sessions.filter((session) => session.date === today && session.status !== 'missed')
  const loggedMinutes = completed.reduce((total, session) => total + session.actualMinutes, 0)
  const plannedMinutes = state.sessions.reduce((total, session) => total + session.plannedMinutes, 0)
  const completionRate = state.sessions.length ? Math.round((completed.length / state.sessions.length) * 100) : 0

  const markMissed = (session: StudySession) => {
    openModal('confirm', {
      title: 'Mark session as missed?',
      message: `“${session.topic || 'This session'}” will be recorded as missed. You can reschedule it afterwards.`,
      confirmLabel: 'Mark missed',
      onConfirm: () => {
        setState((current) => ({
          ...current,
          sessions: current.sessions.map((item) => item.id === session.id ? { ...item, status: 'missed', actualMinutes: 0 } : item),
          notifications: [{
            id: `not-${Date.now()}`,
            title: 'Session marked missed',
            body: `${session.topic} was skipped. Reschedule it to stay on track.`,
            category: 'Missed sessions' as const,
            time: 'Just now',
            read: false,
          }, ...current.notifications],
        }))
        if (detailId === session.id) setDetailId(null)
        notify('Session marked as missed.', 'info')
      },
    })
  }

  const startSession = (session: StudySession) => navigate('focus', { sessionId: session.id })

  const renderCard = (session: StudySession) => {
    const course = state.courses.find((item) => item.id === session.courseId)
    const color = course?.color ?? 'var(--primary)'
    return (
      <Card key={session.id} className="session-card">
        <div className="session-card-top">
          <div className="course-mini" style={{ minWidth: 0 }}>
            <span className="course-swatch" style={{ background: color, width: 34, height: 34, fontSize: '0.7rem' }}>
              {course?.code.slice(0, 2) ?? 'ST'}
            </span>
            <div style={{ minWidth: 0 }}>
              <p className="eyebrow" style={{ margin: 0 }}>{course?.code ?? 'Independent study'}</p>
              <p className="session-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{session.topic}</p>
            </div>
          </div>
          <Badge tone={statusTone(session.status)}>{statusLabel(session.status)}</Badge>
        </div>

        <p style={{ color: 'var(--muted)', fontSize: '0.78rem', minHeight: 36 }}>
          {session.objective || 'No objective recorded for this session.'}
        </p>

        <div className="session-meta">
          <div><span>Date</span><strong>{formatDate(session.date, { weekday: 'short', month: 'short', day: 'numeric' })}</strong></div>
          <div><span>Time</span><strong>{session.start}</strong></div>
          <div><span>Planned</span><strong>{formatMinutes(session.plannedMinutes)}</strong></div>
          <div><span>Actual</span><strong>{session.actualMinutes ? formatMinutes(session.actualMinutes) : '—'}</strong></div>
        </div>

        {session.status === 'completed' && (
          <ProgressBar
            value={(session.actualMinutes / Math.max(1, session.plannedMinutes)) * 100}
            color={color}
            height={5}
            label={`${session.topic} completion`}
          />
        )}

        <div className="session-actions">
          {session.status === 'planned' && (
            <>
              <Button size="sm" onClick={() => startSession(session)}><Play size={14} /> Start</Button>
              <Button size="sm" variant="soft" onClick={() => openModal('session-complete', { sessionId: session.id })}><CheckCircle2 size={14} /> Complete</Button>
              <Button size="sm" variant="secondary" onClick={() => markMissed(session)}><PauseCircle size={14} /> Skip</Button>
            </>
          )}
          {session.status === 'missed' && (
            <Button size="sm" variant="soft" onClick={() => openModal('reschedule', { sessionId: session.id })}><RotateCcw size={14} /> Reschedule</Button>
          )}
          {session.status === 'rescheduled' && (
            <>
              <Button size="sm" onClick={() => startSession(session)}><Play size={14} /> Start</Button>
              <Button size="sm" variant="secondary" onClick={() => openModal('reschedule', { sessionId: session.id })}><CalendarClock size={14} /> Move again</Button>
            </>
          )}
          {session.status === 'planned' && (
            <Button size="sm" variant="ghost" onClick={() => openModal('reschedule', { sessionId: session.id })}><CalendarClock size={14} /> Reschedule</Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setDetailId(session.id)}><Eye size={14} /> Details</Button>
        </div>
      </Card>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Study sessions"
        title="Your study schedule"
        subtitle="Plan focused blocks, track actual time and keep every session accountable."
        action={
          <>
            <Button variant="secondary" onClick={() => navigate('focus')}><Timer size={16} /> Focus mode</Button>
            <Button onClick={() => openModal('session')}><Plus size={16} /> Schedule session</Button>
          </>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Planned sessions" value={String(planned.length)} detail={`${todaySessions.length} scheduled for today`} icon={<CalendarDays size={20} />} tone="primary" />
        <StatCard label="Completed" value={String(completed.length)} detail={`${completionRate}% of all sessions`} icon={<CheckCircle2 size={20} />} tone="success" />
        <StatCard label="Time logged" value={formatMinutes(loggedMinutes)} detail={`of ${formatMinutes(plannedMinutes)} planned`} icon={<Clock3 size={20} />} tone="teal" />
        <StatCard label="Needs attention" value={String(missed.length)} detail="Missed sessions to recover" icon={<Flame size={20} />} tone="danger" />
      </div>

      <div style={{ marginBottom: 16 }}>
      <Card>
        <div className="planner-toolbar">
          <Segmented options={tabs} value={tab} onChange={setTab} label="Session status" />
          <Badge tone="neutral"><ListChecks size={12} /> {filtered.length} shown</Badge>
        </div>
        <Toolbar>
          <div className="filter-chips">
            {filters.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`filter-chip${filter === option.value ? ' is-active' : ''}`}
                aria-pressed={filter === option.value}
                onClick={() => {
                  setFilter(option.value)
                  if (option.value === 'completed') setTab('completed')
                  if (option.value === 'missed') setTab('missed')
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
          <SearchInput value={search} onChange={setSearch} placeholder="Search sessions…" />
          <Select value={courseId} onChange={(event) => setCourseId(event.target.value)} aria-label="Filter by course">
            <option value="">All courses</option>
            {state.courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
          </Select>
        </Toolbar>
      </Card>
      </div>

      {filtered.length ? (
        <div className="grid-3">
          {filtered.map(renderCard)}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={<CalendarClock size={22} />}
            title="No sessions in this view"
            description="Try another status or filter, or schedule a new focused study block."
            action={<Button onClick={() => openModal('session')}><Plus size={15} /> Schedule session</Button>}
          />
        </Card>
      )}

      {detail && (
        <Modal
          title={detail.topic}
          description={`${detailCourse?.name ?? 'Independent study'} · ${formatLongDate(detail.date)} at ${detail.start}`}
          onClose={() => setDetailId(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDetailId(null)}>Close</Button>
              {detail.status !== 'completed' && (
                <>
                  <Button variant="secondary" onClick={() => openModal('reschedule', { sessionId: detail.id })}><CalendarClock size={15} /> Reschedule</Button>
                  <Button onClick={() => openModal('session-complete', { sessionId: detail.id })}><CheckCircle2 size={15} /> Complete</Button>
                </>
              )}
            </>
          }
        >
          <div className="stack" style={{ gap: 14 }}>
            <div className="task-tags">
              <Badge tone={statusTone(detail.status)}>{relativeDate(detail.date)}</Badge>
              <Badge tone="neutral"><Clock3 size={12} /> Planned {formatMinutes(detail.plannedMinutes)}</Badge>
              {detail.actualMinutes > 0 && <Badge tone="success">Actual {formatMinutes(detail.actualMinutes)}</Badge>}
            </div>
            <div>
              <p className="eyebrow">Objective</p>
              <p style={{ marginTop: 6 }}>{detail.objective}</p>
            </div>
            <div className="list">
              <div className="list-row"><div className="list-row-main"><span>Course</span></div><strong>{detailCourse?.name ?? '—'}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Topic</span></div><strong>{detail.topic || 'General study'}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Scheduled</span></div><strong>{formatLongDate(detail.date)} · {detail.start}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Status</span></div><strong>{statusLabel(detail.status)}</strong></div>
              {detail.completedAt && <div className="list-row"><div className="list-row-main"><span>Completed on</span></div><strong>{formatDate(detail.completedAt)}</strong></div>}
            </div>
            <SectionHeading title="Session progress" subtitle="Actual time compared with your plan." />
            <ProgressBar
              value={(detail.actualMinutes / Math.max(1, detail.plannedMinutes)) * 100}
              color={detailCourse?.color}
              height={9}
              label="Session progress"
            />
            {detail.status !== 'completed' && detail.status !== 'missed' && (
              <div className="row-actions">
                <Button size="sm" variant="ghost" onClick={() => markMissed(detail)}><XCircle size={14} /> Mark missed</Button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
