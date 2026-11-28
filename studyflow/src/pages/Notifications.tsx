import { useState } from 'react'
import {
  Bell,
  BellRing,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCheck,
  Clock3,
  Settings2,
  Target,
  Trash2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  PageHeader,
  SearchInput,
  SectionHeading,
  Segmented,
  StatCard,
  Toolbar,
} from '../components/ui'
import { useStore } from '../lib/store'
import type { NotificationCategory } from '../lib/types'

type Filter = 'all' | 'unread' | 'read'

const categories: NotificationCategory[] = [
  'Study reminders',
  'Assignment deadlines',
  'Exam reminders',
  'Goal reminders',
  'Missed sessions',
  'Rescheduled sessions',
]

const categoryIcons: Record<NotificationCategory, LucideIcon> = {
  'Study reminders': BookOpen,
  'Assignment deadlines': CalendarDays,
  'Exam reminders': BellRing,
  'Goal reminders': Target,
  'Missed sessions': Clock3,
  'Rescheduled sessions': CalendarClock,
}

const categoryTones: Record<NotificationCategory, 'primary' | 'warning' | 'danger' | 'teal' | 'purple' | 'neutral'> = {
  'Study reminders': 'primary',
  'Assignment deadlines': 'warning',
  'Exam reminders': 'danger',
  'Goal reminders': 'purple',
  'Missed sessions': 'danger',
  'Rescheduled sessions': 'teal',
}

