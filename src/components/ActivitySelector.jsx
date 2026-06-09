import { useState } from 'react'

const PRESET_ACTIVITIES = [
  'beach', 'surfing', 'hiking', 'nice dinners',
  'sightseeing', 'skiing', 'business meetings', 'gym',
]

export default function ActivitySelector({ selected, onChange }) {
  const [customInput, setCustomInput] = useState('')

  function toggleActivity(activity) {
    if (selected.includes(activity)) {
      onChange(selected.filter(a => a !== activity))
    } else {
      onChange([...selected, activity])
    }
  }

  function addCustom() {
    const trimmed = customInput.trim().toLowerCase()
    if (trimmed && !selected.includes(trimmed)) {
      onChange([...selected, trimmed])
    }
    setCustomInput('')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addCustom()
    }
  }

  const customActivities = selected.filter(a => !PRESET_ACTIVITIES.includes(a))

  return (
    <div className="activity-selector">
      <div className="chips">
        {PRESET_ACTIVITIES.map(activity => (
          <button
            key={activity}
            type="button"
            className={`chip ${selected.includes(activity) ? 'chip-active' : ''}`}
            onClick={() => toggleActivity(activity)}
          >
            {activity}
          </button>
        ))}
        {customActivities.map(activity => (
          <button
            key={activity}
            type="button"
            className="chip chip-active chip-custom"
            onClick={() => toggleActivity(activity)}
          >
            {activity} ×
          </button>
        ))}
      </div>
      <div className="custom-input-row">
        <input
          type="text"
          value={customInput}
          onChange={e => setCustomInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add custom activity…"
          className="custom-activity-input"
        />
        <button
          type="button"
          className="add-btn"
          onClick={addCustom}
          disabled={!customInput.trim()}
        >
          Add
        </button>
      </div>
    </div>
  )
}
