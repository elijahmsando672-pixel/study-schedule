import { useState } from 'react'
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Clock3,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react'
import { Badge, Button, Field, Input, Modal, ProgressBar, Select, Textarea, Toggle } from './ui'
import { addDays, durationBetween, formatDate, minutesToTime, relativeDate, timeToMinutes, todayKey, uid } from '../lib/format'
import { useStore } from '../lib/store'
import type {
  CalendarEvent,
  GoalType,
  NotificationCategory,
  Priority,
  TaskCategory,
  TaskStatus,
  TopicStatus,
} from '../lib/types'

type Payload = Record<string, unknown>

function stringValue(payload: Payload | undefined, key: string, fallback = ''): string {
  const value = payload?.[key]
  return typeof value === 'string' ? value : fallback
}

function numberValue(payload: Payload | undefined, key: string, fallback: number): number {
  const value = payload?.[key]
  return typeof value === 'number' ? value : fallback
}

const colorOptions = ['#635BFF', '#8B5CF6', '#14B8A6', '#F59E0B', '#EF4444', '#EC4899', '#0EA5E9']
const priorities: Priority[] = ['Urgent', 'High', 'Medium', 'Low']
const taskCategories: TaskCategory[] = ['Assignment', 'Homework', 'CAT', 'Exam', 'Project', 'Practical', 'Reading', 'Research', 'Revision']
const topicStatuses: TopicStatus[] = ['Not Started', 'Learning', 'Practicing', 'Mastered']
const eventTypes = ['Study', 'Class', 'Assignment', 'Exam', 'Practical', 'Personal', 'Break'] as const
const goalTypes: GoalType[] = ['hours', 'course', 'topics', 'exam', 'roadmap', 'habit']
const notificationCategories = Object.keys({
  'Study reminders': true,
  'Assignment deadlines': true,
  'Exam reminders': true,
  'Goal reminders': true,
  'Missed sessions': true,
  'Rescheduled sessions': true,
}) as NotificationCategory[]

function FormError({ message }: { message: string }) {
  return message ? <p className="field-error" role="alert" style={{ marginBottom: 12 }}>{message}</p> : null
}

function CourseSelect({ value, onChange, allowEmpty = true }: { value: string; onChange: (value: string) => void; allowEmpty?: boolean }) {
  const { state } = useStore()
  return (
    <Select value={value} onChange={(event) => onChange(event.target.value)}>
      {allowEmpty && <option value="">No course</option>}
      {state.courses.map((course) => <option key={course.id} value={course.id}>{course.name} ({course.code})</option>)}
    </Select>
  )
}

export default function ModalHost() {
  const { modal } = useStore()
  if (!modal.type) return null
  const key = `${modal.type}-${stringValue(modal.payload, 'id')}-${stringValue(modal.payload, 'courseId')}`

  switch (modal.type) {
    case 'course': return <CourseModal key={key} />
    case 'topic': return <TopicModal key={key} payload={modal.payload} />
    case 'task': return <TaskModal key={key} payload={modal.payload} />
    case 'event': return <EventModal key={key} payload={modal.payload} />
    case 'session': return <SessionModal key={key} payload={modal.payload} />
    case 'goal': return <GoalModal key={key} />
    case 'note': return <NoteModal key={key} payload={modal.payload} />
    case 'auto-schedule': return <AutoScheduleModal key={key} payload={modal.payload} />
    case 'search': return <SearchModal key={key} />
    case 'session-complete': return <SessionCompleteModal key={key} payload={modal.payload} />
    case 'reschedule': return <RescheduleModal key={key} payload={modal.payload} />
    case 'confirm': return <ConfirmModal key={key} payload={modal.payload} />
    case 'flashcard-set': return <FlashcardSetModal key={key} />
    case 'quiz-setup': return <QuizSetupModal key={key} payload={modal.payload} />
    case 'notification-settings': return <NotificationSettingsModal key={key} />
  }
}

