import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { initialState } from './data'
import { todayKey } from './format'
import type { AppState, ModalState, ModalType, Page, RouteState, UserSettings } from './types'

type ToastTone = 'success' | 'info' | 'error'

interface Toast {
  id: string
  message: string
  tone: ToastTone
}

interface StoreValue {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
  route: RouteState
  navigate: (page: Page, params?: Omit<RouteState, 'page'>) => void
  modal: ModalState
  openModal: (type: ModalType, payload?: Record<string, unknown>) => void
  closeModal: () => void
  toasts: Toast[]
  notify: (message: string, tone?: ToastTone) => void
  updateSettings: (patch: Partial<UserSettings>) => void
  addStudyMinutes: (minutes: number) => void
  resetWorkspace: () => void
}

const StoreContext = createContext<StoreValue | null>(null)
const STORAGE_KEY = 'studyflow.prototype.v2'

function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      ...initialState,
      ...parsed,
      settings: { ...initialState.settings, ...parsed.settings },
    }
  } catch {
    return initialState
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)
  const [route, setRoute] = useState<RouteState>({ page: 'dashboard' })
  const [modal, setModal] = useState<ModalState>({ type: null })
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.theme
  }, [state.settings.theme])

  const notify = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((current) => [...current, { id, message, tone }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 3200)
  }, [])

  const navigate = useCallback((page: Page, params: Omit<RouteState, 'page'> = {}) => {
    setRoute({ page, ...params })
    setModal({ type: null })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const openModal = useCallback((type: ModalType, payload: Record<string, unknown> = {}) => {
    setModal({ type, payload })
  }, [])

  const closeModal = useCallback(() => setModal({ type: null }), [])

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((current) => ({ ...current, settings: { ...current.settings, ...patch } }))
  }, [])

  const addStudyMinutes = useCallback((minutes: number) => {
    setState((current) => {
      const key = todayKey()
      const existing = current.activity.find((day) => day.date === key)
      const activity = existing
        ? current.activity.map((day) => (day.date === key ? { ...day, minutes: day.minutes + minutes } : day))
        : [...current.activity, { date: key, minutes }]
      return { ...current, activity }
    })
  }, [])

  const resetWorkspace = useCallback(() => {
    setState(initialState)
    setRoute({ page: 'dashboard' })
    notify('Workspace cleared. Complete onboarding to set it up again.', 'info')
  }, [notify])

  const value = useMemo<StoreValue>(
    () => ({
      state,
      setState,
      route,
      navigate,
      modal,
      openModal,
      closeModal,
      toasts,
      notify,
      updateSettings,
      addStudyMinutes,
      resetWorkspace,
    }),
    [state, route, navigate, modal, openModal, closeModal, toasts, notify, updateSettings, addStudyMinutes, resetWorkspace],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside StoreProvider')
  return context
}
