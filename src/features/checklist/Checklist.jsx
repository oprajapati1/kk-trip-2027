import { useState, useRef } from 'react'
import { localDateAt } from '../../data/trip'
import { useTheme } from '../../theme/useTheme'
import { useAppStore } from '../../store/useAppStore'
import { PACKING } from '../../data/packing'

const CATEGORIES = ['visa', 'health', 'gear', 'booking', 'admin', 'other']
const CATEGORY_LABEL = {
  visa: 'Visa', health: 'Health', gear: 'Gear', booking: 'Booking', admin: 'Admin', other: 'Other',
}

function TodoForm({ initial, onSubmit, onCancel, theme }) {
  const [text, setText] = useState(initial?.text || '')
  const [category, setCategory] = useState(initial?.category || 'other')
  const [urgent, setUrgent] = useState(!!initial?.urgent)
  const [dueDate, setDueDate] = useState(initial?.dueDate || '')
  const mono = { fontFamily: 'Courier New, monospace' }

  function submit(e) {
    e.preventDefault()
    if (!text.trim()) return
    onSubmit({ text: text.trim(), category, urgent, dueDate: dueDate || null })
  }

  const inputStyle = {
    background: 'rgba(0,0,0,0.25)', color: theme.text,
    border: `1px solid ${theme.border}`, borderRadius: 6,
    padding: '6px 8px', fontSize: 12, outline: 'none',
    fontFamily: 'inherit',
  }

  return (
    <form onSubmit={submit} style={{
      background: theme.surface, border: `1px solid ${theme.primary}44`,
      borderRadius: 8, padding: 10, marginBottom: 8,
      display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <input
        autoFocus
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="What needs to happen?"
        style={{ ...inputStyle, fontSize: 13 }}
      />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          style={{ ...inputStyle, ...mono, fontSize: 10, flex: '0 0 auto' }}
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          style={{ ...inputStyle, ...mono, fontSize: 10, flex: '0 0 auto' }}
        />
        <label style={{
          display: 'flex', alignItems: 'center', gap: 5,
          ...mono, fontSize: 10, color: urgent ? theme.primary : theme.muted,
          background: urgent ? theme.primary + '15' : 'transparent',
          border: `1px solid ${urgent ? theme.primary + '55' : theme.border}`,
          borderRadius: 6, padding: '4px 8px', cursor: 'pointer', letterSpacing: 1,
        }}>
          <input type="checkbox" checked={urgent} onChange={e => setUrgent(e.target.checked)} style={{ display: 'none' }} />
          {urgent ? '★ URGENT' : '☆ urgent'}
        </label>
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
        <button type="submit" style={{
          flex: 1, padding: '7px', background: theme.primary + '20', border: `1px solid ${theme.primary}88`,
          color: theme.primary, borderRadius: 6, ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
        }}>{initial ? 'SAVE' : 'ADD'}</button>
        <button type="button" onClick={onCancel} style={{
          padding: '7px 12px', background: 'transparent', border: `1px solid ${theme.border}`,
          color: theme.muted, borderRadius: 6, ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer',
        }}>CANCEL</button>
      </div>
    </form>
  )
}

function TodoRow({ todo, onToggle, onEdit, onDelete, onDragStart, onDragOver, onDrop, isDragging, theme }) {
  const mono = { fontFamily: 'Courier New, monospace' }
  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, todo.id)}
      onDragOver={onDragOver}
      onDrop={e => onDrop(e, todo.id)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 8,
        padding: '8px 8px', borderRadius: 8,
        background: todo.completed ? theme.primary + '08' : todo.urgent ? theme.primary + '06' : theme.surface,
        border: `1px solid ${todo.urgent && !todo.completed ? theme.primary + '33' : theme.border}`,
        opacity: isDragging ? 0.4 : 1,
      }}
    >
      <span style={{
        ...mono, color: theme.muted, cursor: 'grab', fontSize: 12,
        userSelect: 'none', flexShrink: 0, paddingTop: 1,
      }}>⋮⋮</span>
      <button
        onClick={() => onToggle(todo.id)}
        style={{
          width: 16, height: 16, borderRadius: 3, flexShrink: 0, marginTop: 2,
          border: todo.completed ? 'none' : `1.5px solid ${theme.muted}55`,
          background: todo.completed ? theme.primary : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 9, color: '#000', cursor: 'pointer', padding: 0,
        }}
      >{todo.completed ? '✓' : ''}</button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 12, lineHeight: 1.45,
          color: todo.completed ? theme.muted : theme.text,
          textDecoration: todo.completed ? 'line-through' : 'none',
        }}>{todo.text}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 3, alignItems: 'center', flexWrap: 'wrap' }}>
          {todo.category && todo.category !== 'other' && (
            <span style={{ ...mono, fontSize: 8, letterSpacing: 1, color: theme.muted, textTransform: 'uppercase' }}>
              {todo.category}
            </span>
          )}
          {todo.dueDate && (
            <span style={{ ...mono, fontSize: 8, letterSpacing: 1, color: theme.muted }}>
              · DUE {new Date(todo.dueDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}
            </span>
          )}
          {todo.urgent && !todo.completed && (
            <span style={{ ...mono, fontSize: 8, letterSpacing: 1, color: theme.primary, fontWeight: 600 }}>· URGENT</span>
          )}
        </div>
      </div>
      <button
        onClick={() => onEdit(todo.id)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.muted, fontSize: 12, padding: '2px 6px' }}
        aria-label="Edit"
      >✎</button>
      <button
        onClick={() => onDelete(todo.id)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.muted, fontSize: 12, padding: '2px 6px' }}
        aria-label="Delete"
      >🗑</button>
    </div>
  )
}