function CourseModal() {
  const { setState, closeModal, notify } = useStore()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [color, setColor] = useState(colorOptions[0])
  const [weeklyTarget, setWeeklyTarget] = useState(4)
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  const submit = () => {
    if (!name.trim()) { setError('Enter a course name.'); return }
    setState((current) => ({
      ...current,
      courses: [...current.courses, {
        id: uid('course'), name: name.trim(), code: code.trim() || 'GEN 100', color, progress: 0,
        topics: [], weeklyTarget, hoursCompleted: 0, nextDeadline: '', description: description.trim() || 'New learning area.',
      }],
    }))
    notify(`${name.trim()} added to My Learning.`)
    closeModal()
  }

  return (
    <Modal title="Create course" description="Add a course or skill to track its progress." onClose={closeModal} footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Create course</Button></>}>
      <FormError message={error} />
      <div className="form-grid">
        <Field label="Course name" required className="span-2"><Input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Mobile App Development" /></Field>
        <Field label="Course code"><Input value={code} onChange={(event) => setCode(event.target.value)} placeholder="CSC 3101" /></Field>
        <Field label="Weekly target (hours)"><Input type="number" min={1} max={20} value={weeklyTarget} onChange={(event) => setWeeklyTarget(Number(event.target.value))} /></Field>
        <Field label="Colour" className="span-2">
          <div className="filter-chips">
            {colorOptions.map((option) => (
              <button key={option} type="button" className={`filter-chip${color === option ? ' is-active' : ''}`} onClick={() => setColor(option)}>
                <span className="color-dot" style={{ background: option }} />{option === color ? 'Selected' : 'Choose'}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Description" className="span-2"><Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What will you learn in this course?" /></Field>
      </div>
    </Modal>
  )
}

function TopicModal({ payload }: { payload?: Payload }) {
  const { state, setState, closeModal, notify } = useStore()
  const courseId = stringValue(payload, 'courseId', state.courses[0]?.id ?? '')
  const [name, setName] = useState(stringValue(payload, 'name'))
  const [status, setStatus] = useState<TopicStatus>('Not Started')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')

  const submit = () => {
    if (!name.trim()) { setError('Enter a topic name.'); return }
    if (!courseId) { setError('Choose a course first.'); return }
    setState((current) => ({
      ...current,
      courses: current.courses.map((course) => course.id === courseId
        ? { ...course, topics: [...course.topics, { id: uid('topic'), name: name.trim(), status, progress }] }
        : course),
    }))
    notify('Topic added.')
    closeModal()
  }

  return (
    <Modal title="Add topic" description="Break a course into topics you can master." onClose={closeModal} footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Add topic</Button></>}>
      <FormError message={error} />
      <div className="form-grid">
        <Field label="Course" className="span-2"><CourseSelect value={courseId} onChange={() => undefined} allowEmpty={false} /></Field>
        <Field label="Topic name" required className="span-2"><Input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Exception handling" /></Field>
        <Field label="Status"><Select value={status} onChange={(event) => setStatus(event.target.value as TopicStatus)}>{topicStatuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Progress (%)"><Input type="number" min={0} max={100} value={progress} onChange={(event) => setProgress(Number(event.target.value))} /></Field>
      </div>
    </Modal>
  )
}

function TaskModal({ payload }: { payload?: Payload }) {
  const { state, setState, closeModal, notify } = useStore()
  const taskId = stringValue(payload, 'taskId')
  const existing = state.tasks.find((task) => task.id === taskId)
  const [title, setTitle] = useState(stringValue(payload, 'title', existing?.title ?? ''))
  const [description, setDescription] = useState(existing?.description ?? '')
  const [courseId, setCourseId] = useState(stringValue(payload, 'courseId', existing?.courseId ?? ''))
  const [topic, setTopic] = useState(stringValue(payload, 'topic', existing?.topic ?? ''))
  const [category, setCategory] = useState<TaskCategory>(existing?.category ?? 'Assignment')
  const [priority, setPriority] = useState<Priority>(existing?.priority ?? 'Medium')
  const [deadline, setDeadline] = useState(stringValue(payload, 'deadline', existing?.deadline ?? addDays(3)))
  const [estimatedMinutes, setEstimatedMinutes] = useState(existing?.estimatedMinutes ?? 60)
  const [status, setStatus] = useState<TaskStatus>(existing?.status ?? 'todo')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [checklist, setChecklist] = useState(existing?.checklist.map((item) => item.text).join('\n') ?? '')
  const [error, setError] = useState('')

  const submit = () => {
    if (!title.trim()) { setError('Enter a task title.'); return }
    if (!deadline) { setError('Choose a deadline.'); return }
    const items = checklist.split('\n').map((text) => text.trim()).filter(Boolean).map((text) => {
      const previous = existing?.checklist.find((item) => item.text === text)
      return { id: previous?.id ?? uid('check'), text, done: previous?.done ?? false }
    })
    const task = {
      title: title.trim(), description: description.trim(), courseId, topic, category, priority, deadline,
      estimatedMinutes: Math.max(5, estimatedMinutes), status, notes: notes.trim(),
      checklist: items,
    }
    setState((current) => ({
      ...current,
      tasks: existing
        ? current.tasks.map((item) => item.id === existing.id ? { ...item, ...task } : item)
        : [...current.tasks, { id: uid('task'), ...task }],
    }))
    notify(existing ? 'Task updated.' : 'Task created.')
    closeModal()
  }

  return (
    <Modal title={existing ? 'Edit task' : 'Create task'} description="Capture the work, deadline and priority." onClose={closeModal} size="lg" footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>{existing ? 'Save changes' : 'Create task'}</Button></>}>
      <FormError message={error} />
      <div className="form-grid">
        <Field label="Title" required className="span-2"><Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Complete database design worksheet" /></Field>
        <Field label="Course" className="span-2"><CourseSelect value={courseId} onChange={setCourseId} /></Field>
        <Field label="Topic"><Input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Optional topic" /></Field>
        <Field label="Category"><Select value={category} onChange={(event) => setCategory(event.target.value as TaskCategory)}>{taskCategories.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Priority"><Select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>{priorities.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Status"><Select value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)}><option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></Select></Field>
        <Field label="Deadline" required><Input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} /></Field>
        <Field label="Estimated duration (minutes)"><Input type="number" min={5} step={5} value={estimatedMinutes} onChange={(event) => setEstimatedMinutes(Number(event.target.value))} /></Field>
        <Field label="Description" className="span-2"><Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What does done look like?" /></Field>
        <Field label="Checklist (one item per line)" className="span-2"><Textarea value={checklist} onChange={(event) => setChecklist(event.target.value)} placeholder={'Outline requirements\nReview and submit'} /></Field>
        <Field label="Notes" className="span-2"><Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Any extra context" /></Field>
      </div>
    </Modal>
  )
}

