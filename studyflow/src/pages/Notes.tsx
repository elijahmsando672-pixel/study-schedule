import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  CheckCircle2,
  Clock3,
  Folder,
  NotebookPen,
  PencilLine,
  Plus,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  IconButton,
  Input,
  PageHeader,
  SearchInput,
  SectionHeading,
  Segmented,
  Select,
  Textarea,
} from '../components/ui'
import { formatDate, todayKey, uid } from '../lib/format'
import { useStore } from '../lib/store'
import type { Note } from '../lib/types'

function inlineMarkdown(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} style={{ background: 'var(--surface-2)', padding: '1px 5px', borderRadius: 5, fontFamily: 'ui-monospace, monospace', fontSize: '0.82em' }}>
          {part.slice(1, -1)}
        </code>
      )
    }
    return <span key={index}>{part}</span>
  })
}

function MarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return <p style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Nothing to preview yet. Start writing in the editor.</p>
  }
  return (
    <div className="markdown-body">
      {content.split('\n').map((line, index) => {
        if (line.startsWith('## ')) return <h2 key={index}>{inlineMarkdown(line.slice(3))}</h2>
        if (line.startsWith('# ')) return <h3 key={index}>{inlineMarkdown(line.slice(2))}</h3>
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={index} style={{ display: 'flex', gap: 8 }}>
              <span style={{ color: 'var(--primary)', fontWeight: 800 }}>•</span>
              <span>{inlineMarkdown(line.slice(2))}</span>
            </div>
          )
        }
        if (!line.trim()) return <div key={index} style={{ height: 8 }} />
        return <p key={index}>{inlineMarkdown(line)}</p>
      })}
    </div>
  )
}

