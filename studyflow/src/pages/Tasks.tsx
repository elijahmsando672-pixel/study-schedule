import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Check,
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
  EmptyState,
  IconButton,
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
import { formatDate, formatMinutes, monthGrid, parseDate, relativeDate, toDateKey, todayKey } from '../lib/format'
import { useStore } from '../lib/store'
import type { Priority, Task, TaskCategory, TaskStatus } from '../lib/types'

type TaskView = 'list' | 'kanban' | 'calendar'
type TaskFilter = 'all' | 'today' | 'upcoming' | 'overdue' | 'completed'

const viewOptions: { value: TaskView; label: string }[] = [
  { value: 'list', label: 'List' },
  { value: 'kanban', label: 'Kanban' },
  { value: 'calendar', label: 'Calendar' },
]
const filterOptions: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'completed', label: 'Completed' },
]
const categories: TaskCategory[] = ['Assignment', 'Homework', 'CAT', 'Exam', 'Project', 'Practical', 'Reading', 'Research', 'Revision']
const priorities: Priority[] = ['Urgent', 'High', 'Medium', 'Low']
const priorityRank: Record<Priority, number> = { Urgent: 0, High: 1, Medium: 2, Low: 3 }
const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const columns: { status: TaskStatus; label: string }[] = [
  { status: 'todo', label: 'To Do' },
  { status: 'in-progress', label: 'In Progress' },
  { status: 'completed', label: 'Completed' },
]

function priorityTone(priority: Priority): 'danger' | 'warning' | 'primary' | 'neutral' {
  if (priority === 'Urgent') return 'danger'
  if (priority === 'High') return 'warning'
  if (priority === 'Medium') return 'primary'
  return 'neutral'
}