function EventModal({ payload }: { payload?: Payload }) {
  const { state, setState, closeModal, notify } = useStore()
  const eventId = stringValue(payload, 'eventId')
  const existing = state.events.find((event) => event.id === eventId)
  const [title, setTitle] = useState(stringValue(payload, 'title', existing?.title ?? ''))
  const [courseId, setCourseId] = useState(stringValue(payload, 'courseId', existing?.courseId ?? ''))
  const [topic, setTopic] = useState(stringValue(payload, 'topic', existing?.topic ?? ''))
  const [type, setType] = useState<(typeof eventTypes)[number]>((stringValue(payload, 'type', existing?.type ?? '') as (typeof eventTypes)[number]) || 'Study')
  const [date, setDate] = useState(stringValue(payload, 'date', existing?.date ?? todayKey()))
  const [start, setStart] = useState(stringValue(payload, 'start', existing?.start ?? '09:00'))
  const [end, setEnd] = useState(stringValue(payload, 'end', existing?.end ?? '10:00'))
  const [priority, setPriority] = useState<Priority>(existing?.priority ?? 'Medium')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [error, setError] = useState('')
  const duration = durationBetween(start, end)

  const submit = () => {
    if (!title.trim()) { setError('Enter an event title.'); return }
    if (!date) { setError('Choose a date.'); return }
    if (duration <= 0) { setError('End time must be after start time.'); return }
    const event = {
      title: title.trim(), courseId, topic, type, date, start, end, duration, priority, description: description.trim(),
    }
    setState((current) => ({
      ...current,
      events: existing ? current.events.map((item) => item.id === existing.id ? { ...item, ...event } : item) : [...current.events, { id: uid('event'), ...event }],
    }))
    notify(existing ? 'Event updated.' : 'Event added to your planner.')
    closeModal()
  }

  return (
    <Modal title={existing ? 'Edit event' : 'Create event'} description="Add a class, deadline, study block or personal commitment." onClose={closeModal} size="lg" footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>{existing ? 'Save changes' : 'Create event'}</Button></>}>
      <FormError message={error} />
      <div className="form-grid">
        <Field label="Event title" required className="span-2"><Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Revision: subnetting" /></Field>
        <Field label="Event type"><Select value={type} onChange={(event) => setType(event.target.value as (typeof eventTypes)[number])}>{eventTypes.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Priority"><Select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>{priorities.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Course"><CourseSelect value={courseId} onChange={setCourseId} /></Field>
        <Field label="Topic"><Input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Optional" /></Field>
        <Field label="Date" required><Input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></Field>
        <Field label="Duration"><div className="time-chip">{duration} minutes</div></Field>
        <Field label="Start time" required><Input type="time" value={start} onChange={(event) => setStart(event.target.value)} /></Field>
        <Field label="End time" required><Input type="time" value={end} onChange={(event) => setEnd(event.target.value)} /></Field>
        <Field label="Description" className="span-2"><Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add any useful details" /></Field>
      </div>
    </Modal>
  )
}

function SessionModal({ payload }: { payload?: Payload }) {
  const { state, setState, closeModal, notify } = useStore()
  const [courseId, setCourseId] = useState(stringValue(payload, 'courseId', state.courses[0]?.id ?? ''))
  const [topic, setTopic] = useState(stringValue(payload, 'topic'))
  const [date, setDate] = useState(stringValue(payload, 'date', todayKey()))
  const [start, setStart] = useState(stringValue(payload, 'start', '18:00'))
  const [plannedMinutes, setPlannedMinutes] = useState(numberValue(payload, 'plannedMinutes', state.settings.sessionDuration))
  const [objective, setObjective] = useState('')
  const [error, setError] = useState('')

  const submit = () => {
    if (!courseId || !date) { setError('Choose a course and date.'); return }
    setState((current) => ({
      ...current,
      sessions: [...current.sessions, {
        id: uid('session'), courseId, topic, date, start, plannedMinutes,
        actualMinutes: 0, status: 'planned', objective: objective.trim() || 'Focused study session',
      }],
    }))
    notify('Study session scheduled.')
    closeModal()
  }

  return (
    <Modal title="Schedule study session" description="Plan a focused block with a clear objective." onClose={closeModal} footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Schedule</Button></>}>
      <FormError message={error} />
      <div className="form-grid">
        <Field label="Course" className="span-2"><CourseSelect value={courseId} onChange={setCourseId} allowEmpty={false} /></Field>
        <Field label="Topic"><Input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. SQL joins" /></Field>
        <Field label="Duration (minutes)"><Input type="number" min={10} step={5} value={plannedMinutes} onChange={(event) => setPlannedMinutes(Number(event.target.value))} /></Field>
        <Field label="Date"><Input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></Field>
        <Field label="Start time"><Input type="time" value={start} onChange={(event) => setStart(event.target.value)} /></Field>
        <Field label="Objective" className="span-2"><Textarea value={objective} onChange={(event) => setObjective(event.target.value)} placeholder="What will you accomplish?" /></Field>
      </div>
    </Modal>
  )
}

