import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  BellOff,
  CalendarClock,
  Coffee,
  Droplets,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Target,
  Timer,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Field,
  IconButton,
  Input,
  PageHeader,
  SectionHeading,
  Select,
  Textarea,
  Toggle,
} from '../components/ui'
import { formatMinutes, relativeDate, todayKey } from '../lib/format'
import { useStore } from '../lib/store'

type TimerMode = 'focus' | 'break'
type Preset = '15' | '25' | '45' | '60' | '90' | 'custom'

const presetValues: { value: Preset; label: string; minutes: number }[] = [
  { value: '15', label: '15 min', minutes: 15 },
  { value: '25', label: '25 min', minutes: 25 },
  { value: '45', label: '45 min', minutes: 45 },
  { value: '60', label: '60 min', minutes: 60 },
  { value: '90', label: '90 min', minutes: 90 },
  { value: 'custom', label: 'Custom', minutes: 0 },
]

const tips = [
  { icon: BellOff, title: 'Silence notifications', text: 'Put your phone away and close chat apps before you begin.' },
  { icon: Target, title: 'One clear objective', text: 'Write down exactly what “done” looks like for this block.' },
  { icon: Droplets, title: 'Hydrate and breathe', text: 'Keep water nearby and take a slow breath when you feel stuck.' },
  { icon: Lightbulb, title: 'Capture stray thoughts', text: 'Note distractions on paper and return to them after the timer.' },
]

function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

