import { useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ListTodo,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  ColorDot,
  EmptyState,
  IconButton,
  Modal,
  PageHeader,
  Segmented,
  SectionHeading,
  Select,
  Toolbar,
} from '../components/ui'
import { EVENT_COLORS } from '../lib/data'
import {
  addDays,
  formatDate,
  formatLongDate,
  formatMinutes,
  monthGrid,
  parseDate,
  relativeDate,
  toDateKey,
  todayKey,
  weekDates,
} from '../lib/format'
import { useStore } from '../lib/store'
import type { CalendarEvent, EventType } from '../lib/types'

type PlannerView = 'day' | 'week' | 'month' | 'agenda'

const eventTypes: EventType[] = ['Study', 'Class', 'Assignment', 'Exam', 'Practical', 'Personal', 'Break']
const viewOptions: { value: PlannerView; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'agenda', label: 'Agenda' },
]
const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function byStart(a: CalendarEvent, b: CalendarEvent) {
  return a.date.localeCompare(b.date) || a.start.localeCompare(b.start)
}

export default function Planner() {
  const { state, setState, openModal, notify } = useStore()
  const [view, setView] = useState<PlannerView>('week')
  const [cursor, setCursor] = useState(todayKey())
  const [activeTypes, setActiveTypes] = useState<EventType[]>(eventTypes)
  const [courseFilter, setCourseFilter] = useState('')
  const [detailsId, setDetailsId] = useState<string | null>(null)

  const today = todayKey()
  const cursorDate = parseDate(cursor)
  const week = weekDates(cursorDate)
  const month = monthGrid(cursorDate)
  const details = state.events.find((event) => event.id === detailsId)
  const detailsCourse = state.courses.find((course) => course.id === details?.courseId)

  const visibleEvents = useMemo(
    () => state.events
      .filter((event) => activeTypes.includes(event.type) && (!courseFilter || event.courseId === courseFilter))
      .sort(byStart),
    [state.events, activeTypes, courseFilter],
  )

  const dayEvents = visibleEvents.filter((event) => event.date === cursor)
  const weekEvents = visibleEvents.filter((event) => week.includes(event.date))
  const monthEvents = visibleEvents.filter((event) => month.includes(event.date))
  const agendaEvents = visibleEvents.filter((event) => event.date >= cursor).slice(0, 30)
  const todayEvents = state.events.filter((event) => event.date === today)
  const todayMinutes = todayEvents.reduce((total, event) => total + event.duration, 0)
  const nextEvent = state.events.filter((event) => event.date > today).sort(byStart)[0]

  const title = view === 'month'
    ? cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : view === 'week'
      ? `${formatDate(week[0], { month: 'short', day: 'numeric' })} – ${formatDate(week[6], { month: 'short', day: 'numeric', year: 'numeric' })}`
      : view === 'agenda'
        ? `From ${formatLongDate(cursor)}`
        : formatLongDate(cursor)

  const shift = (direction: number) => {
    if (view === 'month') {
      setCursor(toDateKey(new Date(cursorDate.getFullYear(), cursorDate.getMonth() + direction, 1)))
      return
    }
    setCursor(addDays(direction * (view === 'week' ? 7 : view === 'agenda' ? 7 : 1), cursorDate))
  }

  const toggleType = (type: EventType) => {
    setActiveTypes((current) => current.includes(type) ? current.filter((item) => item !== type) : [...current, type])
  }

  const eventStyle = (event: CalendarEvent) => ({ borderLeftColor: EVENT_COLORS[event.type] ?? 'var(--primary)' })

  const deleteEvent = (event: CalendarEvent) => {
    openModal('confirm', {
      title: 'Delete event?',
      message: `“${event.title}” will be removed from your planner. This cannot be undone.`,
      confirmLabel: 'Delete event',
      onConfirm: () => {
        setState((current) => ({ ...current, events: current.events.filter((item) => item.id !== event.id) }))
        setDetailsId(null)
        notify('Event deleted.')
      },
    })
  }

  const renderEventChip = (event: CalendarEvent, limitKey: string) => (
    <button
      key={`${limitKey}-${event.id}`}
      type="button"
      className="calendar-event"
      style={eventStyle(event)}
      onClick={() => setDetailsId(event.id)}
      title={`${event.title} · ${event.start}–${event.end}`}
    >
      {event.start} {event.title}
    </button>
  )

  return (
    <div>
      <PageHeader
        eyebrow="My planner"
        title="Plan your time"
        subtitle="Keep classes, deadlines and focused study blocks in one clear view."
        action={
          <>
            <Button variant="secondary" onClick={() => openModal('auto-schedule')}><Sparkles size={16} /> Auto-schedule</Button>
            <Button onClick={() => openModal('event', { date: cursor })}><Plus size={16} /> Create event</Button>
          </>
        }
      />

      <div className="planner-layout">
        <div className="stack" style={{ gap: 16 }}>
          <Toolbar>
            <Segmented options={viewOptions} value={view} onChange={setView} label="Planner view" />
            <div className="planner-date" style={{ marginLeft: 'auto' }}>
              <IconButton label="Previous period" onClick={() => shift(-1)}><ChevronLeft size={18} /></IconButton>
              <span>{title}</span>
              <IconButton label="Next period" onClick={() => shift(1)}><ChevronRight size={18} /></IconButton>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setCursor(today)}>Today</Button>
          </Toolbar>

          {view === 'week' && (
            <Card padded={false}>
              <div className="calendar-grid">
                {weekdayLabels.map((label) => <div key={label} className="calendar-weekday">{label}</div>)}
                {week.map((date) => {
                  const events = visibleEvents.filter((event) => event.date === date)
                  return (
                    <div key={date} className={`calendar-day${date === today ? ' is-today' : ''}`}>
                      <button
                        type="button"
                        className="day-number"
                        onClick={() => { setCursor(date); setView('day') }}
                        aria-label={`Open ${formatLongDate(date)}`}
                      >
                        {parseDate(date).getDate()}
                      </button>
                      {events.slice(0, 3).map((event) => renderEventChip(event, 'week'))}
                      {events.length > 3 && <span className="more-events">+{events.length - 3} more</span>}
                    </div>
                  )
                })}
              </div>
            </Card>
          )}

          {view === 'month' && (
            <Card padded={false}>
              <div className="calendar-grid">
                {weekdayLabels.map((label) => <div key={label} className="calendar-weekday">{label}</div>)}
                {month.map((date) => {
                  const events = visibleEvents.filter((event) => event.date === date)
                  const outside = parseDate(date).getMonth() !== cursorDate.getMonth()
                  return (
                    <div key={date} className={`calendar-day${outside ? ' is-outside' : ''}${date === today ? ' is-today' : ''}`}>
                      <button
                        type="button"
                        className="day-number"
                        onClick={() => { setCursor(date); setView('day') }}
                        aria-label={`Open ${formatLongDate(date)}`}
                      >
                        {parseDate(date).getDate()}
                      </button>
                      {events.slice(0, 2).map((event) => renderEventChip(event, 'month'))}
                      {events.length > 2 && <span className="more-events">+{events.length - 2} more</span>}
                    </div>
                  )
                })}
              </div>
            </Card>
          )}

          {view === 'day' && (
            <Card>
              <SectionHeading
                title={`${dayEvents.length} scheduled ${dayEvents.length === 1 ? 'event' : 'events'}`}
                subtitle={`${formatMinutes(dayEvents.reduce((total, event) => total + event.duration, 0))} planned · ${formatLongDate(cursor)}`}
                action={<Button size="sm" variant="soft" onClick={() => openModal('event', { date: cursor })}><Plus size={14} /> Add to this day</Button>}
              />
              {dayEvents.length ? (
                <div className="timeline">
                  {dayEvents.map((event) => {
                    const course = state.courses.find((item) => item.id === event.courseId)
                    return (
                      <div key={event.id} className="timeline-row">
                        <span className="timeline-time">{event.start}</span>
                        <button type="button" className="timeline-card" style={eventStyle(event)} onClick={() => setDetailsId(event.id)}>
                          <strong>{event.title}</strong>
                          <span>
                            {event.end} · {formatMinutes(event.duration)} · {event.type}
                            {course ? ` · ${course.name}` : ''}
                          </span>
                        </button>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <EmptyState
                  icon={<CalendarDays size={22} />}
                  title="Nothing scheduled"
                  description="This day is open. Add an event or let StudyFlow build a study plan for you."
                  action={<Button onClick={() => openModal('event', { date: cursor })}>Create event</Button>}
                />
              )}
            </Card>
          )}

          {view === 'agenda' && (
            <Card>
              <SectionHeading
                title="Upcoming agenda"
                subtitle={`${agendaEvents.length} events from ${formatDate(cursor)}`}
                action={<Button size="sm" variant="soft" onClick={() => openModal('auto-schedule')}><Sparkles size={14} /> Generate plan</Button>}
              />
              {agendaEvents.length ? (
                <div className="list">
                  {agendaEvents.map((event) => {
                    const course = state.courses.find((item) => item.id === event.courseId)
                    return (
                      <div key={event.id} className="list-row">
                        <span className="time-chip" style={{ color: EVENT_COLORS[event.type] }}>{formatDate(event.date)}</span>
                        <button type="button" className="list-row-main" style={{ background: 'transparent', border: 0, textAlign: 'left', color: 'inherit' }} onClick={() => setDetailsId(event.id)}>
                          <strong>{event.title}</strong>
                          <span>{event.start}–{event.end} · {event.type} · {formatMinutes(event.duration)}</span>
                        </button>
                        <div className="list-row-side">
                          <strong>{relativeDate(event.date)}</strong>
                          <span>{course?.name ?? 'Personal'}</span>
                        </div>
                        <div className="row-actions">
                          <IconButton label="Edit event" onClick={() => openModal('event', { eventId: event.id })}><Pencil size={16} /></IconButton>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <EmptyState
                  icon={<CalendarDays size={22} />}
                  title="Your agenda is clear"
                  description="No events match the current filters. Try another date or add something new."
                  action={<Button onClick={() => openModal('event', { date: cursor })}>Create event</Button>}
                />
              )}
            </Card>
          )}
        </div>

        <div className="stack">
          <Card>
            <SectionHeading title="Today at a glance" subtitle={formatDate(today, { weekday: 'long', month: 'long', day: 'numeric' })} />
            <div className="list">
              <div className="list-row"><div className="list-row-main"><span>Scheduled events</span></div><strong>{todayEvents.length}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Planned study time</span></div><strong>{formatMinutes(todayMinutes)}</strong></div>
              <div className="list-row">
                <div className="list-row-main"><span>Next up</span></div>
                <div className="list-row-side"><strong style={{ fontSize: '0.74rem' }}>{nextEvent ? formatDate(nextEvent.date) : '—'}</strong><span>{nextEvent?.title ?? 'All caught up'}</span></div>
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeading title="Event types" subtitle="Tap a type to show or hide it" />
            <div className="filter-chips">
              <button
                type="button"
                className={`filter-chip${activeTypes.length === eventTypes.length ? ' is-active' : ''}`}
                aria-pressed={activeTypes.length === eventTypes.length}
                onClick={() => setActiveTypes(eventTypes)}
              >
                All
              </button>
              {eventTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`filter-chip${activeTypes.includes(type) ? ' is-active' : ''}`}
                  onClick={() => toggleType(type)}
                  aria-pressed={activeTypes.includes(type)}
                >
                  <ColorDot color={EVENT_COLORS[type]} size={7} />
                  {type}
                </button>
              ))}
            </div>
            <div style={{ marginTop: 14 }}>
              <p className="eyebrow">Course</p>
              <Select value={courseFilter} onChange={(event) => setCourseFilter(event.target.value)} aria-label="Filter by course">
                <option value="">All courses</option>
                {state.courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
              </Select>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.72rem', marginTop: 10 }}>
              Showing {visibleEvents.length} of {state.events.length} events
              {view === 'week' ? ` · ${weekEvents.length} this week` : view === 'month' ? ` · ${monthEvents.length} this month` : ''}
            </p>
          </Card>

          <Card>
            <SectionHeading title="Quick actions" subtitle="Keep the plan moving" />
            <div className="quick-action-grid">
              <button type="button" className="quick-action" onClick={() => openModal('event', { date: cursor })}><Plus size={16} /> New event</button>
              <button type="button" className="quick-action" onClick={() => openModal('auto-schedule')}><Sparkles size={16} /> Auto-schedule</button>
              <button type="button" className="quick-action" onClick={() => openModal('task', { deadline: cursor })}><ListTodo size={16} /> Add task</button>
            </div>
          </Card>

          <Card>
            <SectionHeading title="Planning tip" />
            <div className="recommendation">
              <span className="recommendation-icon"><Clock3 size={16} /></span>
              <div><strong>Batch similar work</strong><p>Group revision blocks by course so you spend less time switching context.</p></div>
            </div>
          </Card>
        </div>
      </div>

      {details && (
        <Modal
          title={details.title}
          description={`${details.type} · ${formatLongDate(details.date)} · ${details.start}–${details.end}`}
          onClose={() => setDetailsId(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDetailsId(null)}>Close</Button>
              <Button variant="danger" onClick={() => deleteEvent(details)}><Trash2 size={15} /> Delete</Button>
              <Button onClick={() => { openModal('event', { eventId: details.id }); setDetailsId(null) }}><Pencil size={15} /> Edit event</Button>
            </>
          }
        >
          <div className="stack" style={{ gap: 12 }}>
            <div className="task-tags">
              <Badge tone="primary"><ColorDot color={EVENT_COLORS[details.type]} size={7} /> {details.type}</Badge>
              <Badge tone="neutral"><Clock3 size={12} /> {formatMinutes(details.duration)}</Badge>
              {details.priority === 'Urgent' && <Badge tone="danger">Urgent</Badge>}
              {details.priority === 'High' && <Badge tone="warning">High priority</Badge>}
            </div>
            <p style={{ color: 'var(--muted)' }}>{details.description || 'No description added for this event.'}</p>
            <div className="list">
              <div className="list-row"><div className="list-row-main"><span>Course</span></div><strong>{detailsCourse?.name ?? 'Personal'}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Topic</span></div><strong>{details.topic || 'General'}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Date</span></div><strong>{relativeDate(details.date)}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Priority</span></div><strong>{details.priority}</strong></div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