function GoalModal() {
  const { setState, closeModal, notify } = useStore()
  const [title, setTitle] = useState('')
  const [type, setType] = useState<GoalType>('hours')
  const [target, setTarget] = useState(10)
  const [unit, setUnit] = useState('hours')
  const [deadline, setDeadline] = useState(addDays(30))
  const [color, setColor] = useState(colorOptions[0])
  const [error, setError] = useState('')

  const submit = () => {
    if (!title.trim()) { setError('Enter a goal title.'); return }
    setState((current) => ({
      ...current,
      goals: [...current.goals, {
        id: uid('goal'), title: title.trim(), type, target: Math.max(1, target), current: 0, unit, deadline, color, milestones: [],
      }],
    }))
    notify('Goal created.')
    closeModal()
  }

  return (
    <Modal title="Create goal" description="Set a measurable target and a review date." onClose={closeModal} footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Create goal</Button></>}>
      <FormError message={error} />
      <div className="form-grid">
        <Field label="Goal title" required className="span-2"><Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Complete 20 practice problems" /></Field>
        <Field label="Goal type"><Select value={type} onChange={(event) => setType(event.target.value as GoalType)}>{goalTypes.map((item) => <option key={item} value={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</option>)}</Select></Field>
        <Field label="Target"><Input type="number" min={1} value={target} onChange={(event) => setTarget(Number(event.target.value))} /></Field>
        <Field label="Unit"><Input value={unit} onChange={(event) => setUnit(event.target.value)} placeholder="hours, topics, papers…" /></Field>
        <Field label="Review date"><Input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} /></Field>
        <Field label="Colour" className="span-2">
          <div className="filter-chips">{colorOptions.map((option) => <button key={option} type="button" className={`filter-chip${color === option ? ' is-active' : ''}`} onClick={() => setColor(option)}><span className="color-dot" style={{ background: option }} />{color === option ? 'Selected' : 'Choose'}</button>)}</div>
        </Field>
      </div>
    </Modal>
  )
}

function NoteModal({ payload }: { payload?: Payload }) {
  const { state, setState, closeModal, notify } = useStore()
  const noteId = stringValue(payload, 'noteId')
  const existing = state.notes.find((note) => note.id === noteId)
  const [title, setTitle] = useState(stringValue(payload, 'title', existing?.title ?? ''))
  const [content, setContent] = useState(existing?.content ?? '')
  const [courseId, setCourseId] = useState(existing?.courseId ?? '')
  const [topic, setTopic] = useState(existing?.topic ?? '')
  const [tags, setTags] = useState(existing?.tags.join(', ') ?? '')
  const [folder, setFolder] = useState(existing?.folder ?? 'General')
  const [error, setError] = useState('')

  const submit = () => {
    if (!title.trim()) { setError('Enter a note title.'); return }
    const note = {
      title: title.trim(), content, courseId, topic, folder: folder.trim() || 'General',
      tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean), favorite: existing?.favorite ?? false, updatedAt: todayKey(),
    }
    setState((current) => ({
      ...current,
      notes: existing ? current.notes.map((item) => item.id === existing.id ? { ...item, ...note } : item) : [{ id: uid('note'), ...note }, ...current.notes],
    }))
    notify(existing ? 'Note saved.' : 'Note created.')
    closeModal()
  }

  return (
    <Modal title={existing ? 'Edit note' : 'Create note'} description="Write it down and link it to a course or topic." onClose={closeModal} size="lg" footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Save note</Button></>}>
      <FormError message={error} />
      <div className="form-grid">
        <Field label="Title" required className="span-2"><Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Inheritance revision notes" /></Field>
        <Field label="Course"><CourseSelect value={courseId} onChange={setCourseId} /></Field>
        <Field label="Topic"><Input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Optional" /></Field>
        <Field label="Folder"><Input value={folder} onChange={(event) => setFolder(event.target.value)} placeholder="Programming, Databases…" /></Field>
        <Field label="Tags"><Input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="comma, separated, tags" /></Field>
        <Field label="Content (Markdown supported)" className="span-2"><Textarea value={content} onChange={(event) => setContent(event.target.value)} style={{ minHeight: 220 }} placeholder="## Heading\n- Key point\n\n**Important idea**" /></Field>
      </div>
    </Modal>
  )
}

