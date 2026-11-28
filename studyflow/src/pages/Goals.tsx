import { useMemo, useState } from 'react'
import {
  Check,
  CheckCircle2,
  Flame,
  Pencil,
  Plus,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  IconButton,
  Input,
  Modal,
  PageHeader,
  ProgressBar,
  SectionHeading,
  Segmented,
  StatCard,
} from '../components/ui'
import { addDays, formatDate, formatMinutes, relativeDate, todayKey } from '../lib/format'
import { useStore } from '../lib/store'
import type { Goal } from '../lib/types'

type GoalFilter = 'all' | 'active' | 'completed'

const filterOptions: { value: GoalFilter; label: string }[] = [
  { value: 'all', label: 'All goals' },
  { value: 'active', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
]

const goalTypeLabels: Record<Goal['type'], string> = {
  hours: 'Study time',
  course: 'Course progress',
  topics: 'Topic mastery',
  exam: 'Exam preparation',
  roadmap: 'Learning roadmap',
  habit: 'Study habit',
}

function percent(goal: Goal): number {
  if (goal.target <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((goal.current / goal.target) * 100)))
}

function activityLevel(minutes: number): number {
  if (minutes <= 0) return 0
  if (minutes < 60) return 1
  if (minutes < 120) return 2
  return 3
}