export default function Tasks() {
  const { state, setState, route, navigate, openModal, notify } = useStore()
  const [view, setView] = useState<TaskView>('list')
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState('')
  const [courseId, setCourseId] = useState('')
  const [sort, setSort] = useState<'deadline' | 'priority' | 'title' | 'duration'>('deadline')
  const [calendarCursor, setCalendarCursor] = useState(todayKey())
  const [detailId, setDetailId] = useState<string | null>(null)

  const today = todayKey()
  const detail = state.tasks.find((task) => task.id === detailId)
  const detailCourse = state.courses.find((course) => course.id === detail?.courseId)

  useEffect(() => {
    if (route.taskId) setDetailId(route.taskId)
  }, [route.taskId])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return state.tasks
      .filter((task) => {
        if (query && !`${task.title} ${task.description} ${task.topic} ${task.notes}`.toLowerCase().includes(query)) return false
        if (category && task.category !== category) return false
        if (priority && task.priority !== priority) return false
        if (courseId && task.courseId !== courseId) return false
        const done = task.status === 'completed'
        if (filter === 'completed') return done
        if (done) return false
        if (filter === 'today') return task.deadline === today
        if (filter === 'upcoming') return task.deadline > today
        if (filter === 'overdue') return task.deadline < today
        return true
      })
      .sort((a, b) => {
        if (sort === 'priority') return priorityRank[a.priority] - priorityRank[b.priority] || a.deadline.localeCompare(b.deadline)
        if (sort === 'title') return a.title.localeCompare(b.title)
        if (sort === 'duration') return b.estimatedMinutes - a.estimatedMinutes
        return a.deadline.localeCompare(b.deadline)
      })
  }, [state.tasks, search, category, priority, courseId, filter, sort, today])

  const openTasks = state.tasks.filter((task) => task.status !== 'completed')
  const overdueCount = openTasks.filter((task) => task.deadline < today).length
  const todayCount = openTasks.filter((task) => task.deadline === today).length
  const completedCount = state.tasks.length - openTasks.length

  const closeDetail = () => {
    setDetailId(null)
    if (route.taskId) navigate('tasks')
  }

  const openEdit = (task: Task) => {
    setDetailId(null)
    if (route.taskId) navigate('tasks')
    openModal('task', { taskId: task.id })
  }

  const setStatus = (task: Task, status: TaskStatus) => {
    setState((current) => ({
      ...current,
      tasks: current.tasks.map((item) => item.id === task.id ? { ...item, status } : item),
    }))
    const messages: Record<TaskStatus, string> = {
      todo: 'Task moved to To Do.',
      'in-progress': 'Task marked as in progress.',
      completed: 'Task completed. Nice work!',
    }
    notify(messages[status])
  }

  const toggleComplete = (task: Task) => setStatus(task, task.status === 'completed' ? 'todo' : 'completed')

  const toggleChecklist = (taskId: string, itemId: string) => {
    setState((current) => ({
      ...current,
      tasks: current.tasks.map((task) => task.id === taskId
        ? { ...task, checklist: task.checklist.map((item) => item.id === itemId ? { ...item, done: !item.done } : item) }
        : task),
    }))
  }

  const deleteTask = (task: Task) => {
    setDetailId(null)
    if (route.taskId === task.id) navigate('tasks')
    openModal('confirm', {
      title: 'Delete task?',
      message: `“${task.title}” will be removed from your task list. This cannot be undone.`,
      confirmLabel: 'Delete task',
      onConfirm: () => {
        setState((current) => ({ ...current, tasks: current.tasks.filter((item) => item.id !== task.id) }))
        notify('Task deleted.')
      },
    })
  }

  const shiftMonth = (direction: number) => {
    const base = parseDate(calendarCursor)
    setCalendarCursor(toDateKey(new Date(base.getFullYear(), base.getMonth() + direction, 1)))
  }

  const emptyState = (
    <Card>
      <EmptyState
        icon={<ListTodo size={22} />}
        title="No tasks found"
        description="Nothing matches the current filters. Adjust them or add a new task."
        action={<Button onClick={() => openModal('task')}>Create task</Button>}
      />
    </Card>
  )

  return (
    <div>
      <PageHeader
        eyebrow="Tasks & assignments"
        title="Stay on top of your work"
        subtitle="Capture deadlines, track progress and move tasks through your workflow."
        action={
          <>
            <Button variant="secondary" onClick={() => openModal('auto-schedule')}><Sparkles size={16} /> Auto-plan</Button>
            <Button onClick={() => openModal('task')}><Plus size={16} /> New task</Button>
          </>
        }
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Open tasks" value={String(openTasks.length)} detail="Across all courses" icon={<ListTodo size={20} />} tone="primary" />
        <StatCard label="Due today" value={String(todayCount)} detail={formatDate(today, { weekday: 'long', month: 'long', day: 'numeric' })} icon={<Clock3 size={20} />} tone="warning" />
        <StatCard label="Overdue" value={String(overdueCount)} detail="Needs your attention" icon={<CalendarDays size={20} />} tone="danger" />
        <StatCard label="Completed" value={String(completedCount)} detail="Finished tasks" icon={<Check size={20} />} tone="success" />
      </div>

      <Toolbar>
        <Segmented options={viewOptions} value={view} onChange={setView} label="Task view" />
        <SearchInput value={search} onChange={setSearch} placeholder="Search tasks…" />
        <Select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </Select>
        <Select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Filter by priority">
          <option value="">All priorities</option>
          {priorities.map((item) => <option key={item}>{item}</option>)}
        </Select>
        <Select value={courseId} onChange={(event) => setCourseId(event.target.value)} aria-label="Filter by course">
          <option value="">All courses</option>
          {state.courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
        </Select>
        <Select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} aria-label="Sort tasks">
          <option value="deadline">Earliest deadline</option>
          <option value="priority">Highest priority</option>
          <option value="title">Title A–Z</option>
          <option value="duration">Longest first</option>
        </Select>
      </Toolbar>

      <div className="filter-chips" style={{ marginBottom: 18 }}>
        {filterOptions.map((option) => {
          const count = option.value === 'all'
            ? state.tasks.length
            : option.value === 'completed'
              ? completedCount
              : option.value === 'today'
                ? todayCount
                : option.value === 'overdue'
                  ? overdueCount
                  : openTasks.filter((task) => task.deadline > today).length
          return (
            <button
              key={option.value}
              type="button"
              className={`filter-chip${filter === option.value ? ' is-active' : ''}`}
              onClick={() => setFilter(option.value)}
              aria-pressed={filter === option.value}
            >
              {option.label} <span style={{ opacity: 0.75 }}>{count}</span>
            </button>
          )
        })}
      </div>

      {view === 'list' && (
        filtered.length ? (
          <Card>
            <SectionHeading title={`${filtered.length} ${filtered.length === 1 ? 'task' : 'tasks'}`} subtitle="Click a title for full details, or tick the box to finish it." />
            <div className="list">
              {filtered.map((task) => {
                const course = state.courses.find((item) => item.id === task.courseId)
                const doneItems = task.checklist.filter((item) => item.done).length
                return (
                  <div key={task.id} className="list-row task-row">
                    <button
                      type="button"
                      className={`task-check${task.status === 'completed' ? ' is-done' : ''}`}
                      aria-label={task.status === 'completed' ? `Reopen ${task.title}` : `Complete ${task.title}`}
                      onClick={() => toggleComplete(task)}
                    >
                      {task.status === 'completed' && <Check size={14} />}
                    </button>
                    <button type="button" className="list-row-main" style={{ background: 'transparent', border: 0, textAlign: 'left', color: 'inherit' }} onClick={() => setDetailId(task.id)}>
                      <strong className={`task-title${task.status === 'completed' ? ' is-done' : ''}`}>{task.title}</strong>
                      <span>
                        {course?.name ?? 'No course'} · {task.category} · {formatMinutes(task.estimatedMinutes)}
                        {task.checklist.length ? ` · ${doneItems}/${task.checklist.length} steps` : ''}
                      </span>
                    </button>
                    <div className="task-tags">
                      <Badge tone={priorityTone(task.priority)}>{task.priority}</Badge>
                      {task.status !== 'completed' && (
                        <Badge tone={task.deadline < today ? 'danger' : task.deadline === today ? 'warning' : 'neutral'}>
                          {relativeDate(task.deadline)}
                        </Badge>
                      )}
                    </div>
                    <div className="row-actions">
                      <IconButton label="Edit task" onClick={() => openEdit(task)}><Pencil size={16} /></IconButton>
                      <IconButton label="Delete task" onClick={() => deleteTask(task)}><Trash2 size={16} /></IconButton>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        ) : emptyState
      )}

      {view === 'kanban' && (
        filtered.length ? (
          <div className="kanban-board">
            {columns.map((column) => {
              const items = filtered.filter((task) => task.status === column.status)
              return (
                <div key={column.status} className="kanban-column">
                  <div className="kanban-head"><strong>{column.label}</strong><span className="kanban-count">{items.length}</span></div>
                  {items.length ? (
                    <div className="kanban-cards">
                      {items.map((task) => {
                        const course = state.courses.find((item) => item.id === task.courseId)
                        const doneItems = task.checklist.filter((item) => item.done).length
                        return (
                          <div key={task.id} className="task-card">
                            <button
                              type="button"
                              style={{ background: 'transparent', border: 0, padding: 0, textAlign: 'left', color: 'inherit', width: '100%' }}
                              onClick={() => setDetailId(task.id)}
                            >
                              <h3>{task.title}</h3>
                            </button>
                            <div className="task-tags">
                              <Badge tone={priorityTone(task.priority)}>{task.priority}</Badge>
                              <Badge tone="neutral">{task.category}</Badge>
                            </div>
                            <p style={{ color: 'var(--muted)', fontSize: '0.74rem', marginTop: 8 }}>
                              {course?.name ?? 'No course'} · {formatMinutes(task.estimatedMinutes)}
                            </p>
                            {task.checklist.length > 0 && (
                              <div style={{ marginTop: 10 }}>
                                <ProgressBar value={(doneItems / task.checklist.length) * 100} color={course?.color} height={5} />
                                <span style={{ color: 'var(--muted)', fontSize: '0.7rem' }}>{doneItems}/{task.checklist.length} steps done</span>
                              </div>
                            )}
                            <div className="row-actions" style={{ marginTop: 12, flexWrap: 'wrap' }}>
                              {column.status !== 'todo' && <Button size="sm" variant="secondary" onClick={(event) => { event.stopPropagation(); setStatus(task, column.status === 'completed' ? 'in-progress' : 'todo') }}>Back</Button>}
                              {column.status !== 'completed' && <Button size="sm" variant="secondary" onClick={(event) => { event.stopPropagation(); setStatus(task, 'in-progress') }}>Start</Button>}
                              {column.status !== 'completed' && <Button size="sm" variant="soft" onClick={(event) => { event.stopPropagation(); setStatus(task, 'completed') }}>Done</Button>}
                              {column.status === 'completed' && <Button size="sm" variant="soft" onClick={(event) => { event.stopPropagation(); setStatus(task, 'todo') }}>Reopen</Button>}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--muted)', fontSize: '0.76rem', padding: '12px 4px' }}>No tasks in this column.</p>
                  )}
                </div>
              )
            })}
          </div>
        ) : emptyState
      )}

      {view === 'calendar' && (
        <Card>
          <div className="planner-toolbar">
            <div className="planner-date">
              <IconButton label="Previous month" onClick={() => shiftMonth(-1)}><ChevronLeft size={18} /></IconButton>
              <span>{parseDate(calendarCursor).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              <IconButton label="Next month" onClick={() => shiftMonth(1)}><ChevronRight size={18} /></IconButton>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setCalendarCursor(today)}>Today</Button>
          </div>
          {filtered.length ? (
            <div className="calendar-grid">
              {weekdayLabels.map((label) => <div key={label} className="calendar-weekday">{label}</div>)}
              {monthGrid(parseDate(calendarCursor)).map((date) => {
                const tasks = filtered.filter((task) => task.deadline === date)
                const outside = parseDate(date).getMonth() !== parseDate(calendarCursor).getMonth()
                return (
                  <div key={date} className={`calendar-day${outside ? ' is-outside' : ''}${date === today ? ' is-today' : ''}`}>
                    <button
                      type="button"
                      className="day-number"
                      title={`Add a task due ${formatDate(date)}`}
                      onClick={() => openModal('task', { deadline: date, ...(courseId ? { courseId } : {}) })}
                    >
                      {parseDate(date).getDate()}
                    </button>
                    {tasks.slice(0, 3).map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        className="calendar-event"
                        style={{ borderLeftColor: state.courses.find((course) => course.id === task.courseId)?.color ?? 'var(--primary)' }}
                        onClick={() => setDetailId(task.id)}
                      >
                        {task.title}
                      </button>
                    ))}
                    {tasks.length > 3 && <button type="button" className="more-events" onClick={() => setDetailId(tasks[3].id)}>+{tasks.length - 3} more</button>}
                  </div>
                )
              })}
            </div>
          ) : emptyState}
        </Card>
      )}

      {detail && (
        <Modal
          title={detail.title}
          description={`${detail.category} · Due ${relativeDate(detail.deadline)}`}
          onClose={closeDetail}
          footer={
            <>
              <Button variant="secondary" onClick={closeDetail}>Close</Button>
              <Button variant="danger" onClick={() => deleteTask(detail)}><Trash2 size={15} /> Delete</Button>
              <Button onClick={() => openEdit(detail)}><Pencil size={15} /> Edit task</Button>
            </>
          }
        >
          <div className="stack" style={{ gap: 14 }}>
            <div className="task-tags">
              <Badge tone={priorityTone(detail.priority)}>{detail.priority} priority</Badge>
              <Badge tone={detail.status === 'completed' ? 'success' : detail.status === 'in-progress' ? 'primary' : 'neutral'}>
                {detail.status === 'in-progress' ? 'In progress' : detail.status === 'completed' ? 'Completed' : 'To do'}
              </Badge>
              <Badge tone="neutral"><Clock3 size={12} /> {formatMinutes(detail.estimatedMinutes)}</Badge>
            </div>
            <p style={{ color: 'var(--muted)' }}>{detail.description || 'No description added for this task.'}</p>
            <div className="list">
              <div className="list-row"><div className="list-row-main"><span>Course</span></div><strong>{detailCourse?.name ?? 'No course'}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Topic</span></div><strong>{detail.topic || 'General'}</strong></div>
              <div className="list-row"><div className="list-row-main"><span>Deadline</span></div><strong>{formatDate(detail.deadline, { weekday: 'long', month: 'long', day: 'numeric' })}</strong></div>
            </div>
            {detail.notes && (
              <div className="recommendation">
                <span className="recommendation-icon"><ListTodo size={16} /></span>
                <div><strong>Notes</strong><p>{detail.notes}</p></div>
              </div>
            )}
            {detail.checklist.length > 0 && (
              <div>
                <SectionHeading title="Checklist" subtitle={`${detail.checklist.filter((item) => item.done).length} of ${detail.checklist.length} complete`} />
                <div className="checklist">
                  {detail.checklist.map((item) => (
                    <label key={item.id} className={`checklist-item${item.done ? ' done' : ''}`}>
                      <input type="checkbox" checked={item.done} onChange={() => toggleChecklist(detail.id, item.id)} />
                      <span>{item.text}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            <div className="row-actions">
              {detail.status !== 'todo' && <Button size="sm" variant="secondary" onClick={() => setStatus(detail, 'todo')}>Move to To Do</Button>}
              {detail.status !== 'in-progress' && <Button size="sm" variant="secondary" onClick={() => setStatus(detail, 'in-progress')}>Start progress</Button>}
              {detail.status !== 'completed'
                ? <Button size="sm" onClick={() => setStatus(detail, 'completed')}><Check size={14} /> Mark complete</Button>
                : <Button size="sm" variant="soft" onClick={() => setStatus(detail, 'todo')}>Reopen task</Button>}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