function AutoScheduleModal({ payload }: { payload?: Payload }) {
  const { state, setState, closeModal, notify } = useStore()
  const [period, setPeriod] = useState<'week' | 'two-weeks' | 'month'>('week')
  const [dailyTarget, setDailyTarget] = useState(state.settings.dailyGoal)
  const [sessionLength, setSessionLength] = useState(state.settings.sessionDuration)
  const [breakLength, setBreakLength] = useState(state.settings.breakDuration)
  const [preferredTime, setPreferredTime] = useState('evening')
  const [priority, setPriority] = useState<'deadline' | 'weak-topics' | 'balanced'>('deadline')
  const [days, setDays] = useState<string[]>(state.settings.availability)
  const [preview, setPreview] = useState<{ date: string; title: string; start: string; duration: number }[] | null>(null)
  const courseId = stringValue(payload, 'courseId')

  const generate = () => {
    const count = period === 'week' ? 7 : period === 'two-weeks' ? 14 : 30
    const startHour = preferredTime === 'morning' ? 8 : preferredTime === 'afternoon' ? 14 : 18
    const prioritized = [...state.courses].sort((a, b) => {
      if (priority === 'deadline') return a.nextDeadline.localeCompare(b.nextDeadline)
      if (priority === 'weak-topics') return a.progress - b.progress
      return b.weeklyTarget - a.weeklyTarget
    })
    const relevant = courseId ? prioritized.filter((course) => course.id === courseId) : prioritized
    const generated = Array.from({ length: Math.min(count, 14) }, (_, index) => {
      const date = addDays(index)
      const dayName = new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long' })
      if (!days.includes(dayName)) return null
      const course = relevant[index % Math.max(1, relevant.length)]
      if (!course) return null
      const topic = course.topics.find((item) => item.status !== 'Mastered')?.name ?? 'Focused practice'
      return {
        date,
        title: `${course.name} — ${topic}`,
        start: `${String(startHour + (index % 2)).padStart(2, '0')}:00`,
        duration: sessionLength,
      }
    }).filter((item): item is { date: string; title: string; start: string; duration: number } => item !== null)
    setPreview(generated)
  }

  const accept = () => {
    if (!preview) return
    setState((current) => {
      const newEvents: CalendarEvent[] = preview.map((item) => ({
        id: uid('event'), title: item.title, courseId: courseId || current.courses[0]?.id || '', topic: '',
        type: 'Study', date: item.date, start: item.start, end: minutesToTime(timeToMinutes(item.start) + item.duration),
        duration: item.duration, priority: 'Medium', description: 'Generated by auto-schedule.',
      }))
      const newSessions = preview.map((item) => ({
        id: uid('session'), courseId: courseId || current.courses[0]?.id || '', topic: item.title.split('—')[1]?.trim() ?? '',
        date: item.date, start: item.start, plannedMinutes: item.duration, actualMinutes: 0,
        status: 'planned' as const, objective: 'Work through the scheduled study topic.',
      }))
      return { ...current, events: [...current.events, ...newEvents], sessions: [...current.sessions, ...newSessions] }
    })
    notify(`${preview.length} study blocks added to your planner.`)
    closeModal()
  }

  return (
    <Modal title="Auto-schedule study plan" description="Generate realistic sessions around your availability." onClose={closeModal} size="lg" footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button>{preview ? <Button variant="secondary" onClick={generate}><RefreshCw size={15} /> Regenerate</Button> : <Button onClick={generate}><Sparkles size={15} /> Generate preview</Button>}{preview && <Button onClick={accept}><Check size={15} /> Accept plan</Button>}</>}>
      {!preview ? (
        <div className="form-grid">
          <Field label="Planning period"><Select value={period} onChange={(event) => setPeriod(event.target.value as typeof period)}><option value="week">Next 7 days</option><option value="two-weeks">Next 2 weeks</option><option value="month">Next month</option></Select></Field>
          <Field label="Daily study target (hours)"><Input type="number" min={0.5} step={0.5} value={dailyTarget} onChange={(event) => setDailyTarget(Number(event.target.value))} /></Field>
          <Field label="Session duration (minutes)"><Input type="number" min={15} step={5} value={sessionLength} onChange={(event) => setSessionLength(Number(event.target.value))} /></Field>
          <Field label="Break duration (minutes)"><Input type="number" min={5} step={5} value={breakLength} onChange={(event) => setBreakLength(Number(event.target.value))} /></Field>
          <Field label="Preferred time"><Select value={preferredTime} onChange={(event) => setPreferredTime(event.target.value)}><option value="morning">Morning</option><option value="afternoon">Afternoon</option><option value="evening">Evening</option></Select></Field>
          <Field label="Priority preference"><Select value={priority} onChange={(event) => setPriority(event.target.value as typeof priority)}><option value="deadline">Nearest deadlines</option><option value="weak-topics">Weakest topics</option><option value="balanced">Balanced workload</option></Select></Field>
          <Field label="Available days" className="span-2">
            <div className="filter-chips">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                <button key={day} type="button" className={`filter-chip${days.includes(day) ? ' is-active' : ''}`} onClick={() => setDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day])}>{day}</button>
              ))}
            </div>
          </Field>
        </div>
      ) : (
        <div>
          <div className="callout" style={{ marginBottom: 14 }}>
            <Sparkles size={17} />
            <span>{preview.length} sessions generated. Target: {dailyTarget}h/day with {breakLength}-minute breaks.</span>
          </div>
          <div className="list">
            {preview.map((item, index) => (
              <div key={`${item.date}-${index}`} className="list-row">
                <span className="time-chip">{formatDate(item.date)} · {item.start}</span>
                <div className="list-row-main"><strong>{item.title}</strong><span>{item.duration} min focused session</span></div>
                <Badge tone="primary">{relativeDate(item.date)}</Badge>
              </div>
            ))}
            {preview.length === 0 && <p style={{ color: 'var(--muted)' }}>Select at least one available day and regenerate.</p>}
          </div>
          <Button variant="ghost" onClick={() => setPreview(null)} style={{ marginTop: 12 }}>Edit settings</Button>
        </div>
      )}
    </Modal>
  )
}