export default function Notes() {
  const { state, setState, openModal, notify } = useStore()
  const [search, setSearch] = useState('')
  const [folderFilter, setFolderFilter] = useState('all')
  const [tagFilter, setTagFilter] = useState('all')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [selectedId, setSelectedId] = useState(state.notes[0]?.id ?? '')
  const [draft, setDraft] = useState<Note | null>(state.notes[0] ?? null)
  const [view, setView] = useState<'edit' | 'split' | 'preview'>('split')
  const [tagInput, setTagInput] = useState('')
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved')
  const dirtyRef = useRef(false)

  const selected = state.notes.find((note) => note.id === selectedId) ?? null
  const folders = Array.from(new Set(state.notes.map((note) => note.folder))).sort()
  const tags = Array.from(new Set(state.notes.flatMap((note) => note.tags))).sort()

  const filteredNotes = state.notes
    .filter((note) => {
      const query = search.trim().toLowerCase()
      const matchesQuery = !query || `${note.title} ${note.content} ${note.topic} ${note.tags.join(' ')}`.toLowerCase().includes(query)
      return matchesQuery
        && (folderFilter === 'all' || note.folder === folderFilter)
        && (tagFilter === 'all' || note.tags.includes(tagFilter))
        && (!favoritesOnly || note.favorite)
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  useEffect(() => {
    const note = state.notes.find((item) => item.id === selectedId)
    if (note) {
      setDraft(note)
      setTagInput('')
      dirtyRef.current = false
      setSaveStatus('saved')
    }
  }, [selectedId])

  useEffect(() => {
    if (!draft || !dirtyRef.current) return
    setSaveStatus('saving')
    const timer = window.setTimeout(() => {
      setState((current) => ({
        ...current,
        notes: current.notes.map((note) => note.id === draft.id ? { ...draft, updatedAt: todayKey() } : note),
      }))
      dirtyRef.current = false
      setSaveStatus('saved')
    }, 650)
    return () => window.clearTimeout(timer)
  }, [draft, setState])

  const persist = (note: Note) => {
    setState((current) => ({
      ...current,
      notes: current.notes.map((item) => item.id === note.id ? { ...note, updatedAt: todayKey() } : item),
    }))
  }

  const updateDraft = (patch: Partial<Note>) => {
    dirtyRef.current = true
    setDraft((current) => current ? { ...current, ...patch } : current)
  }

  const selectNote = (note: Note) => {
    if (draft && dirtyRef.current) {
      persist(draft)
      dirtyRef.current = false
    }
    setSelectedId(note.id)
    setSaveStatus('saved')
  }

  const createNote = () => {
    if (draft && dirtyRef.current) persist(draft)
    const note: Note = {
      id: uid('note'),
      title: 'Untitled note',
      content: '',
      courseId: '',
      topic: '',
      tags: [],
      folder: folderFilter === 'all' ? 'General' : folderFilter,
      favorite: false,
      updatedAt: todayKey(),
    }
    setState((current) => ({ ...current, notes: [note, ...current.notes] }))
    setSelectedId(note.id)
    setDraft(note)
    dirtyRef.current = false
    setView('edit')
    notify('Note created. Changes save automatically.')
  }

  const deleteNote = () => {
    if (!selected) return
    const target = selected
    const next = state.notes.find((note) => note.id !== target.id) ?? null
    openModal('confirm', {
      title: 'Delete note?',
      message: `“${target.title || 'Untitled note'}” will be removed from your library.`,
      confirmLabel: 'Delete note',
      onConfirm: () => {
        setState((current) => ({ ...current, notes: current.notes.filter((note) => note.id !== target.id) }))
        setSelectedId(next?.id ?? '')
        setDraft(next)
        dirtyRef.current = false
        notify('Note deleted.')
      },
    })
  }

  const toggleFavorite = (note: Note) => {
    setState((current) => ({
      ...current,
      notes: current.notes.map((item) => item.id === note.id ? { ...item, favorite: !item.favorite } : item),
    }))
  }

  const addTag = () => {
    const value = tagInput.trim().replace(/^#/, '')
    if (!draft || !value) return
    if (!draft.tags.includes(value)) updateDraft({ tags: [...draft.tags, value] })
    setTagInput('')
  }

  const clearFilters = () => {
    setSearch('')
    setFolderFilter('all')
    setTagFilter('all')
    setFavoritesOnly(false)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Knowledge library"
        title={<>Notes & Resources <Badge tone="purple">{state.notes.length} saved</Badge></>}
        subtitle="Capture ideas, link them to courses and keep everything searchable."
        action={
          <>
            <Button variant="secondary" onClick={() => openModal('note')}><PencilLine size={15} /> Quick create</Button>
            <Button onClick={createNote}><Plus size={16} /> New note</Button>
          </>
        }
      />

      <div className="notes-layout">
        <div className="stack" style={{ gap: 12 }}>
          <Card>
            <SectionHeading title="Library" subtitle={`${filteredNotes.length} of ${state.notes.length} notes`} />
            <div className="stack" style={{ gap: 8 }}>
              <SearchInput value={search} onChange={setSearch} placeholder="Search notes…" />
              <div style={{ display: 'flex', gap: 8 }}>
                <Select value={folderFilter} onChange={(event) => setFolderFilter(event.target.value)} aria-label="Filter by folder" style={{ flex: 1 }}>
                  <option value="all">All folders</option>
                  {folders.map((folder) => <option key={folder}>{folder}</option>)}
                </Select>
                <Select value={tagFilter} onChange={(event) => setTagFilter(event.target.value)} aria-label="Filter by tag" style={{ flex: 1 }}>
                  <option value="all">All tags</option>
                  {tags.map((tag) => <option key={tag}>{tag}</option>)}
                </Select>
              </div>
              <div className="filter-chips">
                <button type="button" className={`filter-chip${favoritesOnly ? ' is-active' : ''}`} onClick={() => setFavoritesOnly((value) => !value)}>
                  <Star size={13} fill={favoritesOnly ? 'currentColor' : 'none'} /> Favorites
                </button>
                {(search || folderFilter !== 'all' || tagFilter !== 'all' || favoritesOnly) && (
                  <button type="button" className="filter-chip" onClick={clearFilters}>Clear</button>
                )}
              </div>
            </div>
          </Card>

          <div className="card" style={{ padding: 8 }}>
            {filteredNotes.length ? (
              <div className="notes-list">
                {filteredNotes.map((note) => (
                  <div key={note.id} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <button
                      type="button"
                      className={`note-list-item${selectedId === note.id ? ' is-active' : ''}`}
                      style={{ flex: 1, minWidth: 0 }}
                      onClick={() => selectNote(note)}
                    >
                      <strong>{note.title || 'Untitled note'}</strong>
                      <span>{note.folder} · updated {formatDate(note.updatedAt)}</span>
                      {note.tags.length > 0 && <span>{note.tags.map((tag) => `#${tag}`).join(' ')}</span>}
                    </button>
                    <IconButton label={note.favorite ? 'Remove from favorites' : 'Add to favorites'} active={note.favorite} onClick={() => toggleFavorite(note)}>
                      <Star size={16} fill={note.favorite ? 'currentColor' : 'none'} />
                    </IconButton>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<NotebookPen size={22} />}
                title="No notes found"
                description="Adjust your filters or create a new note to get started."
                action={<Button size="sm" onClick={createNote}><Plus size={15} /> New note</Button>}
              />
            )}
          </div>
        </div>

        <Card>
          {draft ? (
            <>
              <div className="note-editor-head">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <input
                    className="input"
                    value={draft.title}
                    onChange={(event) => updateDraft({ title: event.target.value })}
                    placeholder="Note title"
                    aria-label="Note title"
                    style={{ fontSize: '1.1rem', fontWeight: 700, borderColor: 'transparent', background: 'transparent' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                    <span className="autosave">
                      {saveStatus === 'saving' ? <Clock3 size={13} /> : <CheckCircle2 size={13} />}
                      {saveStatus === 'saving' ? 'Saving changes…' : 'All changes saved'}
                    </span>
                    <Badge tone="neutral">{draft.folder}</Badge>
                    <span style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>Edited {formatDate(draft.updatedAt)}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <IconButton label={draft.favorite ? 'Remove from favorites' : 'Add to favorites'} active={draft.favorite} onClick={() => updateDraft({ favorite: !draft.favorite })}>
                    <Star size={17} fill={draft.favorite ? 'currentColor' : 'none'} />
                  </IconButton>
                  <IconButton label="Edit in dialog" onClick={() => openModal('note', { noteId: draft.id })}>
                    <PencilLine size={17} />
                  </IconButton>
                  <IconButton label="Delete note" onClick={deleteNote}>
                    <Trash2 size={17} />
                  </IconButton>
                </div>
              </div>

              <div className="form-grid" style={{ marginBottom: 16 }}>
                <Field label="Course">
                  <Select value={draft.courseId} onChange={(event) => updateDraft({ courseId: event.target.value })}>
                    <option value="">No course</option>
                    {state.courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
                  </Select>
                </Field>
                <Field label="Topic">
                  <Input value={draft.topic} onChange={(event) => updateDraft({ topic: event.target.value })} placeholder="e.g. Inheritance and polymorphism" />
                </Field>
                <Field label="Folder">
                  <Input
                    list="note-folders"
                    value={draft.folder}
                    onChange={(event) => updateDraft({ folder: event.target.value })}
                    placeholder="Programming, Databases…"
                  />
                  <datalist id="note-folders">
                    {folders.map((folder) => <option key={folder} value={folder} />)}
                  </datalist>
                </Field>
                <Field label="Tags" hint="Press Enter to add a tag">
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Input value={tagInput} onChange={(event) => setTagInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addTag() } }} placeholder="Add a tag" />
                    <Button size="sm" variant="secondary" onClick={addTag}><Plus size={14} /></Button>
                  </div>
                </Field>
              </div>

              <div className="tag-list" style={{ marginBottom: 16, minHeight: 24 }}>
                <Tag size={14} color="var(--muted)" />
                {draft.tags.length ? draft.tags.map((tag) => (
                  <span key={tag} className="tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    #{tag}
                    <button type="button" aria-label={`Remove tag ${tag}`} onClick={() => updateDraft({ tags: draft.tags.filter((item) => item !== tag) })} style={{ border: 0, background: 'transparent', color: 'var(--muted)', padding: 0, display: 'inline-grid', placeItems: 'center' }}>
                      <X size={12} />
                    </button>
                  </span>
                )) : <span style={{ color: 'var(--muted)', fontSize: '0.74rem' }}>No tags yet</span>}
              </div>

              <div className="note-editor-head">
                <Segmented
                  size="sm"
                  options={[{ value: 'edit', label: 'Write' }, { value: 'split', label: 'Split' }, { value: 'preview', label: 'Preview' }]}
                  value={view}
                  onChange={setView}
                  label="Editor view"
                />
                <span style={{ color: 'var(--muted)', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Folder size={13} /> Markdown-ish: ## headings, - lists, **bold**, `code`
                </span>
              </div>

              <div className={view === 'split' ? 'grid-2' : ''}>
                {view !== 'preview' && (
                  <Textarea
                    value={draft.content}
                    onChange={(event) => updateDraft({ content: event.target.value })}
                    placeholder={'## Key idea\n- First point\n\n**Remember this** for the exam.'}
                    style={{ minHeight: 320 }}
                    aria-label="Note content"
                  />
                )}
                {view !== 'edit' && (
                  <div className="card card-padded" style={{ minHeight: 320, background: 'var(--surface-2)', boxShadow: 'none' }}>
                    <p className="eyebrow">Preview</p>
                    <MarkdownPreview content={draft.content} />
                  </div>
                )}
              </div>
            </>
          ) : (
            <EmptyState
              icon={<NotebookPen size={22} />}
              title="Your notes live here"
              description="Create a note to capture ideas, formulas and revision reminders."
              action={<Button onClick={createNote}><Plus size={15} /> Create a note</Button>}
            />
          )}
        </Card>
      </div>
    </div>
  )
}
