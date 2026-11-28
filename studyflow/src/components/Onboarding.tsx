import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  Compass,
  GraduationCap,
  Plus,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button, Field, Input, Select } from './ui'
import { useStore } from '../lib/store'
import { CATEGORY_LABELS } from '../lib/data'
import { addDays, minutesToTime, parseDate, timeToMinutes, uid } from '../lib/format'
import type { LearningCategory, UserSettings } from '../lib/types'

const categories: { value: LearningCategory; label: string; description: string; icon: LucideIcon }[] = [
  { value: 'college', label: 'College', description: 'Courses, CATs, projects and semester exams.', icon: GraduationCap },
  { value: 'tvet', label: 'TVET', description: 'CBET units, practical work and competency checks.', icon: Wrench },
  { value: 'university', label: 'University', description: 'Modules, coursework, research and examinations.', icon: BookOpen },
  { value: 'high-school', label: 'High school', description: 'Subjects, homework, revision and term exams.', icon: Sparkles },
  { value: 'self-learning', label: 'Self-learning', description: 'Skills, roadmaps, projects and milestones.', icon: Compass },
]

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const suggestedCourses = ['Java Programming', 'Database Development', 'Networking', 'Basic Electronics', 'Graphic Design', 'Web Development', 'Mathematics', 'Communication Skills']

