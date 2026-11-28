import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  History,
  Layers3,
  ListChecks,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  PageHeader,
  ProgressBar,
  SearchInput,
  SectionHeading,
  Segmented,
  Select,
  StatCard,
  Toolbar,
} from '../components/ui'
import { formatDate, formatMinutes, relativeDate } from '../lib/format'
import { useStore } from '../lib/store'
import type { Flashcard, QuizQuestion } from '../lib/types'

type Tab = 'flashcards' | 'quiz' | 'bank' | 'history' | 'due'

interface QuizState {
  questions: QuizQuestion[]
  minutes: number
  index: number
  answers: Record<string, number>
  submitted: boolean
}

const tabs: { value: Tab; label: string }[] = [
  { value: 'flashcards', label: 'Flashcards' },
  { value: 'quiz', label: 'Quiz practice' },
  { value: 'bank', label: 'Question bank' },
  { value: 'history', label: 'Revision history' },
  { value: 'due', label: 'Topics due' },
]

function difficultyTone(difficulty: string): 'success' | 'warning' | 'danger' {
  if (difficulty === 'Easy') return 'success'
  if (difficulty === 'Medium') return 'warning'
  return 'danger'
}

export default function Revision() {
  const { state, setState, openModal, notify } = useStore()
  const [tab, setTab] = useState<Tab>('flashcards')
  const [selectedSetId, setSelectedSetId] = useState(state.flashcardSets[0]?.id ?? '')
  const [order, setOrder] = useState<string[]>([])
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [reviewed, setReviewed] = useState<string[]>([])
  const [gradeCounts, setGradeCounts] = useState<Record<string, number>>({})
  const [quiz, setQuiz] = useState<QuizState | null>(null)
  const [remaining, setRemaining] = useState(0)
  const [bankQuery, setBankQuery] = useState('')
  const [bankCourse, setBankCourse] = useState('all')
  const [bankDifficulty, setBankDifficulty] = useState('All')
  const [historyFilter, setHistoryFilter] = useState<'all' | 'completed' | 'missed'>('all')

  const activeSet = state.flashcardSets.find((set) => set.id === selectedSetId) ?? state.flashcardSets[0]
  const cards = useMemo(
    () => state.flashcards.filter((card) => card.setId === activeSet?.id),
    [state.flashcards, activeSet?.id],
  )
  const orderedCards = useMemo(() => {
    if (!order.length) return cards
    return order
      .map((id) => state.flashcards.find((card) => card.id === id))
      .filter((card): card is Flashcard => Boolean(card))
  }, [order, state.flashcards, cards])
  const card = orderedCards.length ? orderedCards[cardIndex % orderedCards.length] : undefined

  useEffect(() => {
    setOrder(cards.map((item) => item.id))
    setCardIndex(0)
    setFlipped(false)
    setReviewed([])
    setGradeCounts({})
  }, [activeSet?.id, state.flashcards.length])

  useEffect(() => {
    if (!quiz || quiz.submitted || remaining <= 0) return
    const timer = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [quiz?.submitted, quiz?.questions.length, remaining])

  useEffect(() => {
    if (!quiz || quiz.submitted || remaining > 0) return
    setQuiz((current) => current ? { ...current, submitted: true } : current)
    notify('Time is up. Your answers have been submitted.', 'info')
  }, [quiz?.submitted, remaining, notify])

  const results = useMemo(() => {
    if (!quiz) return null
    const correctQuestions = quiz.questions.filter((question) => quiz.answers[question.id] === question.correct)
    const wrongQuestions = quiz.questions.filter((question) => quiz.answers[question.id] !== question.correct)
    return {
      score: Math.round((correctQuestions.length / Math.max(1, quiz.questions.length)) * 100),
      correct: correctQuestions,
      incorrect: wrongQuestions,
      weakTopics: Array.from(new Set(wrongQuestions.map((question) => question.topic))),
      unanswered: wrongQuestions.filter((question) => quiz.answers[question.id] === undefined).length,
    }
  }, [quiz])

  const startQuiz = (questions: QuizQuestion[], minutes: number) => {
    if (!questions.length) {
      notify('No questions matched those filters.', 'error')
      return
    }
    setQuiz({ questions, minutes, index: 0, answers: {}, submitted: false })
    setRemaining(minutes * 60)
    setTab('quiz')
  }

  const submitQuiz = () => {
    setQuiz((current) => current ? { ...current, submitted: true } : current)
    notify('Quiz submitted. Review your results below.', 'success')
  }

  const openQuizSetup = (filters: string | { courseId?: string; topic?: string; difficulty?: string } = {}) => {
    const options = typeof filters === 'string' ? { courseId: filters } : filters
    openModal('quiz-setup', {
      ...(options.courseId ? { courseId: options.courseId } : {}),
      ...(options.topic ? { topic: options.topic } : {}),
      ...(options.difficulty ? { difficulty: options.difficulty } : {}),
      onStart: (questions: QuizQuestion[], minutes: number) => startQuiz(questions, minutes),
    })
  }

  const gradeCard = (label: string, delta: number) => {
    if (!card) return
    setState((current) => ({
      ...current,
      flashcards: current.flashcards.map((item) =>
        item.id === card.id ? { ...item, box: Math.max(1, Math.min(5, item.box + delta)) } : item,
      ),
    }))
    setReviewed((current) => (current.includes(card.id) ? current : [...current, card.id]))
    setGradeCounts((current) => ({ ...current, [label]: (current[label] ?? 0) + 1 }))
    setFlipped(false)
    setCardIndex((current) => (current + 1) % Math.max(1, orderedCards.length))
    if (reviewed.length + 1 === orderedCards.length) notify('Set complete. Your spaced repetition boxes were updated.')
  }

  const shuffleCards = () => {
    setOrder((current) => [...current].sort(() => Math.random() - 0.5))
    setCardIndex(0)
    setFlipped(false)
  }

  const answer = (optionIndex: number) => {
    if (!quiz || quiz.submitted || remaining <= 0) return
    setQuiz((current) => current
      ? {
          ...current,
          answers: { ...current.answers, [current.questions[current.index].id]: optionIndex },
        }
      : current)
  }

  const filteredQuestions = state.questions.filter((question) => {
    const query = bankQuery.trim().toLowerCase()
    const courseName = state.courses.find((course) => course.id === question.courseId)?.name ?? ''
    const matchesQuery = !query || `${question.question} ${question.topic} ${courseName}`.toLowerCase().includes(query)
    return matchesQuery
      && (bankCourse === 'all' || question.courseId === bankCourse)
      && (bankDifficulty === 'All' || question.difficulty === bankDifficulty)
  })

  const history = useMemo(
    () => state.sessions
      .filter((session) => session.status !== 'planned')
      .sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start)),
    [state.sessions],
  )
  const shownHistory = history.filter((session) => historyFilter === 'all'
    || (historyFilter === 'completed' && session.status === 'completed')
    || (historyFilter === 'missed' && session.status === 'missed'))
  const completedHistory = history.filter((session) => session.status === 'completed')
  const revisedMinutes = completedHistory.reduce((total, session) => total + session.actualMinutes, 0)
  const missedCount = history.filter((session) => session.status === 'missed').length
  const activityWeek = state.activity.slice(-7)
  const activityMax = Math.max(60, ...activityWeek.map((day) => day.minutes))

  const dueTopics = state.courses
    .flatMap((course) => course.topics
      .filter((topic) => topic.status !== 'Mastered')
      .map((topic) => ({ topic, course })))
    .sort((a, b) => a.topic.progress - b.topic.progress)
  const boxOneCards = state.flashcards.filter((card) => card.box <= 2)

  const reviseTopic = (topicName: string, courseId: string) => {
    const set = state.flashcardSets.find((item) => item.topic === topicName || item.courseId === courseId)
    if (set) {
      setSelectedSetId(set.id)
      setTab('flashcards')
      notify(`Opened ${set.title}.`)
    } else {
      openQuizSetup(courseId)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Spaced repetition & practice"
        title={<>Revision & Practice <Badge tone="primary"><RotateCcw size={12} /> Retain more</Badge></>}
        subtitle="Review flashcards, test yourself and turn weak topics into focused practice."
        action={<Button onClick={() => openModal('flashcard-set')}><Plus size={16} /> Create flashcard set</Button>}
      />

      <div style={{ marginBottom: 18, overflowX: 'auto' }}>
        <Segmented options={tabs} value={tab} onChange={setTab} label="Revision sections" />
      </div>

      {tab === 'flashcards' && (
        <div className="revision-layout">
          <div className="stack" style={{ gap: 12 }}>
            <Card>
              <SectionHeading title="Your sets" subtitle={`${state.flashcardSets.length} collections`} action={<IconButton label="Create set" onClick={() => openModal('flashcard-set')}><Plus size={17} /></IconButton>} />
              <div className="stack" style={{ gap: 8 }}>
                {state.flashcardSets.map((set) => {
                  const setCards = state.flashcards.filter((card) => card.setId === set.id)
                  const course = state.courses.find((item) => item.id === set.courseId)
                  const averageBox = setCards.length
                    ? (setCards.reduce((total, card) => total + card.box, 0) / setCards.length).toFixed(1)
                    : '0'
                  return (
                    <button
                      key={set.id}
                      type="button"
                      className={`set-card${activeSet?.id === set.id ? ' is-active' : ''}`}
                      onClick={() => setSelectedSetId(set.id)}
                    >
                      <span className="course-swatch" style={{ background: set.color, width: 34, height: 34 }}>{set.title[0]}</span>
                      <span style={{ minWidth: 0, flex: 1 }}>
                        <strong style={{ display: 'block', fontSize: '0.84rem' }}>{set.title}</strong>
                        <span style={{ display: 'block', color: 'var(--muted)', fontSize: '0.72rem' }}>{course?.code ?? 'General'} · {setCards.length} cards · box {averageBox}</span>
                      </span>
                      <ChevronRight size={15} color="var(--muted)" />
                    </button>
                  )
                })}
              </div>
            </Card>
            <Card>
              <SectionHeading title="Session progress" />
              <div className="goal-value" style={{ marginBottom: 6 }}>
                <strong>{reviewed.length} reviewed</strong>
                <span>{orderedCards.length ? Math.round((reviewed.length / orderedCards.length) * 100) : 0}%</span>
              </div>
              <ProgressBar value={orderedCards.length ? (reviewed.length / orderedCards.length) * 100 : 0} label="Flashcard session progress" />
              <div className="tag-list" style={{ marginTop: 12 }}>
                {Object.entries(gradeCounts).map(([label, count]) => <span key={label} className="tag">{label} {count}</span>)}
                {!Object.keys(gradeCounts).length && <span className="tag">Grade cards to track retention</span>}
              </div>
            </Card>
          </div>

          <Card>
            {activeSet ? (
              <>
                <SectionHeading
                  title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Layers3 size={17} color="var(--primary)" /> {activeSet.title}</span>}
                  subtitle={activeSet.description || activeSet.topic}
                  action={<Button variant="secondary" size="sm" onClick={shuffleCards}><Shuffle size={14} /> Shuffle</Button>}
                />
                {card ? (
                  <>
                    {reviewed.length === orderedCards.length && orderedCards.length > 0 && (
                      <div className="recommendation" style={{ marginBottom: 14 }}>
                        <Sparkles size={17} />
                        <div><strong>Set complete</strong><p>All cards reviewed. Shuffle to loop again or choose another set.</p></div>
                      </div>
                    )}
                    <div className="flashcard-stage">
                      <div
                        className="flashcard"
                        role="button"
                        tabIndex={0}
                        aria-label={flipped ? 'Show question' : 'Show answer'}
                        onClick={() => setFlipped((value) => !value)}
                        onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setFlipped((value) => !value) }}
                      >
                        <div>
                          <p className="flashcard-label">{flipped ? 'Answer' : 'Question'} · Box {card.box}</p>
                          <p className="flashcard-text">{flipped ? card.back : card.front}</p>
                          <p style={{ color: 'var(--muted)', fontSize: '0.74rem', marginTop: 18 }}>
                            {flipped ? 'Rate your recall below' : 'Click the card to reveal the answer'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, color: 'var(--muted)', fontSize: '0.74rem' }}>
                      <IconButton label="Previous card" onClick={() => { setCardIndex((current) => (current - 1 + orderedCards.length) % orderedCards.length); setFlipped(false) }}>
                        <ArrowLeft size={16} />
                      </IconButton>
                      Card {(cardIndex % orderedCards.length) + 1} of {orderedCards.length}
                      <IconButton label="Next card" onClick={() => { setCardIndex((current) => (current + 1) % orderedCards.length); setFlipped(false) }}>
                        <ArrowRight size={16} />
                      </IconButton>
                    </div>
                    {flipped ? (
                      <div className="flashcard-controls">
                        <Button variant="danger" onClick={() => gradeCard('Again', -1)}>Again · relearn</Button>
                        <Button variant="secondary" style={{ color: 'var(--warning)' }} onClick={() => gradeCard('Hard', 0)}>Hard · same box</Button>
                        <Button variant="secondary" style={{ color: 'var(--success)' }} onClick={() => gradeCard('Good', 1)}>Good · +1 box</Button>
                        <Button variant="primary" onClick={() => gradeCard('Easy', 2)}>Easy · +2 boxes</Button>
                      </div>
                    ) : (
                      <div className="flashcard-controls">
                        <Button variant="secondary" onClick={() => setFlipped(true)}>Reveal answer</Button>
                      </div>
                    )}
                  </>
                ) : (
                  <EmptyState
                    icon={<Layers3 size={22} />}
                    title="No cards in this set"
                    description="Create another set with front | back cards, then come back to review it."
                    action={<Button onClick={() => openModal('flashcard-set')}><Plus size={15} /> Create set</Button>}
                  />
                )}
              </>
            ) : (
              <EmptyState
                icon={<Layers3 size={22} />}
                title="Build your first set"
                description="Flashcards help you recall definitions and key concepts under pressure."
                action={<Button onClick={() => openModal('flashcard-set')}><Plus size={15} /> Create set</Button>}
              />
            )}
          </Card>
        </div>
      )}

      {tab === 'quiz' && (
        <div className="stack">
          {!quiz && (
            <Card>
              <div className="hero-card" style={{ marginBottom: 0 }}>
                <div>
                  <p className="eyebrow" style={{ color: 'rgba(255,255,255,0.8)' }}>Quiz practice</p>
                  <h2>Test recall, not just recognition</h2>
                  <p>Pick a subject, a topic and a time limit. StudyFlow builds a quiz from your question bank.</p>
                  <div className="hero-actions" style={{ marginTop: 18 }}>
                    <Button variant="secondary" onClick={() => openQuizSetup()}><Play size={15} /> Start quiz</Button>
                  </div>
                </div>
                <span className="choice-icon" style={{ width: 72, height: 72, background: 'rgba(255,255,255,0.16)', color: '#fff' }}><Award size={32} /></span>
              </div>
              <div className="grid-3" style={{ marginTop: 18 }}>
                <StatCard label="Questions available" value={String(state.questions.length)} detail="Across all courses" icon={<ListChecks size={19} />} tone="primary" />
                <StatCard label="Subjects" value={String(state.courses.length)} detail="Quiz by course or topic" icon={<BookOpen size={19} />} tone="teal" />
                <StatCard label="Card box average" value={state.flashcards.length ? (state.flashcards.reduce((total, card) => total + card.box, 0) / state.flashcards.length).toFixed(1) : '0'} detail="Spaced repetition strength" icon={<Layers3 size={19} />} tone="success" />
              </div>
            </Card>
          )}

          {quiz && !quiz.submitted && (
            <Card>
              <div className="note-editor-head">
                <div>
                  <p className="eyebrow">Question {quiz.index + 1} of {quiz.questions.length}</p>
                  <h2 style={{ fontSize: '1.05rem' }}>{quiz.questions[quiz.index]?.topic}</h2>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="time-chip"><Clock3 size={13} /> {String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}</span>
                  <Badge tone={difficultyTone(quiz.questions[quiz.index]?.difficulty ?? 'Easy')}>{quiz.questions[quiz.index]?.difficulty}</Badge>
                </div>
              </div>
              <ProgressBar value={((quiz.index + 1) / quiz.questions.length) * 100} label="Quiz progress" />
              <div className="card card-padded" style={{ marginTop: 18, background: 'var(--surface-2)', boxShadow: 'none' }}>
                <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: '1.02rem', lineHeight: 1.5 }}>
                  {quiz.questions[quiz.index]?.question}
                </p>
              </div>
              <div style={{ marginTop: 16 }}>
                {quiz.questions[quiz.index]?.options.map((option, optionIndex) => {
                  const selected = quiz.answers[quiz.questions[quiz.index].id] === optionIndex
                  return (
                    <button
                      key={option}
                      type="button"
                      className={`quiz-option${selected ? ' is-selected' : ''}`}
                      onClick={() => answer(optionIndex)}
                      aria-pressed={selected}
                    >
                      <span className="option-key">{String.fromCharCode(65 + optionIndex)}</span>
                      <span style={{ flex: 1 }}>{option}</span>
                      {selected && <CheckCircle2 size={17} color="var(--primary)" />}
                    </button>
                  )
                })}
              </div>
              <div className="note-editor-head" style={{ marginTop: 18, marginBottom: 0 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button variant="secondary" size="sm" disabled={quiz.index === 0} onClick={() => setQuiz((current) => current ? { ...current, index: current.index - 1 } : current)}>
                    <ArrowLeft size={14} /> Previous
                  </Button>
                  <Button variant="secondary" size="sm" disabled={quiz.index === quiz.questions.length - 1} onClick={() => setQuiz((current) => current ? { ...current, index: current.index + 1 } : current)}>
                    Next <ArrowRight size={14} />
                  </Button>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button variant="ghost" size="sm" onClick={() => setQuiz(null)}>Exit quiz</Button>
                  <Button size="sm" onClick={submitQuiz} disabled={remaining <= 0}>
                    Submit quiz
                  </Button>
                </div>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: '0.72rem', marginTop: 12 }}>
                {Object.keys(quiz.answers).length} of {quiz.questions.length} answered · unanswered questions count as incorrect.
              </p>
            </Card>
          )}

          {quiz && quiz.submitted && results && (
            <>
              <div className="grid-3">
                <StatCard label="Score" value={`${results.score}%`} detail={`${quiz.questions.length} questions · ${quiz.minutes}-minute limit`} icon={<Award size={19} />} tone="primary" />
                <StatCard label="Correct" value={String(results.correct.length)} detail="Answers recalled accurately" icon={<CheckCircle2 size={19} />} tone="success" />
                <StatCard label="Incorrect" value={String(results.incorrect.length)} detail={`${results.unanswered} unanswered`} icon={<XCircle size={19} />} tone="danger" />
              </div>
              <Card>
                <SectionHeading title="Weak topics" subtitle="Revisit these before your next quiz." action={<Badge tone={results.weakTopics.length ? 'warning' : 'success'}>{results.weakTopics.length ? 'Needs revision' : 'All strong'}</Badge>} />
                {results.weakTopics.length ? (
                  <div className="list">
                    {results.weakTopics.map((topicName) => {
                      const missed = results.incorrect.filter((question) => question.topic === topicName).length
                      const courseId = results.incorrect.find((question) => question.topic === topicName)?.courseId ?? ''
                      const set = state.flashcardSets.find((item) => item.topic === topicName || item.courseId === courseId)
                      return (
                        <div key={topicName} className="list-row">
                          <span className="stat-icon stat-warning" style={{ width: 34, height: 34 }}><Target size={16} /></span>
                          <div className="list-row-main">
                            <strong>{topicName}</strong>
                            <span>{missed} incorrect {missed === 1 ? 'answer' : 'answers'} in this quiz</span>
                          </div>
                          <Button size="sm" variant="secondary" onClick={() => {
                            if (set) reviseTopic(topicName, courseId)
                            else openQuizSetup(courseId)
                          }}>
                            {set ? 'Revise cards' : 'Practice again'}
                          </Button>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="recommendation">
                    <Sparkles size={18} />
                    <div><strong>Excellent recall</strong><p>No weak topics detected. Increase the difficulty or question count for a harder challenge.</p></div>
                  </div>
                )}
                <div className="recommendation" style={{ marginTop: 14 }}>
                  <Clock3 size={18} />
                  <div>
                    <strong>Recommended revision plan</strong>
                    <p>{results.weakTopics.length
                      ? `Review ${results.weakTopics[0]} flashcards today, then retake a ${Math.max(3, results.incorrect.length * 2)}-question quiz tomorrow.`
                      : `Keep the momentum with a short ${state.settings.sessionDuration}-minute review of your lowest-box flashcards.`}
                    </p>
                  </div>
                </div>
                <div className="flashcard-controls" style={{ justifyContent: 'flex-start', marginTop: 16 }}>
                  <Button onClick={() => openQuizSetup()}><RotateCcw size={15} /> Retake quiz</Button>
                  <Button variant="secondary" onClick={() => { setQuiz(null); setTab('bank') }}><ListChecks size={15} /> Browse question bank</Button>
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {tab === 'bank' && (
        <Card>
          <SectionHeading
            title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><ListChecks size={17} color="var(--primary)" /> Question bank</span>}
            subtitle="Search and filter every quiz question in your workspace."
            action={<Button size="sm" onClick={() => openQuizSetup({ courseId: bankCourse === 'all' ? undefined : bankCourse, difficulty: bankDifficulty })}><Play size={14} /> Practice these</Button>}
          />
          <Toolbar>
            <SearchInput value={bankQuery} onChange={setBankQuery} placeholder="Search questions or topics…" />
            <Select value={bankCourse} onChange={(event) => setBankCourse(event.target.value)} aria-label="Filter by course">
              <option value="all">All courses</option>
              {state.courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
            </Select>
            <Select value={bankDifficulty} onChange={(event) => setBankDifficulty(event.target.value)} aria-label="Filter by difficulty">
              {['All', 'Easy', 'Medium', 'Hard'].map((level) => <option key={level}>{level}</option>)}
            </Select>
            <Badge tone="neutral">{filteredQuestions.length} results</Badge>
          </Toolbar>
          {filteredQuestions.length ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680 }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: 'var(--muted)', fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    <th style={{ padding: '10px 8px' }}>Question</th>
                    <th style={{ padding: '10px 8px' }}>Subject</th>
                    <th style={{ padding: '10px 8px' }}>Topic</th>
                    <th style={{ padding: '10px 8px' }}>Difficulty</th>
                    <th style={{ padding: '10px 8px' }}>Answer</th>
                    <th style={{ padding: '10px 8px' }} />
                  </tr>
                </thead>
                <tbody>
                  {filteredQuestions.map((question) => {
                    const course = state.courses.find((item) => item.id === question.courseId)
                    return (
                      <tr key={question.id} style={{ borderTop: '1px solid var(--border)', fontSize: '0.8rem' }}>
                        <td style={{ padding: '12px 8px', maxWidth: 320 }}>{question.question}</td>
                        <td style={{ padding: '12px 8px', whiteSpace: 'nowrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span className="color-dot" style={{ background: course?.color ?? 'var(--muted)' }} />
                            {course?.code ?? 'General'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 8px', color: 'var(--muted)' }}>{question.topic}</td>
                        <td style={{ padding: '12px 8px' }}><Badge tone={difficultyTone(question.difficulty)}>{question.difficulty}</Badge></td>
                        <td style={{ padding: '12px 8px', color: 'var(--muted)' }}>{question.options[question.correct]}</td>
                        <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                          <Button size="sm" variant="soft" onClick={() => openQuizSetup(question.courseId)}>Practice</Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={<Search size={22} />}
              title="No questions found"
              description="Try another search term, course or difficulty filter."
              action={<Button variant="secondary" onClick={() => { setBankQuery(''); setBankCourse('all'); setBankDifficulty('All') }}>Clear filters</Button>}
            />
          )}
        </Card>
      )}

      {tab === 'history' && (
        <div className="stack">
          <div className="grid-3">
            <StatCard label="Revision sessions" value={String(completedHistory.length)} detail="Completed study blocks" icon={<History size={19} />} tone="primary" />
            <StatCard label="Time revised" value={formatMinutes(revisedMinutes)} detail="Across completed sessions" icon={<Clock3 size={19} />} tone="teal" />
            <StatCard label="Missed sessions" value={String(missedCount)} detail="Need a recovery plan" icon={<XCircle size={19} />} tone="danger" />
          </div>
          <Card>
            <SectionHeading title="Study activity" subtitle="Focus minutes recorded over the last seven days." action={<Badge tone="primary">Daily goal {state.settings.dailyGoal}h</Badge>} />
            <div className="chart-wrap">
              <div className="bar-chart">
                {activityWeek.map((day) => (
                  <div className="bar-column" key={day.date}>
                    <div className="bar-stack" title={`${formatDate(day.date)}: ${formatMinutes(day.minutes)}`}>
                      <div className="bar-actual" style={{ height: `${Math.max(3, (day.minutes / activityMax) * 100)}%` }} />
                    </div>
                    <span className="bar-label">{formatDate(day.date, { weekday: 'short' })}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card>
            <SectionHeading
              title="Revision history"
              subtitle="Completed, missed and rescheduled sessions from your planner."
              action={<Segmented size="sm" options={[{ value: 'all', label: 'All' }, { value: 'completed', label: 'Completed' }, { value: 'missed', label: 'Missed' }]} value={historyFilter} onChange={setHistoryFilter} label="History filter" />}
            />
            {shownHistory.length ? (
              <div className="list">
                {shownHistory.map((session) => {
                  const course = state.courses.find((item) => item.id === session.courseId)
                  return (
                    <div key={session.id} className="list-row">
                      <span className="course-swatch" style={{ background: course?.color ?? 'var(--muted)', width: 34, height: 34 }}>{course?.name[0] ?? 'S'}</span>
                      <div className="list-row-main">
                        <strong>{session.topic || session.objective}</strong>
                        <span>{course?.name ?? 'Independent study'} · {formatDate(session.date, { weekday: 'short', month: 'short', day: 'numeric' })} at {session.start}</span>
                      </div>
                      <div className="list-row-side">
                        <strong>{session.status === 'completed' ? formatMinutes(session.actualMinutes) : formatMinutes(session.plannedMinutes)}</strong>
                        <span>{session.status === 'completed' ? 'actual' : 'planned'}</span>
                      </div>
                      <Badge tone={session.status === 'completed' ? 'success' : session.status === 'missed' ? 'danger' : 'warning'}>
                        {session.status === 'rescheduled' ? 'Rescheduled' : session.status === 'missed' ? 'Missed' : 'Completed'}
                      </Badge>
                    </div>
                  )
                })}
              </div>
            ) : (
              <EmptyState icon={<History size={22} />} title="Nothing here yet" description="Complete a study session and it will appear in your revision history." />
            )}
          </Card>
        </div>
      )}

      {tab === 'due' && (
        <div className="stack">
          <div className="grid-3">
            <StatCard label="Topics due" value={String(dueTopics.length)} detail="Not yet mastered" icon={<Target size={19} />} tone="primary" />
            <StatCard label="Low-box cards" value={String(boxOneCards.length)} detail="Box 1–2, review soon" icon={<Layers3 size={19} />} tone="warning" />
            <StatCard label="Quiz questions" value={String(state.questions.length)} detail="Ready for practice" icon={<ListChecks size={19} />} tone="teal" />
          </div>
          <Card>
            <SectionHeading title="Topics due for revision" subtitle="Prioritised by lowest progress first." action={<Badge tone="warning">{dueTopics.length} open</Badge>} />
            {dueTopics.length ? (
              <div className="stack" style={{ gap: 10 }}>
                {dueTopics.map(({ topic, course }) => (
                  <div key={topic.id} className="list-row" style={{ alignItems: 'flex-start' }}>
                    <span className="course-swatch" style={{ background: course.color, width: 34, height: 34 }}>{course.name[0]}</span>
                    <div className="list-row-main" style={{ marginTop: 2 }}>
                      <strong>{topic.name}</strong>
                      <span>{course.name} · {course.code} · deadline {course.nextDeadline ? relativeDate(course.nextDeadline) : 'not set'}</span>
                      <div style={{ marginTop: 8, maxWidth: 420 }}>
                        <ProgressBar value={topic.progress} color={course.color} height={6} label={`${topic.name} progress`} />
                      </div>
                    </div>
                    <div className="list-row-side" style={{ marginTop: 2 }}>
                      <strong>{topic.progress}%</strong>
                      <span>{topic.status}</span>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => reviseTopic(topic.name, course.id)}>Revise <ChevronRight size={14} /></Button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={<Target size={22} />} title="Everything is mastered" description="All tracked topics are complete. Add new topics in My Learning to keep going." />
            )}
          </Card>
          <div className="recommendation">
            <Sparkles size={17} />
            <div><strong>Daily habit</strong><p>Spaced repetition works best when you review box 1–2 cards daily. {boxOneCards.length} cards are due soon.</p></div>
          </div>
        </div>
      )}
    </div>
  )
}