export default function Notifications() {
  const { state, setState, openModal, notify } = useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [category, setCategory] = useState<'all' | NotificationCategory>('all')
  const [query, setQuery] = useState('')

  const unread = state.notifications.filter((item) => !item.read).length
  const read = state.notifications.length - unread
  const enabledCategories = categories.filter((item) => state.settings.notifications[item]).length

  const visible = state.notifications
    .filter((item) => {
      const term = query.trim().toLowerCase()
      const matchesQuery = !term || `${item.title} ${item.body} ${item.category}`.toLowerCase().includes(term)
      return matchesQuery
        && (filter === 'all' || (filter === 'unread' ? !item.read : item.read))
        && (category === 'all' || item.category === category)
    })
    .sort((a, b) => (a.read === b.read ? 0 : a.read ? 1 : -1))

  const markAllRead = () => {
    if (!unread) {
      notify('Everything is already read.', 'info')
      return
    }
    setState((current) => ({ ...current, notifications: current.notifications.map((item) => ({ ...item, read: true })) }))
    notify(`${unread} notifications marked as read.`)
  }

  const toggleRead = (id: string, read: boolean) => {
    setState((current) => ({
      ...current,
      notifications: current.notifications.map((item) => item.id === id ? { ...item, read } : item),
    }))
    notify(read ? 'Marked as read.' : 'Marked as unread.', 'info')
  }

  const remove = (id: string) => {
    const target = state.notifications.find((item) => item.id === id)
    if (!target) return
    openModal('confirm', {
      title: 'Delete notification?',
      message: `“${target.title}” will be removed from your notification center.`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setState((current) => ({ ...current, notifications: current.notifications.filter((item) => item.id !== id) }))
        notify('Notification deleted.')
      },
    })
  }

  const clearRead = () => {
    const count = read
    if (!count) return
    openModal('confirm', {
      title: 'Clear read notifications?',
      message: `${count} read ${count === 1 ? 'notification' : 'notifications'} will be removed. Unread alerts stay in your inbox.`,
      confirmLabel: 'Clear read',
      onConfirm: () => {
        setState((current) => ({ ...current, notifications: current.notifications.filter((item) => !item.read) }))
        notify(`${count} read notifications cleared.`)
      },
    })
  }

  const clearFilters = () => {
    setFilter('all')
    setCategory('all')
    setQuery('')
  }

  return (
    <div>
      <PageHeader
        eyebrow="Stay on track"
        title={<>Notification Center {unread > 0 && <Badge tone="danger">{unread} unread</Badge>}</>}
        subtitle="Deadlines, reminders and session updates in one place."
        action={
          <>
            <Button variant="secondary" onClick={() => openModal('notification-settings')}><Settings2 size={15} /> Settings</Button>
            <Button onClick={markAllRead}><CheckCheck size={15} /> Mark all read</Button>
          </>
        }
      />

      <div className="grid-3" style={{ marginBottom: 18 }}>
        <StatCard label="Unread" value={String(unread)} detail="Need your attention" icon={<Bell size={19} />} tone="primary" />
        <StatCard label="Read" value={String(read)} detail="Already reviewed" icon={<CheckCheck size={19} />} tone="success" />
        <StatCard label="Active categories" value={`${enabledCategories}/${categories.length}`} detail="Managed in notification settings" icon={<Settings2 size={19} />} tone="teal" />
      </div>

      <Card>
        <SectionHeading
          title="Inbox"
          subtitle={`${visible.length} of ${state.notifications.length} notifications`}
          action={read > 0 ? <Button variant="ghost" size="sm" onClick={clearRead}><Trash2 size={14} /> Clear read</Button> : undefined}
        />
        <Toolbar>
          <SearchInput value={query} onChange={setQuery} placeholder="Search notifications…" />
          <Segmented
            size="sm"
            options={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }, { value: 'read', label: 'Read' }]}
            value={filter}
            onChange={setFilter}
            label="Read status"
          />
        </Toolbar>
        <div className="filter-chips" style={{ marginBottom: 18 }}>
          <button type="button" className={`filter-chip${category === 'all' ? ' is-active' : ''}`} onClick={() => setCategory('all')}>All categories</button>
          {categories.map((item) => (
            <button key={item} type="button" className={`filter-chip${category === item ? ' is-active' : ''}`} onClick={() => setCategory(item)}>
              {item} · {state.notifications.filter((notification) => notification.category === item).length}
            </button>
          ))}
        </div>

        {visible.length ? (
          <div className="notification-list">
            {visible.map((item) => {
              const Icon = categoryIcons[item.category]
              return (
                <div key={item.id} className={`notification-row${item.read ? '' : ' unread'}`}>
                  <span className="notification-icon"><Icon size={18} /></span>
                  <div className="notification-body">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      {!item.read && <span className="popover-dot" />}
                      <strong>{item.title}</strong>
                      <Badge tone={categoryTones[item.category]}>{item.category}</Badge>
                    </div>
                    <p>{item.body}</p>
                    <small>{item.time}</small>
                  </div>
                  <div className="row-actions" onClick={(event) => event.stopPropagation()}>
                    <IconButton label={item.read ? 'Mark as unread' : 'Mark as read'} onClick={() => toggleRead(item.id, !item.read)}>
                      {item.read ? <Bell size={16} /> : <Check size={17} />}
                    </IconButton>
                    <IconButton label="Delete notification" onClick={() => remove(item.id)}><Trash2 size={16} /></IconButton>
                  </div>
                </div>
              )
            })}
          </div>
        ) : state.notifications.length === 0 ? (
          <EmptyState
            icon={<Bell size={22} />}
            title="Inbox zero"
            description="You are all caught up. New reminders will appear here as you study."
            action={<Button variant="secondary" onClick={() => openModal('notification-settings')}><Settings2 size={15} /> Notification settings</Button>}
          />
        ) : (
          <EmptyState
            icon={<Bell size={22} />}
            title="No matching notifications"
            description="Try a different category, read status or search term."
            action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
          />
        )}
      </Card>

      <div className="recommendation" style={{ marginTop: 18 }}>
        <Settings2 size={18} />
        <div>
          <strong>Control what you receive</strong>
          <p>{enabledCategories} of {categories.length} reminder types are enabled. Fine-tune them in notification settings.</p>
        </div>
      </div>
    </div>
  )
}