export default function Goals() {
  const { state, setState, openModal, notify } = useStore()
  const [filter, setFilter] = useState<GoalFilter>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editCurrent, setEditCurrent] = useState(0)
  const [editTarget, setEditTarget] = useState(1)
  const [editUnit, setEditUnit] = useState('')
  const [editDeadline, setEditDeadline] = useState(todayKey())
  const [editError, setEditError] = useState('')

  const today = todayKey()
  const editing = state.goals.find((goal) => goal.id === editingId)
  const recentActivity = useMemo(() => [...state.activity].sort((a, b) => a.date.localeCompare(b.date)), [state.activity])
  const habitDays = recentActivity.slice(-28)
  const weekDays = recentActivity.slice(-7)
  const activeDays = recentActivity.filter((day) => day.minutes > 0).length
  const weekMinutes = weekDays.reduce((total, day) => total + day.minutes, 0)
  const weekGoalMinutes = state.settings.weeklyGoal * 60

  const completedGoals = state.goals.filter((goal) => percent(goal) >= 100)
  const activeGoals = state.goals.filter((goal) => percent(goal) < 100)
  const averageProgress = state.goals.length
    ? Math.round(state.goals.reduce((total, goal) => total + percent(goal), 0) / state.goals.length)
    : 0

  const visibleGoals = state.goals.filter((goal) => {
    if (filter === 'completed') return percent(goal) >= 100
    if (filter === 'active') return percent(goal) < 100
    return true
  })

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    setState((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === goalId
        ? { ...goal, milestones: goal.milestones.map((item) => item.id === milestoneId ? { ...item, done: !item.done } : item) }
        : goal),
    }))
  }

  const openEditor = (goal: Goal) => {
    setEditingId(goal.id)
    setEditTitle(goal.title)
    setEditCurrent(goal.current)
    setEditTarget(goal.target)
    setEditUnit(goal.unit)
    setEditDeadline(goal.deadline)
    setEditError('')
  }

  const saveGoal = () => {
    if (!editing) return
    if (!editTitle.trim() || editTarget <= 0) {
      setEditError('Enter a goal title and a target greater than zero.')
      return
    }
    setEditError('')
    setState((current) => ({
      ...current,
      goals: current.goals.map((goal) => goal.id === editing.id
        ? { ...goal, title: editTitle.trim(), current: Math.max(0, editCurrent), target: editTarget, unit: editUnit.trim() || goal.unit, deadline: editDeadline }
        : goal),
    }))
    notify('Goal updated.')
    setEditingId(null)
  }

  const updateProgress = (goal: Goal, amount: number) => {
    setState((current) => ({
      ...current,
      goals: current.goals.map((item) => item.id === goal.id ? { ...item, current: Math.max(0, Number((item.current + amount).toFixed(2))) } : item),
    }))
  }

  const deleteGoal = (goal: Goal) => {
    openModal('confirm', {
      title: 'Delete goal?',
      message: `“${goal.title}” and its milestones will be removed. This cannot be undone.`,
      confirmLabel: 'Delete goal',
      onConfirm: () => {
        setState((current) => ({ ...current, goals: current.goals.filter((item) => item.id !== goal.id) }))
        notify('Goal deleted.', 'info')
      },
    })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Targets & habits"
        title="Goals and consistency"
        subtitle="Turn your study plan into measurable milestones and daily habits."
        action={<Button onClick={() => openModal('goal')}><Plus size={16} /> Create goal</Button>}
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Active goals" value={String(activeGoals.length)} detail={`${state.goals.length} tracked in total`} icon={<Target size={20} />} tone="primary" />
        <StatCard label="Completed" value={String(completedGoals.length)} detail="Targets reached" icon={<Trophy size={20} />} tone="success" />
        <StatCard label="Average progress" value={`${averageProgress}%`} detail="Across all goals" icon={<TrendingUp size={20} />} tone="teal" />
        <StatCard label="Study streak" value={`${state.streak} days`} detail="Keep the momentum going" icon={<Flame size={20} />} tone="warning" />
      </div>

      <div className="dashboard-grid">
        <div className="stack">
          <Card>
            <div className="planner-toolbar">
              <Segmented options={filterOptions} value={filter} onChange={setFilter} label="Goal filter" />
              <Badge tone="neutral">{visibleGoals.length} goals</Badge>
            </div>
            {visibleGoals.length ? (
              <div className="grid-2" style={{ marginTop: 14 }}>
                {visibleGoals.map((goal) => {
                  const value = percent(goal)
                  const done = value >= 100
                  const daysLeft = Math.round((new Date(`${goal.deadline}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000)
                  return (
                    <Card key={goal.id} className="goal-card">
                      <div className="goal-top">
                        <div style={{ minWidth: 0 }}>
                          <p className="eyebrow" style={{ margin: 0 }}>{goalTypeLabels[goal.type]}</p>
                          <h3 style={{ marginTop: 4 }}>{goal.title}</h3>
                        </div>
                        <Badge tone={done ? 'success' : daysLeft < 0 ? 'danger' : daysLeft <= 3 ? 'warning' : 'primary'}>
                          {done ? 'Achieved' : daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                        </Badge>
                      </div>
                      <div className="goal-value">
                        <strong>{goal.current} / {goal.target} {goal.unit}</strong>
                        <span>{value}%</span>
                      </div>
                      <ProgressBar value={value} color={goal.color} height={9} label={`${goal.title} progress`} />
                      {goal.milestones.length > 0 && (
                        <div className="milestones">
                          {goal.milestones.map((milestone) => (
                            <label key={milestone.id} className={`milestone${milestone.done ? ' done' : ''}`}>
                              <input type="checkbox" checked={milestone.done} onChange={() => toggleMilestone(goal.id, milestone.id)} />
                              {milestone.title}
                            </label>
                          ))}
                        </div>
                      )}
                      <div className="session-actions">
                        <Button size="sm" variant="secondary" onClick={() => updateProgress(goal, goal.type === 'hours' ? 0.5 : 1)}>+ Update</Button>
                        <Button size="sm" variant="ghost" onClick={() => openEditor(goal)}><Pencil size={13} /> Edit</Button>
                        <IconButton label={`Delete ${goal.title}`} onClick={() => deleteGoal(goal)}><Trash2 size={15} /></IconButton>
                      </div>
                    </Card>
                  )
                })}
              </div>
            ) : (
              <EmptyState
                icon={<Target size={22} />}
                title="No goals in this view"
                description="Create a measurable goal or switch filters to see your other targets."
                action={<Button onClick={() => openModal('goal')}>Create goal</Button>}
              />
            )}
          </Card>
        </div>

        <div className="stack">
          <Card>
            <div className="hero-card" style={{ marginBottom: 0, padding: 18 }}>
              <div>
                <p className="eyebrow" style={{ color: 'rgba(255,255,255,0.8)' }}>Current streak</p>
                <h2 style={{ color: '#fff', fontSize: '2.2rem', margin: '6px 0' }}>{state.streak} days</h2>
                <p>You have studied on {activeDays} of the last {recentActivity.length} days.</p>
              </div>
              <span className="stat-icon" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', width: 50, height: 50 }}><Flame size={24} /></span>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.76rem', marginTop: 12 }}>
              {state.streak >= 14 ? 'You are past the two-week mark — protect the streak with a short daily block.' : `${14 - state.streak} more days to reach a two-week streak.`}
            </p>
          </Card>

          <Card>
            <SectionHeading title="Weekly consistency" subtitle={`${formatMinutes(weekMinutes)} of ${formatMinutes(weekGoalMinutes)} weekly target`} />
            <div className="bar-chart" style={{ height: 150, minWidth: 0 }}>
              {weekDays.map((day) => {
                const max = Math.max(180, ...weekDays.map((item) => item.minutes))
                return (
                  <div className="bar-column" key={day.date}>
                    <div className="bar-stack" title={`${formatDate(day.date, { weekday: 'long' })}: ${formatMinutes(day.minutes)}`}>
                      <div className="bar-actual" style={{ height: `${Math.max(3, (day.minutes / max) * 100)}%` }} />
                    </div>
                    <span className="bar-label">{formatDate(day.date, { weekday: 'short' })}</span>
                  </div>
                )
              })}
            </div>
            <ProgressBar value={(weekMinutes / Math.max(1, weekGoalMinutes)) * 100} color="var(--secondary)" height={6} label="Weekly consistency" />
          </Card>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
      <Card>
        <SectionHeading
          title="Study habit calendar"
          subtitle="Last 28 days of recorded study activity."
          action={<Badge tone="teal">{activeDays} active days</Badge>}
        />
        <div className="habit-grid">
          {habitDays.map((day) => (
            <div
              key={day.date}
              className={`habit-cell level-${activityLevel(day.minutes)}`}
              title={`${formatDate(day.date, { month: 'short', day: 'numeric' })} · ${formatMinutes(day.minutes)}`}
              style={{ cursor: 'help' }}
            />
          ))}
        </div>
        <div className="legend">
          <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--surface-2)' }} /> No study</span>
          <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--primary)' }} /> Deep session</span>
          <span className="legend-item">Darker cells mean more focused minutes.</span>
        </div>
        <div className="callout" style={{ marginTop: 14 }}>
          <CheckCircle2 size={17} />
          <span>Next check-in: {formatDate(addDays(7))}. Review milestones and adjust your targets if needed.</span>
        </div>
      </Card>
      </div>

      {editing && (
        <Modal
          title="Update goal"
          description={`Track progress towards ${editing.title}.`}
          onClose={() => setEditingId(null)}
          footer={<><Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button><Button onClick={saveGoal}><Check size={15} /> Save goal</Button></>}
        >
          {editError && <p className="field-error" role="alert" style={{ marginBottom: 12 }}>{editError}</p>}
          <div className="form-grid">
            <Field label="Goal title" className="span-2"><Input value={editTitle} onChange={(event) => setEditTitle(event.target.value)} /></Field>
            <Field label="Current progress"><Input type="number" min={0} step={0.1} value={editCurrent} onChange={(event) => setEditCurrent(Number(event.target.value))} /></Field>
            <Field label="Target"><Input type="number" min={1} step={0.5} value={editTarget} onChange={(event) => setEditTarget(Number(event.target.value))} /></Field>
            <Field label="Unit"><Input value={editUnit} onChange={(event) => setEditUnit(event.target.value)} /></Field>
            <Field label="Review date"><Input type="date" value={editDeadline} onChange={(event) => setEditDeadline(event.target.value)} /></Field>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: '0.76rem', marginTop: 12 }}>Review due {relativeDate(editDeadline)}.</p>
        </Modal>
      )}
    </div>
  )
}