function ProgressBar({ value, total, color, animate }) {
  return (
    <div style={{ height: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 1, marginBottom: 12 }}>
      <div style={{
        height: '100%', background: color, borderRadius: 1,
        width: total ? `${(value / total) * 100}%` : '0%',
        transition: animate ? 'width 0.3s' : 'none',
      }} />
    </div>
  )
}

const BUCKET_ORDER = ['OVERDUE', 'TODAY', 'TOMORROW', 'THIS WEEK', 'NEXT WEEK', 'LATER', 'WHENEVER']

function bucketFor(todo, now) {
  if (!todo.dueDate) return 'WHENEVER'
  const today = new Date(localDateAt(now) + 'T00:00')
  const due = new Date(todo.dueDate + 'T00:00')
  const diffDays = Math.round((due - today) / 86400000)
  if (diffDays < 0) return 'OVERDUE'
  if (diffDays === 0) return 'TODAY'
  if (diffDays === 1) return 'TOMORROW'
  if (diffDays <= 7) return 'THIS WEEK'
  if (diffDays <= 14) return 'NEXT WEEK'
  return 'LATER'
}

function compareTodos(a, b) {
  // Pending before completed
  if (a.completed !== b.completed) return a.completed ? 1 : -1
  // Urgent first
  if (!!a.urgent !== !!b.urgent) return a.urgent ? -1 : 1
  // Earlier due date first
  const ad = a.dueDate || '9999-99-99'
  const bd = b.dueDate || '9999-99-99'
  if (ad !== bd) return ad.localeCompare(bd)
  // Manual sort fallback
  return (a.sort ?? 0) - (b.sort ?? 0)
}