function SearchModal() {
  const { state, navigate, closeModal } = useStore()
  const [query, setQuery] = useState('')
  const normalized = query.trim().toLowerCase()
  const courseResults = normalized ? state.courses.filter((item) => `${item.name} ${item.code}`.toLowerCase().includes(normalized)).slice(0, 4) : []
  const taskResults = normalized ? state.tasks.filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(normalized)).slice(0, 5) : []
  const noteResults = normalized ? state.notes.filter((item) => `${item.title} ${item.content}`.toLowerCase().includes(normalized)).slice(0, 4) : []
  const eventResults = normalized ? state.events.filter((item) => `${item.title} ${item.topic}`.toLowerCase().includes(normalized)).slice(0, 4) : []

  return (
    <Modal title="Search StudyFlow" description="Find courses, tasks, notes and planner events." onClose={closeModal} size="lg">
      <Input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type to search…" />
      <div style={{ marginTop: 18 }}>
        {!normalized && (
          <div className="empty-state"><div className="empty-icon"><Search size={22} /></div><h3>Quick search</h3><p>Try “SQL”, “assignment” or “subnetting”.</p></div>
        )}
        {normalized && courseResults.length + taskResults.length + noteResults.length + eventResults.length === 0 && (
          <div className="empty-state"><div className="empty-icon"><Search size={22} /></div><h3>No results</h3><p>Nothing matched “{query}”. Try a different term.</p></div>
        )}
        {courseResults.length > 0 && <p className="eyebrow" style={{ marginTop: 16 }}>Courses</p>}
        {courseResults.map((course) => (
          <button key={course.id} type="button" className="popover-item" onClick={() => { navigate('learning', { courseId: course.id }); closeModal() }}><span className="course-swatch" style={{ background: course.color, width: 28, height: 28 }}>{(course.name[0] ?? 'C')}</span><span><strong>{course.name}</strong><span>{course.code} · {course.progress}% complete</span></span></button>
        ))}
        {taskResults.length > 0 && <p className="eyebrow" style={{ marginTop: 16 }}>Tasks</p>}
        {taskResults.map((task) => (
          <button key={task.id} type="button" className="popover-item" onClick={() => { navigate('tasks', { taskId: task.id }); closeModal() }}><Clock3 size={17} color="var(--primary)" /><span><strong>{task.title}</strong><span>{relativeDate(task.deadline)} · {task.priority} priority</span></span></button>
        ))}
        {noteResults.length > 0 && <p className="eyebrow" style={{ marginTop: 16 }}>Notes</p>}
        {noteResults.map((note) => (
          <button key={note.id} type="button" className="popover-item" onClick={() => { navigate('notes'); closeModal() }}><Search size={17} color="var(--primary)" /><span><strong>{note.title}</strong><span>{note.folder} · {note.tags.join(', ')}</span></span></button>
        ))}
        {eventResults.length > 0 && <p className="eyebrow" style={{ marginTop: 16 }}>Planner</p>}
        {eventResults.map((event) => (
          <button key={event.id} type="button" className="popover-item" onClick={() => { navigate('planner'); closeModal() }}><CalendarPlus size={17} color="var(--primary)" /><span><strong>{event.title}</strong><span>{formatDate(event.date)} · {event.start}</span></span></button>
        ))}
      </div>
    </Modal>
  )
}

