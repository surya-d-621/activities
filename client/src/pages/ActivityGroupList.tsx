import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import type { ActivityGroup } from '../types'
import styles from './ActivityGroupList.module.css'

export const ActivityGroupList: React.FC = () => {
  const [groups, setGroups] = useState<ActivityGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newGroup, setNewGroup] = useState({ title: '', description: '' })
  const navigate = useNavigate()

  useEffect(() => {
    fetch('http://localhost:3001/api/activity-groups')
      .then((res) => res.json())
      .then((data) => {
        setGroups(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('http://localhost:3001/api/activity-groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newGroup),
      })

      if (res.ok) {
        const createdGroup = await res.json()
        setGroups([createdGroup, ...groups])
        setShowCreateForm(false)
        setNewGroup({ title: '', description: '' })
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div>
      <div className={styles.header}>
        <h2 className={styles.title}>Activity Groups</h2>
        <button className="btn btn-primary" onClick={() => setShowCreateForm(!showCreateForm)}>
          <Plus size={20} />
          {showCreateForm ? 'Cancel' : 'New Group'}
        </button>
      </div>

      {showCreateForm && (
        <div className="card mb-8">
          <h3 className="text-lg font-semibold mb-4">Create New Activity Group</h3>
          <form onSubmit={handleCreateGroup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-400">Title</label>
              <input
                type="text"
                className="input"
                value={newGroup.title}
                onChange={(e) => setNewGroup({ ...newGroup, title: e.target.value })}
                required
                placeholder="e.g. Device 005, Site B"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-400">Description</label>
              <textarea
                className="input min-h-[80px]"
                value={newGroup.description}
                onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Create Group
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-muted">Loading...</div>
      ) : (
        <div className={styles.grid}>
          {groups.map((group) => (
            <div
              key={group.id}
              className={`card ${styles.groupCard}`}
              onClick={() => navigate(`/groups/${group.id}`)}
              role="button"
            >
              <h3 className={styles.cardTitle}>{group.title}</h3>
              <p className={styles.cardDesc}>{group.description || 'No description'}</p>
              <div className={styles.cardFooter}>
                Created: {new Date(group.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
          {groups.length === 0 && (
            <div className="col-span-full text-center py-10 text-muted">
              No activity groups found. Create one to get started.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
