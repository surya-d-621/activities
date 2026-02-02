import React, { useState, useEffect, useRef } from 'react'

interface MentionTextareaProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

interface Suggestion {
  id: string
  title: string
  type: 'group' | 'entry'
}

export const MentionTextarea: React.FC<MentionTextareaProps> = ({
  value,
  onChange,
  placeholder,
  className,
}) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [cursorPosition, setCursorPosition] = useState(0)
  const [query, setQuery] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Handle typing and detecting @
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    const newPos = e.target.selectionStart
    onChange(newValue)
    setCursorPosition(newPos)

    // Check for @ trigger
    const textBeforeCursor = newValue.slice(0, newPos)
    const lastAtPos = textBeforeCursor.lastIndexOf('@')

    if (lastAtPos !== -1) {
      // Simple heuristic: if @ is recent and no newlines
      const match = /@([^@\n]*)$/.exec(textBeforeCursor)
      if (match) {
        setQuery(match[1])
        setShowSuggestions(true)
        console.log('Mention triggered:', match[1])
        return
      }
    }
    setShowSuggestions(false)
  }

  // Fetch suggestions
  useEffect(() => {
    if (!showSuggestions) return

    const fetchSuggestions = async () => {
      try {
        console.log('Fetching suggestions for:', query)
        const encodedQuery = encodeURIComponent(query)
        const [groupsRes, entriesRes] = await Promise.all([
          fetch(`http://localhost:3001/api/activity-groups?search=${encodedQuery}`).then((r) =>
            r.json(),
          ),
          fetch(`http://localhost:3001/api/activity-entries?search=${encodedQuery}`).then((r) =>
            r.json(),
          ),
        ])

        // Ensure arrays
        const groups = Array.isArray(groupsRes) ? groupsRes : []
        const entries = Array.isArray(entriesRes) ? entriesRes : []

        const combined: Suggestion[] = [
          ...groups.map((g: any) => ({ id: g.id, title: g.title, type: 'group' as const })),
          ...entries.map((e: any) => ({
            id: e.id,
            title: e.title,
            type: 'entry' as const,
            groupId: e.groupId,
          })),
        ]

        setSuggestions(combined.slice(0, 10)) // Top 10
      } catch (err) {
        console.error(err)
      }
    }

    const debounce = setTimeout(fetchSuggestions, 300)
    return () => clearTimeout(debounce)
  }, [query, showSuggestions])

  const insertMention = (suggestion: Suggestion) => {
    if (!textareaRef.current) return

    const textBeforeCursor = value.slice(0, cursorPosition)
    const textAfterCursor = value.slice(cursorPosition)
    const lastAtPos = textBeforeCursor.lastIndexOf('@')

    // Replace @query with [[title|type:id]]
    let mentionValue = `[[${suggestion.title}|${suggestion.type}:${suggestion.id}]]`
    if (suggestion.type === 'entry' && (suggestion as any).groupId) {
      mentionValue = `[[${suggestion.title}|entry:${suggestion.id}:${(suggestion as any).groupId}]]`
    }

    const newTextBefore = textBeforeCursor.slice(0, lastAtPos) + mentionValue + ' '
    const newValue = newTextBefore + textAfterCursor

    onChange(newValue)
    setShowSuggestions(false)

    // Reset focus
    setTimeout(() => {
      textareaRef.current?.focus()
    }, 0)
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <textarea
        ref={textareaRef}
        className={className}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
      />
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-lg max-h-60 overflow-y-auto z-[100]">
          {suggestions.map((s) => (
            <button
              key={`${s.type}-${s.id}`}
              className="w-full text-left px-4 py-2 hover:bg-slate-700 flex flex-col transition-colors"
              onClick={() => insertMention(s)}
            >
              <span className="font-medium text-slate-200">{s.title}</span>
              <span className="text-xs text-slate-500 uppercase">{s.type}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