export default function Onboarding() {
  const { state, setState, updateSettings } = useStore()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<UserSettings>(state.settings)
  const [categoryChosen, setCategoryChosen] = useState(false)
  const [subjects, setSubjects] = useState<string[]>([])
  const [newSubject, setNewSubject] = useState('')
  const [available, setAvailable] = useState<string[]>(state.settings.availability)
  const [generated, setGenerated] = useState(false)
  const [plan, setPlan] = useState<{ date: string; day: string; title: string; subject: string; start: string; duration: number }[]>([])

  const patch = (update: Partial<UserSettings>) => setForm((current) => ({ ...current, ...update }))
  const categoryInfo = CATEGORY_LABELS[form.category]
  const finalCourseCount = state.courses.length + subjects.filter((name) => !state.courses.some((course) => course.name.toLowerCase() === name.toLowerCase())).length

  const generatePlan = () => {
    const pool = subjects.length ? subjects : state.courses.map((course) => course.name)
    const entries = available.slice(0, 7).map((day, index) => {
      const date = nextWeekday(day, index)
      const subject = pool[index % Math.max(1, pool.length)] ?? 'Focused revision'
      return {
        date,
        day,
        title: `${subject} — deep work`,
        subject,
        start: `${String(8 + (index % 3) * 4).padStart(2, '0')}:00`,
        duration: form.sessionDuration,
      }
    })
    setPlan(entries)
    setGenerated(true)
  }

  const finish = () => {
    const finalSettings: UserSettings = { ...form, availability: available }
    setState((current) => {
      const additions = subjects
        .filter((name) => !current.courses.some((course) => course.name.toLowerCase() === name.toLowerCase()))
        .map((name, index) => ({
          id: uid('course'),
          name,
          code: `NEW ${String(index + 1).padStart(3, '0')}`,
          color: ['#635BFF', '#14B8A6', '#F59E0B', '#EC4899'][index % 4],
          progress: 0,
          topics: [],
          weeklyTarget: 3,
          hoursCompleted: 0,
          nextDeadline: '',
          description: 'Added during onboarding.',
        }))
      const allCourses = [...current.courses, ...additions]
      const courseIdFor = (subject: string) => allCourses.find((course) => course.name.toLowerCase() === subject.toLowerCase())?.id ?? ''
      const events = plan.map((item) => ({
        id: uid('event'), title: item.title, courseId: courseIdFor(item.subject), topic: '', type: 'Study' as const,
        date: item.date, start: item.start, end: minutesToTime(timeToMinutes(item.start) + item.duration),
        duration: item.duration, priority: 'Medium' as const, description: 'Generated during onboarding.',
      }))
      const sessions = plan.map((item) => ({
        id: uid('session'), courseId: courseIdFor(item.subject), topic: item.subject, date: item.date, start: item.start,
        plannedMinutes: item.duration, actualMinutes: 0, status: 'planned' as const,
        objective: `Focused study block for ${item.subject}.`,
      }))
      return {
        ...current,
        onboarded: true,
        settings: finalSettings,
        courses: [...current.courses, ...additions],
        events: [...current.events, ...events],
        sessions: [...current.sessions, ...sessions],
      }
    })
    updateSettings(finalSettings)
  }

  const profileComplete = Boolean(
    form.name.trim() &&
    form.institution.trim() &&
    form.program.trim() &&
    (form.category === 'self-learning' ? form.roadmap.trim() : form.level.trim()),
  )
  const goalsComplete = form.dailyGoal > 0 && form.weeklyGoal > 0 && form.breakDuration >= 5
  const canContinue =
    step === 1 ||
    (step === 2 && categoryChosen) ||
    (step === 3 && profileComplete) ||
    (step === 4 && subjects.length > 0) ||
    (step === 5 && available.length > 0) ||
    (step === 6 && goalsComplete && profileComplete) ||
    (step === 7 && generated && plan.length > 0) ||
    step === 8

  const validationMessage =
    step === 2 ? 'Choose how you learn to continue.' :
    step === 3 ? 'Add your name, institution, programme and learning stage to continue.' :
    step === 4 ? `Add at least one ${categoryInfo.units.toLowerCase().replace(/s$/, '')} to continue.` :
    step === 5 ? 'Choose at least one available day to continue.' :
    step === 6 && !profileComplete ? 'Complete your profile details and learning stage to continue.' :
    step === 6 ? 'Enter a daily goal, weekly goal and break duration to continue.' :
    step === 7 ? 'Generate a study plan to continue.' : ''

  return (
    <div className="onboarding">
      <div className="onboarding-card">
        <div className="onboarding-top">
          <div className="brand">
            <span className="brand-mark"><Sparkles size={19} /></span>
            <span className="brand-text">
              <span className="brand-name">StudyFlow</span>
              <span className="brand-tag">Plan. Learn. Track. Improve.</span>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Step {step} of 8</span>
            <div className="step-dots" aria-label={`Step ${step} of 8`}>
              {Array.from({ length: 8 }, (_, index) => <span key={index} className={`step-dot${index < step ? ' is-active' : ''}`} />)}
            </div>
          </div>
        </div>

        <div className="onboarding-body">
          {step === 1 && (
            <>
              <p className="eyebrow">Welcome</p>
              <h1>Your study life, finally organised.</h1>
              <p>StudyFlow brings your courses, deadlines, study sessions, revision and progress into one calm workspace. Let’s set it up around the way you learn.</p>
              <div className="grid-3">
                {[
                  { icon: CalendarCheck, title: 'Plan realistically', text: 'Build a schedule that fits your actual availability.' },
                  { icon: Target, title: 'Track what matters', text: 'See study time, mastery and goals in one view.' },
                  { icon: Sparkles, title: 'Improve steadily', text: 'Get revision prompts and focused recommendations.' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.title} className="card card-padded">
                      <span className="choice-icon"><Icon size={19} /></span>
                      <h3 style={{ marginTop: 12 }}>{item.title}</h3>
                      <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: 5 }}>{item.text}</p>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="eyebrow">Personalise</p>
              <h1>How do you learn?</h1>
              <p>We’ll adapt labels, planning suggestions and your workspace to match your learning category.</p>
              <div className="choice-grid">
                {categories.map((category) => {
                  const Icon = category.icon
                  return (
                    <button key={category.value} type="button" className={`choice-card${form.category === category.value ? ' is-active' : ''}`} aria-pressed={form.category === category.value} onClick={() => { patch({ category: category.value }); setCategoryChosen(true) }}>
                      <span className="choice-icon"><Icon size={20} /></span>
                      <strong>{category.label}</strong>
                      <span>{category.description}</span>
                      {form.category === category.value && <Check size={16} color="var(--primary)" />}
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <p className="eyebrow">Your programme</p>
              <h1>Tell us about your {categoryInfo.context.toLowerCase()} setup.</h1>
              <p>These details appear across your planner and learning workspace.</p>
              <div className="form-grid">
                <Field label="Your name" className="span-2">
                  <Input value={form.name} onChange={(event) => patch({ name: event.target.value })} placeholder="e.g. Amina Yusuf" required />
                </Field>
                <Field label="Institution" className="span-2">
                  <Input value={form.institution} onChange={(event) => patch({ institution: event.target.value })} placeholder="Institution or learning platform" required />
                </Field>
                <Field label={form.category === 'self-learning' ? 'Learning path' : 'Programme'}>
                  <Input value={form.program} onChange={(event) => patch({ program: event.target.value })} placeholder="e.g. Diploma in Computer Science" required />
                </Field>
                <Field label={categoryInfo.level}>
                  <Input value={form.level} onChange={(event) => patch({ level: event.target.value })} placeholder={form.category === 'high-school' ? 'Grade 12' : 'Semester 2'} required />
                </Field>
                {form.category === 'self-learning' && (
                  <Field label="Learning roadmap" className="span-2">
                    <Input value={form.roadmap} onChange={(event) => patch({ roadmap: event.target.value })} placeholder="e.g. Front-end development" required />
                  </Field>
                )}
                <Field label="Timezone">
                  <Select value={form.timezone} onChange={(event) => patch({ timezone: event.target.value })}>
                    <option>Africa/Nairobi</option>
                    <option>Africa/Lagos</option>
                    <option>Europe/London</option>
                    <option>America/New_York</option>
                    <option>Asia/Singapore</option>
                  </Select>
                </Field>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <p className="eyebrow">Learning areas</p>
              <h1>Add your {categoryInfo.units.toLowerCase()}.</h1>
              <p>Choose from common options or add your own. You can manage these later in My Learning.</p>
              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <Input value={newSubject} onChange={(event) => setNewSubject(event.target.value)} placeholder="Add a course or skill" onKeyDown={(event) => {
                  if (event.key === 'Enter' && newSubject.trim()) {
                    setSubjects((current) => [...current, newSubject.trim()])
                    setNewSubject('')
                  }
                }} />
                <Button onClick={() => { if (newSubject.trim()) { setSubjects((current) => [...current, newSubject.trim()]); setNewSubject('') } }}>Add</Button>
              </div>
              <div className="filter-chips">
                {suggestedCourses.map((course) => (
                  <button key={course} type="button" className={`filter-chip${subjects.includes(course) ? ' is-active' : ''}`} onClick={() => setSubjects((current) => current.includes(course) ? current.filter((item) => item !== course) : [...current, course])}>
                    {subjects.includes(course) ? <Check size={12} /> : <Plus size={12} />}{course}
                  </button>
                ))}
              </div>
              {subjects.length > 0 && (
                <div className="card card-padded" style={{ marginTop: 16 }}>
                  <strong>Selected ({subjects.length})</strong>
                  <div className="tag-list" style={{ marginTop: 10 }}>{subjects.map((subject) => <span key={subject} className="tag">{subject}</span>)}</div>
                </div>
              )}
            </>
          )}

          {step === 5 && (
            <>
              <p className="eyebrow">Availability</p>
              <h1>When can you study?</h1>
              <p>Choose the days you can realistically commit to a focused session. We’ll use these in your study plan.</p>
              <div className="filter-chips">
                {days.map((day) => (
                  <button key={day} type="button" className={`filter-chip${available.includes(day) ? ' is-active' : ''}`} onClick={() => setAvailable((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day])}>
                    {available.includes(day) ? <Check size={12} /> : <Plus size={12} />}{day}
                  </button>
                ))}
              </div>
              <div className="card card-padded" style={{ marginTop: 18 }}>
                <strong>Preferred session length</strong>
                <div className="preset-grid" style={{ justifyContent: 'flex-start', marginTop: 12 }}>
                  {[25, 45, 60, 90].map((minutes) => (
                    <button key={minutes} type="button" className={`preset${form.sessionDuration === minutes ? ' is-active' : ''}`} onClick={() => patch({ sessionDuration: minutes })}>{minutes} min</button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <p className="eyebrow">Goals</p>
              <h1>Set a realistic starting target.</h1>
              <p>You can adjust these any time. We start conservatively so your plan stays achievable.</p>
              <div className="form-grid">
                <Field label="Daily study goal">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Input type="number" min={0.5} max={12} step={0.5} value={form.dailyGoal} onChange={(event) => patch({ dailyGoal: Number(event.target.value) })} />
                    <span style={{ color: 'var(--muted)' }}>hours</span>
                  </div>
                </Field>
                <Field label="Weekly study goal">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Input type="number" min={1} max={60} step={1} value={form.weeklyGoal} onChange={(event) => patch({ weeklyGoal: Number(event.target.value) })} />
                    <span style={{ color: 'var(--muted)' }}>hours</span>
                  </div>
                </Field>
                <Field label="Break duration">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Input type="number" min={5} max={45} step={5} value={form.breakDuration} onChange={(event) => patch({ breakDuration: Number(event.target.value) })} />
                    <span style={{ color: 'var(--muted)' }}>minutes</span>
                  </div>
                </Field>
                <Field label="Study focus">
                  <Select value={form.category} onChange={(event) => { patch({ category: event.target.value as LearningCategory }); setCategoryChosen(true) }}>
                    {categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                  </Select>
                </Field>
                {form.category === 'self-learning' ? (
                  <Field label="Learning roadmap" className="span-2">
                    <Input value={form.roadmap} onChange={(event) => patch({ roadmap: event.target.value })} placeholder="e.g. Front-end development" required />
                  </Field>
                ) : (
                  <Field label={categoryInfo.level} className="span-2">
                    <Input value={form.level} onChange={(event) => patch({ level: event.target.value })} placeholder="e.g. Semester 2" required />
                  </Field>
                )}
              </div>
            </>
          )}

          {step === 7 && (
            <>
              <p className="eyebrow">Your plan</p>
              <h1>Generate your first study plan.</h1>
              <p>Based on {available.length} available days, a {form.dailyGoal}-hour daily goal and {form.sessionDuration}-minute sessions.</p>
              {!generated ? (
                <div style={{ textAlign: 'center', padding: 30 }}>
                  <span className="choice-icon" style={{ width: 56, height: 56 }}><Sparkles size={26} /></span>
                  <Button size="lg" style={{ marginTop: 16 }} onClick={generatePlan}>Generate plan</Button>
                </div>
              ) : (
                <div className="stack">
                  {plan.map((item, index) => (
                    <div key={`${item.date}-${index}`} className="list-row">
                      <span className="time-chip">{item.day}</span>
                      <div className="list-row-main">
                        <strong>{item.title}</strong>
                        <span>{item.duration} min study + {form.breakDuration} min break</span>
                      </div>
                      <BadgeCheck />
                    </div>
                  ))}
                  {plan.length === 0 && <p style={{ color: 'var(--muted)' }}>Select at least one available day and regenerate.</p>}
                  <Button variant="ghost" onClick={generatePlan}>Regenerate plan</Button>
                </div>
              )}
            </>
          )}

          {step === 8 && (
            <>
              <p className="eyebrow">Ready</p>
              <h1>You’re all set, {form.name.split(' ')[0]}.</h1>
              <p>Your workspace is personalised for {categoryInfo.context.toLowerCase()} with {finalCourseCount} learning areas, {available.length} study days and a {form.weeklyGoal}-hour weekly goal.</p>
              <div className="grid-3">
                {[
                  { icon: BookOpen, value: String(finalCourseCount), label: 'Learning areas' },
                  { icon: CalendarCheck, value: String(available.length), label: 'Study days' },
                  { icon: Target, value: `${form.weeklyGoal}h`, label: 'Weekly goal' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.label} className="card card-padded" style={{ textAlign: 'center' }}>
                      <span className="choice-icon" style={{ margin: '0 auto' }}><Icon size={19} /></span>
                      <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.5rem', fontWeight: 800, marginTop: 10 }}>{item.value}</p>
                      <p style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{item.label}</p>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {!canContinue && validationMessage && <p className="field-error" role="status" style={{ margin: '0 32px 16px' }}>{validationMessage}</p>}

        <div className="onboarding-footer">
          <div>
            {step > 1 ? <Button variant="ghost" onClick={() => setStep((value) => value - 1)}><ArrowLeft size={16} /> Back</Button> : <span className="eyebrow">Required setup</span>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button disabled={!canContinue} onClick={() => step === 8 ? finish() : setStep((value) => Math.min(8, value + 1))}>
              {step === 8 ? 'Open dashboard' : 'Continue'} {step === 8 ? <Check size={16} /> : <ArrowRight size={16} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function BadgeCheck() {
  return <span className="badge badge-success"><Check size={12} /> Planned</span>
}

function nextWeekday(dayName: string, index: number): string {
  const offset = Math.floor(index / 7) * 7
  for (let day = 0; day < 7; day += 1) {
    const key = addDays(offset + day)
    if (parseDate(key).toLocaleDateString('en-US', { weekday: 'long' }) === dayName) return key
  }
  return addDays(index)
}