export default function Focus() {
  const { state, route, navigate, openModal, notify } = useStore()
  const initialMinutes = Math.max(1, state.settings.sessionDuration)
  const [mode, setMode] = useState<TimerMode>('focus')
  const [preset, setPreset] = useState<Preset>('45')
  const [minutes, setMinutes] = useState(initialMinutes)
  const [customMinutes, setCustomMinutes] = useState(30)
  const [secondsLeft, setSecondsLeft] = useState(initialMinutes * 60)
  const [running, setRunning] = useState(false)
  const [courseId, setCourseId] = useState(state.courses[0]?.id ?? '')
  const [topic, setTopic] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [objective, setObjective] = useState('')
  const completedRef = useRef(false)

  const selectedCourse = state.courses.find((course) => course.id === courseId)
  const courseColor = selectedCourse?.color ?? 'var(--primary)'
  const totalSeconds = Math.max(1, minutes * 60)
  const progress = Math.max(0, Math.min(100, ((totalSeconds - secondsLeft) / totalSeconds) * 100))

  const topicOptions = useMemo(() => {
    const topics = state.courses
      .filter((course) => course.id === courseId)
      .flatMap((course) => course.topics.map((item) => item.name))
    const fromSessions = state.sessions
      .filter((session) => session.courseId === courseId && session.topic)
      .map((session) => session.topic)
    return Array.from(new Set([...topics, ...fromSessions]))
  }, [state.courses, state.sessions, courseId])

  const upcomingSessions = useMemo(() => {
    const today = todayKey()
    return state.sessions
      .filter((session) => (session.status === 'planned' || session.status === 'rescheduled') && session.date >= today)
      .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`))
  }, [state.sessions])

  const nextSession = upcomingSessions.find((session) => session.id !== sessionId)
  const nextCourse = state.courses.find((course) => course.id === nextSession?.courseId)

  useEffect(() => {
    if (!route.sessionId) return
    const session = state.sessions.find((item) => item.id === route.sessionId)
    if (!session) return
    setSessionId(session.id)
    setCourseId(session.courseId)
    setTopic(session.topic)
    setObjective(session.objective)
    setMinutes(Math.max(1, session.plannedMinutes))
    setSecondsLeft(Math.max(1, session.plannedMinutes) * 60)
    setPreset(presetValues.find((item) => item.minutes === session.plannedMinutes)?.value ?? 'custom')
    setRunning(false)
    completedRef.current = false
  }, [route.sessionId])

  useEffect(() => {
    if (!running) return
    const interval = window.setInterval(() => setSecondsLeft((current) => Math.max(0, current - 1)), 1000)
    return () => window.clearInterval(interval)
  }, [running])

  useEffect(() => {
    if (secondsLeft > 0 || completedRef.current) return
    completedRef.current = true
    setRunning(false)
    if (mode === 'break') {
      notify('Break complete. Ready for your next focus block?', 'info')
      setMode('focus')
      setMinutes(Math.max(1, state.settings.sessionDuration))
      setSecondsLeft(Math.max(1, state.settings.sessionDuration) * 60)
      return
    }
    openModal('session-complete', { sessionId, courseId, topic, objective, plannedMinutes: minutes })
    notify(`${minutes} minutes elapsed. Complete your session summary.`, 'info')
  }, [secondsLeft, mode, minutes, sessionId, state.settings.sessionDuration, openModal, notify])

  const applyMinutes = (value: number) => {
    const safe = Math.max(1, Math.min(180, Math.round(value)))
    setMinutes(safe)
    setSecondsLeft(safe * 60)
    setRunning(false)
    completedRef.current = false
  }

  const selectPreset = (value: Preset) => {
    setPreset(value)
    if (value === 'custom') applyMinutes(customMinutes)
    else applyMinutes(presetValues.find((item) => item.value === value)?.minutes ?? 25)
  }

  const switchMode = (next: TimerMode) => {
    if (next === mode) return
    setMode(next)
    setRunning(false)
    completedRef.current = false
    const value = next === 'break' ? Math.max(1, state.settings.breakDuration) : Math.max(1, state.settings.sessionDuration)
    applyMinutes(value)
  }

  const resetTimer = () => {
    setRunning(false)
    setSecondsLeft(totalSeconds)
    completedRef.current = false
  }

  const startTimer = () => {
    if (secondsLeft <= 0) setSecondsLeft(totalSeconds)
    completedRef.current = false
    setRunning(true)
  }

  const endSession = () => {
    setRunning(false)
    openModal('session-complete', { sessionId, courseId, topic, objective, plannedMinutes: minutes })
  }

  const loadSession = (id: string) => {
    const session = state.sessions.find((item) => item.id === id)
    setSessionId(id)
    if (!session) {
      setObjective('')
      setTopic('')
      return
    }
    setCourseId(session.courseId)
    setTopic(session.topic)
    setObjective(session.objective)
    setMinutes(Math.max(1, session.plannedMinutes))
    setSecondsLeft(Math.max(1, session.plannedMinutes) * 60)
    setPreset(presetValues.find((item) => item.minutes === session.plannedMinutes)?.value ?? 'custom')
    setRunning(false)
    completedRef.current = false
  }

  const startNextSession = () => {
    if (!nextSession) return
    navigate('focus', { sessionId: nextSession.id })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Distraction-free study"
        title="Focus mode"
        subtitle="Set an intention, start the timer and give one topic your full attention."
        action={<Button variant="secondary" onClick={() => navigate('sessions')}><CalendarClock size={16} /> View sessions</Button>}
      />

      <div className="focus-layout">
        <div className="focus-panel">
          <div style={{ width: '100%' }}>
            <Card>
            <div className="stack" style={{ gap: 18 }}>
              <div className="focus-subject" style={{ justifyContent: 'center' }}>
                <span className="course-swatch" style={{ background: courseColor, width: 32, height: 32 }}>
                  {(selectedCourse?.name[0] ?? 'F').toUpperCase()}
                </span>
                <div>
                  <p className="eyebrow" style={{ margin: 0 }}>{mode === 'focus' ? 'Focus session' : 'Recovery break'}</p>
                  <strong style={{ fontSize: '0.9rem' }}>{selectedCourse?.name ?? 'Independent study'}</strong>
                </div>
                <Badge tone={mode === 'focus' ? 'primary' : 'success'}>{mode === 'focus' ? 'Deep work' : 'Break'}</Badge>
              </div>

              <div
                className="timer-ring"
                style={{ background: `conic-gradient(${mode === 'break' ? 'var(--secondary)' : courseColor} ${progress}%, var(--surface-2) ${progress}%)` }}
                role="timer"
                aria-label={`${clock(secondsLeft)} remaining`}
              >
                <div className="timer-ring-inner">
                  <p className="timer-mode">{mode === 'focus' ? 'Focus' : 'Break'} · {minutes} min</p>
                  <p className="timer-time">{clock(secondsLeft)}</p>
                  <p style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{running ? 'In progress' : progress > 0 ? 'Paused' : 'Ready to begin'}</p>
                </div>
              </div>

              <div className="focus-controls">
                {running ? (
                  <Button size="lg" onClick={() => setRunning(false)}><Pause size={17} /> Pause</Button>
                ) : (
                  <Button size="lg" onClick={startTimer}><Play size={17} /> {progress > 0 && secondsLeft > 0 ? 'Resume' : 'Start focus'}</Button>
                )}
                <Button size="lg" variant="secondary" onClick={resetTimer}><RotateCcw size={17} /> Reset</Button>
                <Button size="lg" variant="outline" onClick={endSession}><Square size={16} /> End session</Button>
              </div>

              <div>
                <p className="eyebrow" style={{ textAlign: 'center' }}>Session length</p>
                <div className="preset-grid">
                  {presetValues.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      className={`preset${preset === item.value ? ' is-active' : ''}`}
                      aria-pressed={preset === item.value}
                      onClick={() => selectPreset(item.value)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {preset === 'custom' && (
                  <div style={{ maxWidth: 220, margin: '12px auto 0' }}>
                    <Field label="Custom minutes">
                      <Input
                        type="number"
                        min={1}
                        max={180}
                        value={customMinutes}
                        onChange={(event) => {
                          const value = Math.max(1, Math.min(180, Number(event.target.value) || 1))
                          setCustomMinutes(value)
                          applyMinutes(value)
                        }}
                      />
                    </Field>
                  </div>
                )}
              </div>

              <div style={{ width: '100%', maxWidth: 460, margin: '0 auto', display: 'grid', gap: 12, textAlign: 'left' }}>
                <Toggle label="Break mode" checked={mode === 'break'} onChange={(checked) => switchMode(checked ? 'break' : 'focus')} />
                <Field label="Subject">
                  <Select
                    value={courseId}
                    onChange={(event) => { setCourseId(event.target.value); setTopic(''); setSessionId('') }}
                  >
                    <option value="">Independent study</option>
                    {state.courses.map((course) => <option key={course.id} value={course.id}>{course.name} ({course.code})</option>)}
                  </Select>
                </Field>
                <Field label="Topic">
                  <Select value={topic} onChange={(event) => setTopic(event.target.value)}>
                    <option value="">Choose a topic</option>
                    {topicOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                  </Select>
                </Field>
                <Field label="Study session" hint="Loading a session syncs its planned duration and objective.">
                  <Select value={sessionId} onChange={(event) => loadSession(event.target.value)}>
                    <option value="">No linked session</option>
                    {upcomingSessions.map((session) => (
                      <option key={session.id} value={session.id}>
                        {formatMinutes(session.plannedMinutes)} · {relativeDate(session.date)} · {session.topic}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Objective">
                  <Textarea
                    value={objective}
                    onChange={(event) => setObjective(event.target.value)}
                    placeholder="What will you finish in this block?"
                    style={{ minHeight: 76 }}
                  />
                </Field>
              </div>
            </div>
            </Card>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 18 }}>
        <Card>
          <SectionHeading title="Focus tips" subtitle="Small habits that make deep work easier." />
          <div className="insight-list">
            {tips.map((tip) => (
              <div key={tip.title} className="insight">
                <tip.icon size={18} />
                <div><strong>{tip.title}</strong><p>{tip.text}</p></div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <SectionHeading
            title="Next recommended session"
            subtitle="Based on your upcoming schedule."
            action={<Badge tone="primary"><Sparkles size={12} /> Suggested</Badge>}
          />
          {nextSession ? (
            <div className="recommendation" style={{ alignItems: 'flex-start' }}>
              <span className="recommendation-icon" style={{ background: nextCourse?.color ?? 'var(--primary-soft)', color: '#fff' }}><Timer size={17} /></span>
              <div style={{ flex: 1 }}>
                <strong>{nextSession.topic}</strong>
                <p>{nextCourse?.name ?? 'Independent study'} · {formatMinutes(nextSession.plannedMinutes)}</p>
                <p style={{ marginTop: 8 }}>{relativeDate(nextSession.date)} at {nextSession.start}</p>
                <div className="row-actions" style={{ marginTop: 12 }}>
                  <Button size="sm" onClick={startNextSession}>Start this session <ArrowRight size={14} /></Button>
                  <IconButton label="View all sessions" onClick={() => navigate('sessions')}><CalendarClock size={17} /></IconButton>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 24 }}>
              <div className="empty-icon"><Coffee size={22} /></div>
              <h3>All caught up</h3>
              <p>No upcoming sessions right now. Enjoy the break or plan another block.</p>
              <Button variant="secondary" onClick={() => navigate('sessions')}>Plan a session</Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
