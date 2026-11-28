import { useMemo } from 'react'
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flame,
  Lightbulb,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionHeading,
  StatCard,
} from '../components/ui'
import { addDays, formatDate, formatHours, formatMinutes, parseDate, todayKey, weekDates } from '../lib/format'
import { useStore } from '../lib/store'

const masteryColors: Record<string, string> = {
  'Not Started': '#CBD5E1',
  Learning: '#F59E0B',
  Practicing: '#8B5CF6',
  Mastered: '#16A34A',
}

const masteryStatuses = ['Mastered', 'Practicing', 'Learning', 'Not Started'] as const

function level(minutes: number): number {
  if (minutes <= 0) return 0
  if (minutes < 60) return 1
  if (minutes < 120) return 2
  return 3
}

export default function Analytics() {
  const { state } = useStore()
  const today = todayKey()
  const thisWeek = useMemo(() => weekDates(parseDate(today)), [today])

  const totalMinutes = state.activity.reduce((total, day) => total + day.minutes, 0)
  const weekActivity = state.activity.filter((day) => thisWeek.includes(day.date))
  const weekMinutes = weekActivity.reduce((total, day) => total + day.minutes, 0)
  const dailyAverage = Math.round(weekMinutes / Math.max(1, weekActivity.length || 7))
  const completedSessions = state.sessions.filter((session) => session.status === 'completed')
  const missedSessions = state.sessions.filter((session) => session.status === 'missed')
  const completionRate = state.sessions.length ? Math.round((completedSessions.length / state.sessions.length) * 100) : 0
  const plannedMinutes = state.sessions.reduce((total, session) => total + session.plannedMinutes, 0)
  const actualMinutes = completedSessions.reduce((total, session) => total + session.actualMinutes, 0)
  const achievedRate = plannedMinutes ? Math.round((actualMinutes / plannedMinutes) * 100) : 0
  const tasksCompleted = state.tasks.filter((task) => task.status === 'completed').length
  const weeklySessions = state.sessions.filter((session) => thisWeek.includes(session.date))
  const weeklySessionRate = weeklySessions.length
    ? Math.round((weeklySessions.filter((session) => session.status === 'completed').length / weeklySessions.length) * 100)
    : 0

  const chartDays = state.activity.slice(-7)
  const chartMax = Math.max(180, ...chartDays.map((day) => day.minutes))

  const courseBars = state.courses.map((course) => {
    const relevant = state.sessions.filter((session) => session.courseId === course.id && session.status !== 'missed')
    const done = relevant.filter((session) => session.status === 'completed')
    return {
      code: course.code,
      color: course.color,
      planned: relevant.reduce((total, session) => total + session.plannedMinutes, 0),
      actual: done.reduce((total, session) => total + session.actualMinutes, 0),
    }
  })
  const barMax = Math.max(1, ...courseBars.map((course) => Math.max(course.planned, course.actual)))

  const allTopics = state.courses.flatMap((course) => course.topics)
  const masteryCounts = masteryStatuses.map((status) => ({
    status,
    count: allTopics.filter((topic) => topic.status === status).length,
  }))
  const masteredCount = masteryCounts[0]?.count ?? 0
  let cumulative = 0
  const donutStops = masteryCounts.map((item) => {
    const start = cumulative
    cumulative += (item.count / Math.max(1, allTopics.length)) * 100
    return `${masteryColors[item.status]} ${start}% ${cumulative}%`
  }).join(', ')

  const weakTopics = allTopics
    .map((topic) => ({ ...topic, course: state.courses.find((course) => course.topics.some((item) => item.id === topic.id))?.name ?? 'Course' }))
    .filter((topic) => topic.progress < 60 && topic.progress > 0)
    .sort((a, b) => a.progress - b.progress)
    .slice(0, 2)
  const weakestCourse = [...state.courses].sort((a, b) => a.progress - b.progress)[0]

  const dayTotals = new Map<string, number>()
  state.activity.forEach((day) => {
    const name = parseDate(day.date).toLocaleDateString('en-US', { weekday: 'long' })
    dayTotals.set(name, (dayTotals.get(name) ?? 0) + day.minutes)
  })
  const productiveDays = [...dayTotals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2)
  const morningSessions = completedSessions.filter((session) => Number(session.start.split(':')[0]) < 12).length
  const preferredTime = morningSessions >= completedSessions.length / 2 ? 'mornings' : 'evenings'

  const thisWeekStart = parseDate(thisWeek[0] ?? today)
  const activityTrend = Array.from({ length: 8 }, (_, index) => {
    const start = parseDate(addDays(-7 * (7 - index), thisWeekStart))
    const dates = Array.from({ length: 7 }, (_, dayIndex) => addDays(dayIndex, start))
    return state.activity.filter((day) => dates.includes(day.date)).reduce((total, day) => total + day.minutes, 0)
  })
  const trendMax = Math.max(60, ...activityTrend)
  const trendY = (value: number) => 190 - (value / trendMax) * 160
  const trendPoints = activityTrend.map((value, index) => `${45 + index * 78},${trendY(value)}`).join(' ')
  const trendArea = `45,190 ${trendPoints} ${45 + (activityTrend.length - 1) * 78},190`

  return (
    <div>
      <PageHeader
        eyebrow="Progress insights"
        title="Analytics"
        subtitle="A view of your saved study activity, session outcomes and topic progress."
        action={<Badge tone="neutral">Updated {formatDate(state.activity[state.activity.length - 1]?.date ?? new Date().toISOString().slice(0, 10), { month: 'short', day: 'numeric' })}</Badge>}
      />

      <div className="analytics-grid">
        <StatCard label="Total study hours" value={formatHours(totalMinutes)} detail="Across recorded activity" icon={<Clock3 size={20} />} tone="primary" />
        <StatCard label="This week" value={formatHours(weekMinutes)} detail={`Goal ${state.settings.weeklyGoal} hours`} icon={<CalendarDays size={20} />} tone="teal" trend={`${Math.round((weekMinutes / Math.max(1, state.settings.weeklyGoal * 60)) * 100)}%`} />
        <StatCard label="Daily average" value={formatMinutes(dailyAverage)} detail="Last 7 study days" icon={<TrendingUp size={20} />} tone="success" />
        <StatCard label="Session completion" value={`${completionRate}%`} detail={`${completedSessions.length} of ${state.sessions.length} sessions`} icon={<CheckCircle2 size={20} />} tone="purple" />
        <StatCard label="Planned vs actual" value={`${achievedRate}%`} detail={`${formatMinutes(actualMinutes)} of ${formatMinutes(plannedMinutes)}`} icon={<BarChart3 size={20} />} tone="warning" />
        <StatCard label="Tasks completed" value={String(tasksCompleted)} detail={`${state.tasks.length} tasks tracked`} icon={<Trophy size={20} />} tone="success" />
        <StatCard label="Missed sessions" value={String(missedSessions.length)} detail="Sessions to recover" icon={<AlertTriangle size={20} />} tone="danger" />
        <StatCard label="Study streak" value={`${state.streak} days`} detail="Current consecutive streak" icon={<Flame size={20} />} tone="warning" />
      </div>

      <div className="analytics-main">
        <div className="stack">
          <Card>
            <SectionHeading title="Weekly study minutes" subtitle="Recorded focus time for the last seven days." action={<Badge tone="primary">Daily goal {state.settings.dailyGoal}h</Badge>} />
            <div className="chart-wrap">
              <div className="bar-chart">
                {chartDays.map((day) => (
                  <div className="bar-column" key={day.date}>
                    <div className="bar-stack" title={`${formatDate(day.date, { weekday: 'long', month: 'short', day: 'numeric' })}: ${formatMinutes(day.minutes)}`}>
                      <div className="bar-actual" style={{ height: `${Math.max(3, (day.minutes / chartMax) * 100)}%` }} />
                    </div>
                    <span className="bar-label">{formatDate(day.date, { weekday: 'short' })}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="legend">
              <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--primary)' }} /> Actual study time</span>
              <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--surface-2)' }} /> Scale maximum {formatMinutes(chartMax)}</span>
            </div>
          </Card>

          <Card>
            <SectionHeading title="Planned vs actual by course" subtitle="Minutes scheduled compared with minutes completed." />
            <div className="chart-wrap">
              <svg viewBox="0 0 640 250" width="100%" height="230" role="img" aria-label="Planned versus actual study minutes by course">
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = 190 - ratio * 160
                  return (
                    <g key={ratio}>
                      <line x1={44} y1={y} x2={628} y2={y} stroke="var(--border)" strokeWidth="1" strokeDasharray={ratio === 0 ? undefined : '4 5'} />
                      <text x={4} y={y + 4} fill="var(--muted)" fontSize="10">{Math.round(ratio * barMax)}</text>
                    </g>
                  )
                })}
                {courseBars.map((course, index) => {
                  const groupCenter = 100 + index * (500 / Math.max(1, courseBars.length))
                  const plannedHeight = (course.planned / barMax) * 160
                  const actualHeight = (course.actual / barMax) * 160
                  return (
                    <g key={course.code}>
                      <rect x={groupCenter - 32} y={190 - plannedHeight} width="26" height={plannedHeight} rx="5" fill="var(--surface-2)" />
                      <rect x={groupCenter} y={190 - actualHeight} width="26" height={actualHeight} rx="5" fill={course.color} />
                      <text x={groupCenter - 4} y={214} textAnchor="middle" fill="var(--muted)" fontSize="11" fontWeight="700">{course.code}</text>
                    </g>
                  )
                })}
                <text x={44} y={242} fill="var(--muted)" fontSize="10">Minutes</text>
              </svg>
            </div>
            <div className="legend">
              <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--surface-2)' }} /> Planned</span>
              <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--primary)' }} /> Actual</span>
              <span className="legend-item">{achievedRate}% of planned time delivered</span>
            </div>
          </Card>
        </div>

        <div className="stack">
          <Card>
            <SectionHeading title="Topic mastery" subtitle={`${masteredCount} of ${allTopics.length} topics mastered.`} />
            <div className="donut-wrap">
              <div className="donut" style={{ background: `conic-gradient(${donutStops})` }}>
                <div className="donut-inner">
                  <strong>{Math.round((masteredCount / Math.max(1, allTopics.length)) * 100)}%</strong>
                  <span>mastered</span>
                </div>
              </div>
              <div className="donut-legend">
                {masteryCounts.map((item) => (
                  <div key={item.status} className="donut-legend-row">
                    <span className="color-dot" style={{ background: masteryColors[item.status] }} />
                    <span>{item.status}</span>
                    <span>{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeading title="Course progress" subtitle="Completion across your active courses." />
            <div className="stack" style={{ gap: 14 }}>
              {state.courses.length ? state.courses.map((course) => (
                <div key={course.id}>
                  <div className="goal-value" style={{ marginBottom: 6 }}>
                    <strong>{course.name}</strong>
                    <span>{course.progress}%</span>
                  </div>
                  <ProgressBar value={course.progress} color={course.color} height={7} label={`${course.name} progress`} />
                  <p style={{ color: 'var(--muted)', fontSize: '0.72rem', marginTop: 4 }}>
                    {course.hoursCompleted}h logged · {course.weeklyTarget}h weekly target
                  </p>
                </div>
              )) : <EmptyState icon={<BarChart3 size={22} />} title="No courses yet" description="Add learning areas during onboarding to track progress." />}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 18 }}>
        <Card>
          <SectionHeading title="12-week activity heatmap" subtitle="Every cell represents one study day." action={<Badge tone="teal">84 days</Badge>} />
          <div className="heatmap">
            {state.activity.length ? state.activity.slice(-84).map((day) => (
              <div
                key={day.date}
                className={`heatmap-cell level-${level(day.minutes)}`}
                title={`${formatDate(day.date, { month: 'short', day: 'numeric' })}: ${formatMinutes(day.minutes)}`}
              />
            )) : <EmptyState icon={<Clock3 size={22} />} title="No activity yet" description="Your study days will appear here after a focus session." />}
          </div>
          <div className="legend">
            <span className="legend-item">Less</span>
            {[0, 1, 2, 3].map((item) => <span key={item} className={`legend-swatch heatmap-cell level-${item}`} style={{ width: 14, height: 14 }} />)}
            <span className="legend-item">More</span>
          </div>
        </Card>

        <Card>
          <SectionHeading title="8-week activity trend" subtitle="Recorded study minutes for each week." />
          <div className="chart-wrap">
            <svg viewBox="0 0 640 230" width="100%" height="210" role="img" aria-label="Recorded study minutes across eight weeks">
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
                <line key={ratio} x1={45} y1={190 - ratio * 160} x2={620} y2={190 - ratio * 160} stroke="var(--border)" strokeDasharray={ratio === 0 ? undefined : '4 5'} />
              ))}
              <polygon points={trendArea} fill="var(--primary-soft)" opacity="0.7" />
              <polyline points={trendPoints} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              {activityTrend.map((value, index) => (
                <g key={index}>
                  <circle cx={45 + index * 78} cy={trendY(value)} r="4" fill="var(--primary)" />
                  <text x={45 + index * 78} y={214} textAnchor="middle" fill="var(--muted)" fontSize="10">W{index + 1}</text>
                </g>
              ))}
            </svg>
          </div>
          <div className="legend"><span className="legend-item">Study minutes recorded per week</span></div>
        </Card>
      </div>

      <div style={{ marginTop: 18 }}>
      <Card>
        <SectionHeading title="Insights" subtitle="Generated from the study data you save in your workspace." action={<Badge tone="primary"><Lightbulb size={12} /> Actionable</Badge>} />
        <div className="insight-list">
          <div className="insight"><Clock3 size={18} /><div><strong>Your most productive days</strong><p>{productiveDays.length ? `${productiveDays.map(([day, minutes]) => `${day} (${formatMinutes(Math.round(minutes / Math.max(1, state.activity.filter((item) => parseDate(item.date).toLocaleDateString('en-US', { weekday: 'long' }) === day).length)))}/day)`).join(' and ')}. Schedule demanding topics here.` : 'No study activity recorded yet. Complete a focus session to see your most productive days.'}</p></div></div>
          <div className="insight"><Target size={18} /><div><strong>Best focus window</strong><p>{completedSessions.length ? `${morningSessions} of ${completedSessions.length} completed sessions started before noon, so ${preferredTime} suit you best.` : 'Complete a study session to discover your best focus window.'}</p></div></div>
          <div className="insight"><AlertTriangle size={18} /><div><strong>Topics needing attention</strong><p>{weakTopics.length ? `${weakTopics.map((topic) => `${topic.name} (${topic.progress}%)`).join(' and ')} — add these to your next revision block.` : allTopics.length ? 'Every tracked topic is above 60%.' : 'Add course topics to see where you need more revision.'}</p></div></div>
          <div className="insight"><BarChart3 size={18} /><div><strong>Course to revise</strong><p>{weakestCourse ? `${weakestCourse.name} is at ${weakestCourse.progress}% progress${weakestCourse.nextDeadline ? ` with a deadline on ${formatDate(weakestCourse.nextDeadline)}` : ' with no deadline set yet'}.` : 'Add a learning area to track course progress.'}</p></div></div>
          <div className="insight"><CheckCircle2 size={18} /><div><strong>Weekly session completion</strong><p>{weeklySessions.length ? `${weeklySessionRate}% of this week's sessions are complete.` : 'No sessions scheduled this week yet.'} {missedSessions.length ? `${missedSessions.length} missed sessions need rescheduling.` : ''}</p></div></div>
          <div className="insight"><Flame size={18} /><div><strong>Momentum</strong><p>{state.streak ? `Your ${state.streak}-day streak is the strongest signal of progress. Protect it with a short ${state.settings.sessionDuration}-minute block each day.` : `Start a ${state.settings.sessionDuration}-minute focus block today to begin your streak.`}</p></div></div>
        </div>
      </Card>
      </div>
    </div>
  )
}