export default function Checklist() {
  const theme = useTheme()
  const { todos, packing, addTodo, updateTodo, toggleTodo, deleteTodo, reorderTodos, togglePack } = useAppStore()
  const [tab, setTab] = useState('todos')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [draggingId, setDraggingId] = useState(null)
  const dragOverId = useRef(null)
  const mono = { fontFamily: 'Courier New, monospace' }

  const now = new Date()
  const sortedTodos = [...todos].sort(compareTodos)
  const grouped = BUCKET_ORDER.reduce((acc, b) => ({ ...acc, [b]: [] }), {})
  for (const t of sortedTodos) grouped[bucketFor(t, now)].push(t)
  const todoCount = todos.filter(t => t.completed).length
  const packCount = PACKING.filter(p => packing[p.id]).length

  function onDragStart(e, id) {
    setDraggingId(id)
    e.dataTransfer.effectAllowed = 'move'
  }
  function onDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }
  function onDrop(e, targetId) {
    e.preventDefault()
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null)
      return
    }
    const ids = sortedTodos.map(t => t.id)
    const fromIdx = ids.indexOf(draggingId)
    const toIdx = ids.indexOf(targetId)
    ids.splice(fromIdx, 1)
    ids.splice(toIdx, 0, draggingId)
    reorderTodos(ids)
    setDraggingId(null)
    dragOverId.current = null
  }

  return (
    <div style={{ padding: '12px 14px 24px' }}>
      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        {[
          { id: 'todos', label: `Tasks ${todoCount}/${todos.length}` },
          { id: 'packing', label: `Pack ${packCount}/${PACKING.length}` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '6px', borderRadius: 7,
            background: tab === t.id ? theme.primary + '18' : theme.surface,
            border: `1px solid ${tab === t.id ? theme.primary + '55' : theme.border}`,
            color: tab === t.id ? theme.primary : theme.muted,
            ...mono, fontSize: 9, cursor: 'pointer',
          }}>{t.label}</button>
        ))}
      </div>

      {tab === 'todos' && (
        <>
          <ProgressBar value={todoCount} total={todos.length || 1} color={theme.primary} animate={theme.animations} />

          {!adding && !editingId && (
            <button
              onClick={() => setAdding(true)}
              style={{
                width: '100%', padding: '8px',
                background: theme.surface, border: `1px dashed ${theme.muted}55`,
                borderRadius: 8, color: theme.muted,
                ...mono, fontSize: 10, letterSpacing: 1, cursor: 'pointer', marginBottom: 8,
              }}
            >+ ADD TODO</button>
          )}

          {adding && (
            <TodoForm
              theme={theme}
              onSubmit={(patch) => { addTodo(patch); setAdding(false) }}
              onCancel={() => setAdding(false)}
            />
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {BUCKET_ORDER.filter(b => grouped[b].length > 0).map(bucket => {
              const bucketColor = bucket === 'OVERDUE' ? '#EF4444'
                : bucket === 'TODAY' ? theme.primary
                : bucket === 'TOMORROW' ? theme.primary
                : theme.muted
              return (
                <div key={bucket}>
                  <div style={{
                    ...mono, fontSize: 8, letterSpacing: 2, color: bucketColor,
                    marginBottom: 5, paddingLeft: 4,
                  }}>
                    {bucket} · {grouped[bucket].length}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {grouped[bucket].map(todo => editingId === todo.id ? (
                      <TodoForm
                        key={todo.id}
                        theme={theme}
                        initial={todo}
                        onSubmit={(patch) => { updateTodo(todo.id, patch); setEditingId(null) }}
                        onCancel={() => setEditingId(null)}
                      />
                    ) : (
                      <TodoRow
                        key={todo.id}
                        todo={todo}
                        theme={theme}
                        onToggle={toggleTodo}
                        onEdit={setEditingId}
                        onDelete={(id) => { if (confirm('Delete this todo?')) deleteTodo(id) }}
                        onDragStart={onDragStart}
                        onDragOver={onDragOver}
                        onDrop={onDrop}
                        isDragging={draggingId === todo.id}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
            {sortedTodos.length === 0 && (
              <div style={{ ...mono, fontSize: 10, color: theme.muted, textAlign: 'center', padding: 24, letterSpacing: 1 }}>
                NOTHING HERE YET. ADD YOUR FIRST TODO.
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'packing' && (
        <>
          <ProgressBar value={packCount} total={PACKING.length} color="#0EA5E9" animate={theme.animations} />
          {['Bags', 'Clothes', 'Health', 'Gear', 'Documents'].map(cat => {
            const items = PACKING.filter(p => p.category === cat)
            return (
              <div key={cat} style={{ marginBottom: 14 }}>
                <div style={{ ...mono, fontSize: 8, letterSpacing: 2, color: theme.muted, marginBottom: 5, textTransform: 'uppercase' }}>{cat}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {items.map(p => (
                    <button
                      key={p.id}
                      onClick={() => togglePack(p.id)}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: 10,
                        padding: '7px 8px', borderRadius: 7, border: 'none', width: '100%',
                        background: packing[p.id] ? '#0EA5E90A' : theme.surface,
                        cursor: 'pointer', textAlign: 'left',
                      }}
                    >
                      <span style={{
                        width: 16, height: 16, borderRadius: 3, flexShrink: 0, marginTop: 2,
                        border: packing[p.id] ? 'none' : '1.5px solid rgba(255,255,255,0.18)',
                        background: packing[p.id] ? '#0EA5E9' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 9, color: '#000',
                      }}>{packing[p.id] ? '✓' : ''}</span>
                      <span style={{
                        fontSize: 12, lineHeight: 1.5,
                        color: packing[p.id] ? theme.muted : theme.text,
                        textDecoration: packing[p.id] ? 'line-through' : 'none',
                      }}>{p.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
