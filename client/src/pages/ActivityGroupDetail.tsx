import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import type { ActivityGroup, ActivityEntry } from '../types'
import styles from './ActivityGroupDetail.module.css'
import { ArrowLeft, Plus, Trash2, Edit2 } from 'lucide-react'
import { MentionTextarea } from '../components/MentionTextarea'

export const ActivityGroupDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [group, setGroup] = useState<ActivityGroup | null>(null)
  const [entries, setEntries] = useState<ActivityEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [newEntry, setNewEntry] = useState({
    title: '',
    description: '',
    labels: [] as string[],
    tags: [] as string[],
  })

  useEffect(() => {
    // Parallel fetch
    Promise.all([
      fetch(`http://localhost:3001/api/activity-groups/${id}`).then((res) => res.json()),
      fetch(`http://localhost:3001/api/activity-groups/${id}/entries`).then((res) => res.json()),
    ])
      .then(([groupData, entriesData]) => {
        setGroup(groupData)
        setEntries(entriesData)
        setLoading(false)
      })
      .catch((err) => {
        console.error(err)
        setLoading(false)
      })
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = editingId
        ? `http://localhost:3001/api/activity-entries/${editingId}`
        : 'http://localhost:3001/api/activity-entries'

      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newEntry, groupId: id }),
      })

      if (res.ok) {
        const entry = await res.json()
        if (editingId) {
          setEntries(entries.map((e) => (e.id === entry.id ? entry : e)))
        } else {
          setEntries([entry, ...entries])
        }
        setShowForm(false)
        setEditingId(null)
        setNewEntry({ title: '', description: '', labels: [], tags: [] })
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (entryId: string) => {
    if (!confirm('Are you sure you want to delete this entry?')) return
    try {
      await fetch(`http://localhost:3001/api/activity-entries/${entryId}`, { method: 'DELETE' })
      setEntries(entries.filter((e) => e.id !== entryId))
    } catch (err) {
      console.error(err)
    }
  }

  const startEdit = (entry: ActivityEntry) => {
    setNewEntry({
      title: entry.title,
      description: entry.description || '',
      labels: entry.labels?.map((l) => l.label) || [],
      tags: entry.tags?.map((t) => t.tag) || [],
    })
    setEditingId(entry.id)
    setShowForm(true)
  }

  if (loading) return <div>Loading...</div>
  if (!group) return <div>Group not found</div>

  return (
    <div className={styles.container}>
      <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white mb-4">
        <ArrowLeft size={16} /> Back to Groups
      </Link>

      <div className={styles.header}>
        <div className="flex justify-between items-start">
          <div>
            <h1 className={styles.title}>{group.title}</h1>
            {group.description && <p className={styles.description}>{group.description}</p>}
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setShowForm(!showForm)
              if (!showForm) {
                setEditingId(null)
                setNewEntry({ title: '', description: '', labels: [], tags: [] })
              }
            }}
          >
            <Plus size={20} /> Add Entry
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card mb-8">
          <h3 className="text-lg font-semibold mb-4">
            {editingId ? 'Edit Activity Entry' : 'New Activity Entry'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-400">Title</label>
              <input
                type="text"
                className="input"
                value={newEntry.title}
                onChange={(e) => setNewEntry({ ...newEntry, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-400">Description</label>
              <MentionTextarea
                className="input min-h-[100px]"
                value={newEntry.description}
                onChange={(val) => setNewEntry({ ...newEntry, description: val })}
                placeholder="Use @ to mention other groups or entries..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-400">
                Tags (comma sep)
              </label>
              <input
                type="text"
                className="input"
                placeholder="incident, ota"
                value={newEntry.tags.join(', ')}
                onChange={(e) =>
                  setNewEntry({
                    ...newEntry,
                    tags: e.target.value
                      .split(',')
                      .map((s) => s.trim().toLowerCase())
                      .filter(Boolean),
                  })
                }
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  setNewEntry({ title: '', description: '', labels: [], tags: [] })
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Entry' : 'Save Entry'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className={styles.timeline}>
        {entries.map((entry) => (
          <div key={entry.id} className={styles.entry}>
            <div className={styles.entryNode} />
            <div className={styles.entryCard}>
              <div className={styles.entryHeader}>
                <div>
                  <h3 className={styles.entryTitle}>{entry.title}</h3>
                  <span className={styles.entryDate}>
                    {entry.occurredAt
                      ? new Date(entry.occurredAt).toLocaleString()
                      : new Date(entry.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(entry)}
                    className="p-1 text-slate-400 hover:text-blue-400"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="p-1 text-slate-400 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className={styles.entryContent}>
                {entry.description?.split(/(\[\[.*?\]\])/).map((part, i) => {
                  const match = /^\[\[(.*?)(?:\|(.*?))?\]\]$/.exec(part)
                  if (match) {
                    const title = match[1]
                    const meta = match[2] // type:id or type:id:groupId

                    if (meta) {
                      const parts = meta.split(':')
                      const type = parts[0]
                      const id = parts[1]

                      if (type === 'group') {
                        return (
                          <Link
                            key={i}
                            to={`/groups/${id}`}
                            className="text-blue-400 font-medium hover:underline"
                          >
                            {title}
                          </Link>
                        )
                      } else if (type === 'entry') {
                        const groupId = parts[2]
                        return (
                          <Link
                            key={i}
                            to={`/groups/${groupId}`}
                            className="text-blue-400 font-medium hover:underline"
                          >
                            {title}
                          </Link>
                        )
                      }
                    }
                    // Fallback for old format or missing meta
                    return (
                      <span key={i} className="text-blue-400 font-medium">
                        {title}
                      </span>
                    )
                  }
                  return part
                })}
              </div>

              {(entry.labels && entry.labels.length > 0) ||
              (entry.tags && entry.tags.length > 0) ? (
                <div className={styles.tags}>
                  {entry.labels?.map((l) => (
                    <span key={l.id} className="badge badge-label">
                      {l.label}
                    </span>
                  ))}
                  {entry.tags?.map((t) => (
                    <span key={t.id} className="badge badge-tag">
                      {t.tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {entries.length === 0 && <div className="text-muted italic">No activity entries yet.</div>}
      </div>
    </div>
  )
}