function SessionCompleteModal({ payload }: { payload?: Payload }) {
  const { state, setState, closeModal, notify, addStudyMinutes } = useStore()
  const sessionId = stringValue(payload, 'sessionId')
  const session = state.sessions.find((item) => item.id === sessionId)
  const courseId = stringValue(payload, 'courseId', session?.courseId ?? state.courses[0]?.id ?? '')
  const topic = stringValue(payload, 'topic', session?.topic ?? '')
  const objective = stringValue(payload, 'objective', session?.objective ?? 'Focused study session')
  const plannedMinutes = numberValue(payload, 'plannedMinutes', session?.plannedMinutes ?? 45)
  const [minutes, setMinutes] = useState(plannedMinutes)
  const [rating, setRating] = useState(4)
  const [notes, setNotes] = useState('')
  const [completed, setCompleted] = useState(false)

  const submit = () => {
    const id = session?.id ?? uid('session')
    setState((current) => ({
      ...current,
      sessions: session
        ? current.sessions.map((item) => item.id === session.id ? {
          ...item, status: 'completed', actualMinutes: minutes, completedAt: todayKey(),
        } : item)
        : [{ id, courseId, topic, date: todayKey(), start: '18:00', plannedMinutes, actualMinutes: minutes, status: 'completed', objective, completedAt: todayKey() }, ...current.sessions],
      goals: current.goals.map((goal) => goal.type === 'hours'
        ? { ...goal, current: Number((goal.current + minutes / 60).toFixed(2)) }
        : goal),
      notifications: notes.trim()
        ? [{ id: uid('not'), title: 'Session reflection saved', body: `${topic || objective}: ${notes.trim()}`, category: 'Study reminders', time: 'Just now', read: false }, ...current.notifications]
        : current.notifications,
    }))
    addStudyMinutes(minutes)
    setCompleted(true)
    notify('Session complete. Nice work!')
  }

  if (completed) {
    return (
      <Modal title="Session summary" onClose={closeModal} footer={<Button onClick={closeModal}>Done</Button>}>
        <div style={{ textAlign: 'center', padding: 12 }}>
          <span className="choice-icon" style={{ width: 58, height: 58, margin: '0 auto' }}><Check size={26} /></span>
          <h3 style={{ marginTop: 14, fontSize: '1.1rem' }}>{minutes} minutes of focused work</h3>
          <p style={{ color: 'var(--muted)', marginTop: 6 }}>{topic || objective} · Focus rating {rating}/5</p>
        </div>
        <div className="card card-padded" style={{ marginTop: 18 }}>
          <p className="eyebrow">Next recommendation</p>
          <p style={{ marginTop: 6 }}>Take a {state.settings.breakDuration}-minute break, then review your flashcards for {topic || 'this topic'}.</p>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title="Complete study session" description={`${topic || objective} · planned ${plannedMinutes} minutes`} onClose={closeModal} footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Complete session</Button></>}>
      <div className="form-grid">
        <Field label="Actual duration (minutes)"><Input type="number" min={1} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} /></Field>
        <Field label="Focus rating">
          <Select value={rating} onChange={(event) => setRating(Number(event.target.value))}>
            <option value={1}>1 — Distracted</option><option value={2}>2 — Uneven</option><option value={3}>3 — Okay</option><option value={4}>4 — Focused</option><option value={5}>5 — Deep focus</option>
          </Select>
        </Field>
        <Field label="Session notes" className="span-2"><Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="What did you accomplish?" /></Field>
      </div>
      <ProgressBar value={(minutes / Math.max(1, plannedMinutes)) * 100} />
    </Modal>
  )
}

function RescheduleModal({ payload }: { payload?: Payload }) {
  const { state, setState, closeModal, notify } = useStore()
  const sessionId = stringValue(payload, 'sessionId')
  const session = state.sessions.find((item) => item.id === sessionId)
  const [date, setDate] = useState(stringValue(payload, 'date', session ? addDays(1, new Date(`${session.date}T12:00:00`)) : addDays(1)))
  const [time, setTime] = useState(stringValue(payload, 'time', session?.start ?? '18:00'))

  const submit = () => {
    if (!session || !date) return
    setState((current) => ({
      ...current,
      sessions: current.sessions.map((item) => item.id === session.id ? { ...item, date, start: time, status: 'rescheduled' } : item),
      notifications: [{ id: uid('not'), title: 'Session rescheduled', body: `${session.topic} moved to ${formatDate(date)} at ${time}.`, category: 'Rescheduled sessions', time: 'Just now', read: false }, ...current.notifications],
    }))
    notify('Session rescheduled.')
    closeModal()
  }

  return (
    <Modal title="Reschedule session" description={session ? `${session.topic} · currently ${formatDate(session.date)} at ${session.start}` : 'Pick a new date and time.'} onClose={closeModal} footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Reschedule</Button></>}>
      <div className="form-grid">
        <Field label="New date"><Input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></Field>
        <Field label="New time"><Input type="time" value={time} onChange={(event) => setTime(event.target.value)} /></Field>
      </div>
    </Modal>
  )
}

function ConfirmModal({ payload }: { payload?: Payload }) {
  const { closeModal } = useStore()
  const title = stringValue(payload, 'title', 'Are you sure?')
  const message = stringValue(payload, 'message', 'This action cannot be undone.')
  const confirmLabel = stringValue(payload, 'confirmLabel', 'Delete')
  const onConfirm = payload?.onConfirm as (() => void) | undefined

  return (
    <Modal title={title} onClose={closeModal} size="sm" footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button variant="danger" onClick={() => { onConfirm?.(); closeModal() }}>{confirmLabel}</Button></>}>
      <div style={{ display: 'flex', gap: 12 }}>
        <span className="stat-icon stat-danger"><AlertTriangle size={20} /></span>
        <p style={{ color: 'var(--muted)' }}>{message}</p>
      </div>
    </Modal>
  )
}

