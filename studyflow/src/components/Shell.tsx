import { useEffect, useState } from 'react'
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  Home,
  LayoutDashboard,
  ListTodo,
  Menu,
  Moon,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Target,
  Timer,
  User,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Avatar, IconButton } from './ui'
import { useStore } from '../lib/store'
import type { ModalType, Page } from '../lib/types'
import Dashboard from '../pages/Dashboard'
import Planner from '../pages/Planner'
import Learning from '../pages/Learning'
import Tasks from '../pages/Tasks'
import Sessions from '../pages/Sessions'
import Focus from '../pages/Focus'
import Goals from '../pages/Goals'
import Analytics from '../pages/Analytics'
import Revision from '../pages/Revision'
import Notes from '../pages/Notes'
import Notifications from '../pages/Notifications'
import SettingsPage from '../pages/Settings'

interface NavItem {
  page: Page
  label: string
  icon: LucideIcon
}

const primaryNav: NavItem[] = [
  { page: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { page: 'planner', label: 'My Planner', icon: CalendarDays },
  { page: 'learning', label: 'My Learning', icon: BookOpen },
  { page: 'tasks', label: 'Tasks & Assignments', icon: ListTodo },
  { page: 'sessions', label: 'Study Sessions', icon: Timer },
]

const secondaryNav: NavItem[] = [
  { page: 'goals', label: 'Goals', icon: Target },
  { page: 'analytics', label: 'Progress & Analytics', icon: BarChart3 },
  { page: 'revision', label: 'Revision & Practice', icon: RotateCcw },
  { page: 'notes', label: 'Notes & Resources', icon: NotebookPen },
  { page: 'notifications', label: 'Notifications', icon: Bell },
  { page: 'settings', label: 'Settings', icon: Settings },
]

const mobileNav: NavItem[] = [
  { page: 'dashboard', label: 'Home', icon: Home },
  { page: 'planner', label: 'Planner', icon: CalendarDays },
  { page: 'learning', label: 'Learning', icon: BookOpen },
  { page: 'tasks', label: 'Tasks', icon: ListTodo },
  { page: 'settings', label: 'Profile', icon: User },
]

function PageView({ page }: { page: Page }) {
  switch (page) {
    case 'dashboard': return <Dashboard />
    case 'planner': return <Planner />
    case 'learning': return <Learning />
    case 'tasks': return <Tasks />
    case 'sessions': return <Sessions />
    case 'focus': return <Focus />
    case 'goals': return <Goals />
    case 'analytics': return <Analytics />
    case 'revision': return <Revision />
    case 'notes': return <Notes />
    case 'notifications': return <Notifications />
    case 'settings': return <SettingsPage />
  }
}

export default function Shell() {
  const { state, setState, route, navigate, openModal, updateSettings } = useStore()
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const unread = state.notifications.filter((item) => !item.read).length
  const urgentTasks = state.tasks.filter((task) => task.status !== 'completed' && task.priority === 'Urgent').length

  useEffect(() => {
    setDrawerOpen(false)
    setQuickOpen(false)
    setProfileOpen(false)
    setNotificationsOpen(false)
  }, [route])

  const renderNav = (items: NavItem[]) =>
    items.map((item) => {
      const Icon = item.icon
      const badge = item.page === 'notifications' ? unread : item.page === 'tasks' ? urgentTasks : 0
      return (
        <li key={item.page}>
          <button
            type="button"
            className={`nav-item${route.page === item.page ? ' is-active' : ''}`}
            onClick={() => navigate(item.page)}
            aria-current={route.page === item.page ? 'page' : undefined}
          >
            <Icon size={18} strokeWidth={1.9} />
            <span className="nav-label">{item.label}</span>
            {badge > 0 && <span className="nav-badge">{badge}</span>}
          </button>
        </li>
      )
    })

  const quickActions: { label: string; icon: LucideIcon; modal: ModalType }[] = [
    { label: 'New task', icon: ListTodo, modal: 'task' },
    { label: 'New course', icon: BookOpen, modal: 'course' },
    { label: 'Schedule session', icon: Timer, modal: 'session' },
    { label: 'Create event', icon: CalendarDays, modal: 'event' },
    { label: 'New goal', icon: Target, modal: 'goal' },
    { label: 'New note', icon: NotebookPen, modal: 'note' },
  ]

  return (
    <div className={`app-shell${collapsed ? ' sidebar-collapsed' : ''}`}>
      <div className={`drawer-backdrop${drawerOpen ? ' is-visible' : ''}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`sidebar${drawerOpen ? ' mobile-open' : ''}`} aria-label="Main navigation">
        <div className="brand">
          <span className="brand-mark"><Sparkles size={19} /></span>
          <span className="brand-text">
            <span className="brand-name">StudyFlow</span>
            <span className="brand-tag">Plan. Learn. Track. Improve.</span>
          </span>
        </div>
        <p className="side-section-label">Workspace</p>
        <nav aria-label="Workspace">
          <ul className="nav-list">{renderNav(primaryNav)}</ul>
        </nav>
        <p className="side-section-label">Manage</p>
        <nav aria-label="Manage">
          <ul className="nav-list">{renderNav(secondaryNav)}</ul>
        </nav>
        <div className="sidebar-footer">
          <button type="button" className="nav-item" onClick={() => navigate('focus')}>
            <Timer size={18} />
            <span className="nav-label">Focus mode</span>
          </button>
          <IconButton
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </IconButton>
          <div className="sidebar-user">
            <Avatar name={state.settings.name} size={34} />
            <div>
              <strong>{state.settings.name}</strong>
              <span>{state.settings.level}</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="mobile-header">
            <IconButton label="Open menu" onClick={() => setDrawerOpen(true)}><Menu size={20} /></IconButton>
            <span className="brand-mark"><Sparkles size={17} /></span>
            <strong>StudyFlow</strong>
          </div>
          <div className="topbar-search">
            <Search size={16} aria-hidden="true" />
            <input
              className="input search-input"
              readOnly
              value=""
              placeholder="Search courses, tasks, notes…"
              aria-label="Search StudyFlow"
              onFocus={() => openModal('search')}
              onClick={() => openModal('search')}
            />
          </div>
          <div className="topbar-spacer" />
          <div className="topbar-actions">
            <div className="popover-wrap">
              <IconButton label="Quick add" onClick={() => setQuickOpen((value) => !value)} active={quickOpen}>
                <Plus size={20} />
              </IconButton>
              {quickOpen && (
                <div className="popover popover-wide">
                  <div className="popover-head"><strong>Quick add</strong><IconButton label="Close" onClick={() => setQuickOpen(false)}><X size={16} /></IconButton></div>
                  <div className="grid-2" style={{ padding: 4 }}>
                    {quickActions.map((action) => {
                      const Icon = action.icon
                      return (
                        <button key={action.label} type="button" className="popover-item" onClick={() => { openModal(action.modal); setQuickOpen(false) }}>
                          <Icon size={17} color="var(--primary)" />
                          <strong>{action.label}</strong>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
            <div className="popover-wrap">
              <IconButton label="Notifications" onClick={() => setNotificationsOpen((value) => !value)} active={notificationsOpen}>
                <Bell size={19} />
                {unread > 0 && <span className="nav-badge" style={{ position: 'absolute', top: 0, right: 0 }}>{unread}</span>}
              </IconButton>
              {notificationsOpen && (
                <div className="popover">
                  <div className="popover-head">
                    <strong>Notifications</strong>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => {
                      setState((current) => ({ ...current, notifications: current.notifications.map((item) => ({ ...item, read: true })) }))
                      setNotificationsOpen(false)
                    }}><CheckCheck size={14} /> Mark all read</button>
                  </div>
                  {state.notifications.slice(0, 4).map((item) => (
                    <button key={item.id} type="button" className="popover-item" onClick={() => navigate('notifications')}>
                      <span className={`popover-dot${item.read ? ' read' : ''}`} />
                      <span><strong>{item.title}</strong><span>{item.body}</span></span>
                    </button>
                  ))}
                  <button type="button" className="btn btn-ghost btn-sm btn-full" onClick={() => navigate('notifications')}>View all notifications</button>
                </div>
              )}
            </div>
            <IconButton label="Toggle theme" onClick={() => updateSettings({ theme: state.settings.theme === 'light' ? 'dark' : 'light' })}>
              {state.settings.theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
            </IconButton>
            <div className="popover-wrap">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen}>
                <Avatar name={state.settings.name} size={29} />
                <ChevronDown size={15} />
              </button>
              {profileOpen && (
                <div className="popover">
                  <div className="popover-head">
                    <div><strong>{state.settings.name}</strong><span style={{ color: 'var(--muted)', fontSize: '0.74rem' }}>{state.settings.institution}</span></div>
                  </div>
                  <button type="button" className="popover-item" onClick={() => navigate('settings')}><User size={17} color="var(--primary)" /><span><strong>Profile & settings</strong><span>Manage your learning preferences</span></span></button>
                  <button type="button" className="popover-item" onClick={() => { openModal('notification-settings'); setProfileOpen(false) }}><Bell size={17} color="var(--primary)" /><span><strong>Notification settings</strong><span>Choose what you hear about</span></span></button>
                  <div className="menu-divider" />
                  <button type="button" className="popover-item" onClick={() => { setState((current) => ({ ...current, onboarded: false })); setProfileOpen(false) }}><RotateCcw size={17} color="var(--primary)" /><span><strong>Replay onboarding</strong><span>Customise your workspace again</span></span></button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="main-content" id="main-content">
          <PageView page={route.page} />
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {mobileNav.map((item) => {
          const Icon = item.icon
          return (
            <button key={item.page} type="button" className={route.page === item.page ? 'is-active' : ''} onClick={() => navigate(item.page)} aria-current={route.page === item.page ? 'page' : undefined}>
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
      <button type="button" className="fab" aria-label="Quick add" onClick={() => openModal('task')}><Plus size={24} /></button>
    </div>
  )
}
