import { useEffect, useState } from 'react'
import {
  Bell,
  BookOpen,
  Compass,
  GraduationCap,
  LockKeyhole,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  School,
  ShieldCheck,
  Sun,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  SectionHeading,
  Select,
  Toggle,
} from '../components/ui'
import { CATEGORY_LABELS } from '../lib/data'
import { useStore } from '../lib/store'
import type { LearningCategory, NotificationCategory, UserSettings } from '../lib/types'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const timezones = [
  'Africa/Nairobi',
  'Africa/Lagos',
  'Europe/London',
  'UTC',
  'America/New_York',
  'Asia/Tokyo',
  'Asia/Singapore',
]

const categoryOptions: { value: LearningCategory; icon: LucideIcon; description: string }[] = [
  { value: 'college', icon: GraduationCap, description: 'Diplomas, certificates and college coursework' },
  { value: 'tvet', icon: Wrench, description: 'CBET units and competency-based assessments' },
  { value: 'university', icon: BookOpen, description: 'Degree modules, coursework and examinations' },
  { value: 'high-school', icon: School, description: 'Subjects, homework and grade-level goals' },
  { value: 'self-learning', icon: Compass, description: 'Skill roadmaps, projects and personal goals' },
]

export default function SettingsPage() {
  const { state, setState, updateSettings, openModal, notify, resetWorkspace } = useStore()
  const [form, setForm] = useState<UserSettings>(state.settings)
  const [activeSection, setActiveSection] = useState('profile')
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [passwordError, setPasswordError] = useState('')

  const notificationCategories = Object.keys(state.settings.notifications) as NotificationCategory[]
  const labels = CATEGORY_LABELS[form.category]

  useEffect(() => {
    setForm(state.settings)
  }, [state.settings])

  function updateField<K extends keyof UserSettings>(key: K, value: UserSettings[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const goTo = (id: string) => {
    setActiveSection(id)
    document.getElementById(`settings-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const toggleDay = (day: string) => {
    setForm((current) => ({
      ...current,
      availability: current.availability.includes(day)
        ? current.availability.filter((item) => item !== day)
        : [...current.availability, day],
    }))
  }

  const toggleNotification = (category: NotificationCategory, checked: boolean) => {
    setForm((current) => ({ ...current, notifications: { ...current.notifications, [category]: checked } }))
  }

  const changeTheme = (theme: 'light' | 'dark') => {
    updateField('theme', theme)
    updateSettings({ theme })
  }

  const save = () => {
    updateSettings(form)
    notify('Settings saved successfully.')
  }

  const discard = () => {
    setForm(state.settings)
    notify('Unsaved changes discarded.', 'info')
  }

  const changePassword = () => {
    if (!passwords.current) { setPasswordError('Enter your current password.'); return }
    if (passwords.next.length < 8) { setPasswordError('New password must be at least 8 characters.'); return }
    if (passwords.next !== passwords.confirm) { setPasswordError('New passwords do not match.'); return }
    setPasswordError('')
    setPasswords({ current: '', next: '', confirm: '' })
    notify('Password updated for this prototype account.')
  }

  const sections = [
    { id: 'profile', label: 'Profile' },
    { id: 'learning', label: 'Learning category' },
    { id: 'academic', label: 'Academic details' },
    { id: 'preferences', label: 'Study preferences' },
    { id: 'appearance', label: 'Appearance & alerts' },
    { id: 'security', label: 'Security & account' },
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Personalise your workspace"
        title="Settings"
        subtitle="Manage your profile, learning context, study rhythm and account preferences."
        action={<Button onClick={save}><Save size={16} /> Save changes</Button>}
      />

      <div className="settings-layout">
        <Card className="settings-nav" padded={false}>
          <div style={{ padding: 8 }}>
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                className={`nav-item${activeSection === section.id ? ' is-active' : ''}`}
                aria-current={activeSection === section.id ? 'true' : undefined}
                onClick={() => goTo(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>
        </Card>

        <div className="stack">
          <div id="settings-profile">
            <Card className="settings-section">
              <SectionHeading title="Profile" subtitle="How your name and avatar appear across StudyFlow." />
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                <Avatar name={form.name} size={58} />
                <div>
                  <strong style={{ fontSize: '0.95rem' }}>{form.name || 'Your name'}</strong>
                  <p style={{ color: 'var(--muted)', fontSize: '0.76rem' }}>{labels.context} learner · {form.level || 'Add your level'}</p>
                </div>
              </div>
              <div className="form-grid">
                <Field label="Full name" required>
                  <Input value={form.name} onChange={(event) => updateField('name', event.target.value)} placeholder="Your full name" />
                </Field>
                <Field label="Email address" hint="Prototype account — connected to a backend later.">
                  <Input type="email" value="elijah.mwangi@student.example" readOnly />
                </Field>
              </div>
            </Card>
          </div>

          <div id="settings-learning">
            <Card className="settings-section">
              <SectionHeading title="Learning category" subtitle="We adapt labels and planning to the way you learn." action={<Badge tone="primary">{labels.context}</Badge>} />
              <div className="choice-grid">
                {categoryOptions.map((option) => {
                  const Icon = option.icon
                  const active = form.category === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`choice-card${active ? ' is-active' : ''}`}
                      onClick={() => updateField('category', option.value)}
                      aria-pressed={active}
                    >
                      <span className="choice-icon"><Icon size={18} /></span>
                      <strong>{CATEGORY_LABELS[option.value].context}</strong>
                      <span>{option.description}</span>
                    </button>
                  )
                })}
              </div>
              <div className="recommendation" style={{ marginTop: 16 }}>
                <BookOpen size={18} />
                <div>
                  <strong>Personalised for {labels.context.toLowerCase()}</strong>
                  <p>You will see {labels.units.toLowerCase()}, {labels.assessment.toLowerCase()} and {labels.level.toLowerCase()} labels across your planner and goals.</p>
                </div>
              </div>
            </Card>
          </div>

          <div id="settings-academic">
            <Card className="settings-section">
              <SectionHeading title="Academic details" subtitle="Your institution, programme and current roadmap." />
              <div className="form-grid">
                <Field label="Institution"><Input value={form.institution} onChange={(event) => updateField('institution', event.target.value)} placeholder="School or college" /></Field>
                <Field label="Programme"><Input value={form.program} onChange={(event) => updateField('program', event.target.value)} placeholder="Diploma, degree or skill path" /></Field>
                <Field label={`Current ${labels.level.toLowerCase()}`}>
                  <Input value={form.level} onChange={(event) => updateField('level', event.target.value)} placeholder={labels.level} />
                </Field>
                <Field label="Learning roadmap"><Input value={form.roadmap} onChange={(event) => updateField('roadmap', event.target.value)} placeholder="What are you working towards?" /></Field>
              </div>
            </Card>
          </div>

          <div id="settings-preferences">
            <Card className="settings-section">
              <SectionHeading title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Monitor size={17} color="var(--primary)" /> Study preferences</span>} subtitle="Targets and session lengths used by the planner and focus timer." />
              <div className="form-grid">
                <Field label="Daily study goal (hours)">
                  <Input type="number" min={0.5} step={0.5} value={form.dailyGoal} onChange={(event) => updateField('dailyGoal', Number(event.target.value))} />
                </Field>
                <Field label="Weekly study goal (hours)">
                  <Input type="number" min={1} step={1} value={form.weeklyGoal} onChange={(event) => updateField('weeklyGoal', Number(event.target.value))} />
                </Field>
                <Field label="Session duration (minutes)">
                  <Input type="number" min={10} step={5} value={form.sessionDuration} onChange={(event) => updateField('sessionDuration', Number(event.target.value))} />
                </Field>
                <Field label="Break duration (minutes)">
                  <Input type="number" min={5} step={5} value={form.breakDuration} onChange={(event) => updateField('breakDuration', Number(event.target.value))} />
                </Field>
                <Field label="Timezone" className="span-2">
                  <Select value={form.timezone} onChange={(event) => updateField('timezone', event.target.value)}>
                    {timezones.map((zone) => <option key={zone}>{zone}</option>)}
                  </Select>
                </Field>
              </div>
              <div style={{ marginTop: 18 }}>
                <p className="field-label" style={{ marginBottom: 8 }}>Available study days</p>
                <div className="filter-chips">
                  {days.map((day) => (
                    <button key={day} type="button" className={`filter-chip${form.availability.includes(day) ? ' is-active' : ''}`} onClick={() => toggleDay(day)}>
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
                <p style={{ color: 'var(--muted)', fontSize: '0.72rem', marginTop: 8 }}>
                  {form.availability.length} days selected · auto-scheduling uses these days.
                </p>
              </div>
            </Card>
          </div>

          <div id="settings-appearance">
            <Card className="settings-section">
              <SectionHeading title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Bell size={17} color="var(--primary)" /> Appearance & alerts</span>} subtitle="Choose a theme and the reminders you want to receive." />
              <div className="settings-row">
                <div><strong>Theme</strong><p>Switch between light and dark mode instantly.</p></div>
                <div className="filter-chips">
                  <button type="button" className={`filter-chip${form.theme === 'light' ? ' is-active' : ''}`} onClick={() => changeTheme('light')}><Sun size={14} /> Light</button>
                  <button type="button" className={`filter-chip${form.theme === 'dark' ? ' is-active' : ''}`} onClick={() => changeTheme('dark')}><Moon size={14} /> Dark</button>
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <p className="field-label">Notifications</p>
                  <Button variant="ghost" size="sm" onClick={() => openModal('notification-settings')}>Open settings modal</Button>
                </div>
                <div className="stack" style={{ gap: 0 }}>
                  {notificationCategories.map((category) => (
                    <div key={category} className="settings-row">
                      <div><strong>{category}</strong><p>{form.notifications[category] ? 'Enabled — alerts appear in your notification center.' : 'Paused — no alerts for this category.'}</p></div>
                      <Toggle label={category} checked={form.notifications[category]} onChange={(checked) => toggleNotification(category, checked)} />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          <div id="settings-security">
            <Card className="settings-section">
              <SectionHeading title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><ShieldCheck size={17} color="var(--primary)" /> Security & account</span>} subtitle="Manage your account preferences and workspace data." />
              <div className="form-grid">
                <Field label="Current password" className="span-2">
                  <Input type="password" value={passwords.current} onChange={(event) => setPasswords((current) => ({ ...current, current: event.target.value }))} placeholder="Enter current password" />
                </Field>
                <Field label="New password">
                  <Input type="password" value={passwords.next} onChange={(event) => setPasswords((current) => ({ ...current, next: event.target.value }))} placeholder="At least 8 characters" />
                </Field>
                <Field label="Confirm new password">
                  <Input type="password" value={passwords.confirm} onChange={(event) => setPasswords((current) => ({ ...current, confirm: event.target.value }))} placeholder="Repeat new password" />
                </Field>
              </div>
              {passwordError && <p className="field-error" role="alert" style={{ marginTop: 8 }}>{passwordError}</p>}
              <Button variant="secondary" size="sm" style={{ marginTop: 12 }} onClick={changePassword}><LockKeyhole size={14} /> Update password</Button>

              <div className="recommendation" style={{ marginTop: 18 }}>
                <ShieldCheck size={18} />
                    <div><strong>Local workspace</strong><p>This prototype stores your changes locally in your browser. Password changes are simulated until a backend is connected.</p></div>
              </div>

              <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <p className="field-label" style={{ marginBottom: 8 }}>Workspace data</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button variant="danger" size="sm" onClick={() => openModal('confirm', {
                    title: 'Reset workspace?',
                    message: 'Courses, tasks, notes, sessions and preferences will be cleared. You will return to onboarding.',
                    confirmLabel: 'Clear workspace',
                    onConfirm: () => resetWorkspace(),
                  })}>
                    <RotateCcw size={14} /> Reset workspace
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => openModal('confirm', {
                    title: 'Replay onboarding?',
                    message: 'Your saved data stays intact, but the setup flow will open again.',
                    confirmLabel: 'Replay onboarding',
                    onConfirm: () => { setState((current) => ({ ...current, onboarded: false })); notify('Onboarding restarted.', 'info') },
                  })}>
                    <RotateCcw size={14} /> Replay onboarding
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          <Card>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ fontSize: '0.88rem' }}>Ready to keep these changes?</strong>
                <p style={{ color: 'var(--muted)', fontSize: '0.76rem' }}>Save applies your settings to the whole workspace.</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="ghost" onClick={discard}>Discard</Button>
                <Button onClick={save}><Save size={15} /> Save changes</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