function FlashcardSetModal() {
  const { state, setState, closeModal, notify } = useStore()
  const [title, setTitle] = useState('')
  const [courseId, setCourseId] = useState(state.courses[0]?.id ?? '')
  const [topic, setTopic] = useState('')
  const [description, setDescription] = useState('')
  const [cards, setCards] = useState('What is a key term? | A clear definition')
  const [error, setError] = useState('')

  const submit = () => {
    if (!title.trim()) { setError('Enter a set title.'); return }
    const setId = uid('set')
    const parsed = cards.split('\n').map((line) => line.split('|')).filter((parts) => parts.length === 2)
    setState((current) => ({
      ...current,
      flashcardSets: [...current.flashcardSets, { id: setId, title: title.trim(), courseId, topic, description, color: '#635BFF' }],
      flashcards: [...current.flashcards, ...parsed.map(([front, back]) => ({ id: uid('card'), setId, front: front.trim(), back: back.trim(), box: 1 }))],
    }))
    notify('Flashcard set created.')
    closeModal()
  }

  return (
    <Modal title="Create flashcard set" description="Add one card per line using front | back." onClose={closeModal} size="lg" footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Create set</Button></>}>
      <FormError message={error} />
      <div className="form-grid">
        <Field label="Set title" required className="span-2"><Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Data structures essentials" /></Field>
        <Field label="Course"><CourseSelect value={courseId} onChange={setCourseId} allowEmpty={false} /></Field>
        <Field label="Topic"><Input value={topic} onChange={(event) => setTopic(event.target.value)} /></Field>
        <Field label="Description" className="span-2"><Input value={description} onChange={(event) => setDescription(event.target.value)} /></Field>
        <Field label="Cards" className="span-2"><Textarea value={cards} onChange={(event) => setCards(event.target.value)} style={{ minHeight: 160 }} /></Field>
      </div>
    </Modal>
  )
}

function QuizSetupModal({ payload }: { payload?: Payload }) {
  const { state, closeModal } = useStore()
  const onStart = payload?.onStart as ((questions: typeof state.questions, minutes: number) => void) | undefined
  const [courseId, setCourseId] = useState(stringValue(payload, 'courseId', state.courses[0]?.id ?? ''))
  const [topic, setTopic] = useState(stringValue(payload, 'topic', 'all'))
  const [count, setCount] = useState(5)
  const [difficulty, setDifficulty] = useState(stringValue(payload, 'difficulty', 'All'))
  const [timeLimit, setTimeLimit] = useState(15)
  const topics = Array.from(new Set(state.questions.filter((question) => question.courseId === courseId).map((question) => question.topic)))

  const submit = () => {
    const filtered = state.questions.filter((question) =>
      (!courseId || question.courseId === courseId) &&
      (topic === 'all' || question.topic === topic) &&
      (difficulty === 'All' || question.difficulty === difficulty))
    if (!filtered.length) return
    onStart?.(filtered.slice(0, count), timeLimit)
    closeModal()
  }

  return (
    <Modal title="Set up quiz practice" description="Choose what you want to be tested on." onClose={closeModal} footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={submit}>Start quiz</Button></>}>
      <div className="form-grid">
        <Field label="Subject"><CourseSelect value={courseId} onChange={(value) => { setCourseId(value); setTopic('all') }} /></Field>
        <Field label="Topic"><Select value={topic} onChange={(event) => setTopic(event.target.value)}><option value="all">All topics</option>{topics.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Number of questions"><Input type="number" min={1} max={20} value={count} onChange={(event) => setCount(Number(event.target.value))} /></Field>
        <Field label="Difficulty"><Select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option>All</option><option>Easy</option><option>Medium</option><option>Hard</option></Select></Field>
        <Field label="Time limit (minutes)" className="span-2"><Input type="number" min={5} max={60} value={timeLimit} onChange={(event) => setTimeLimit(Number(event.target.value))} /></Field>
      </div>
    </Modal>
  )
}

function NotificationSettingsModal() {
  const { state, updateSettings, closeModal, notify } = useStore()
  const [preferences, setPreferences] = useState(state.settings.notifications)
  return (
    <Modal title="Notification settings" description="Choose which reminders you want to receive." onClose={closeModal} size="sm" footer={<><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button onClick={() => { updateSettings({ notifications: preferences }); notify('Notification preferences saved.'); closeModal() }}>Save preferences</Button></>}>
      <div className="stack" style={{ gap: 4 }}>
        {notificationCategories.map((category) => (
          <Toggle key={category} label={category} checked={preferences[category]} onChange={(checked) => setPreferences((current) => ({ ...current, [category]: checked }))} />
        ))}
      </div>
    </Modal>
  )
}
