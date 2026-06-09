import ChecklistItem from './ChecklistItem.jsx'

const CATEGORY_ICONS = {
  'Clothing': '👕',
  'Toiletries': '🧴',
  'Electronics': '🔌',
  'Documents': '📄',
  'Gear': '🎒',
  'Health & Medications': '💊',
  'Miscellaneous': '📦',
}

export default function PackingList({
  packingList,
  checkedItems,
  onCheckChange,
  onRegenerate,
  loading,
  destination,
  startDate,
  days,
  weatherSummary,
}) {
  const allItems = packingList.categories.flatMap(c => c.items)
  const checkedCount = allItems.filter(i => checkedItems[i.id]).length
  const progressPct = allItems.length ? Math.round((checkedCount / allItems.length) * 100) : 0

  const formattedDate = startDate
    ? new Date(startDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : ''

  return (
    <div className="packing-list">
      <div className="list-header card">
        <div className="trip-info">
          <h2 className="trip-title">{destination}</h2>
          <p className="trip-meta">{formattedDate} · {days} day{days === 1 ? '' : 's'}</p>
          {weatherSummary && (
            <p className="weather-summary">{weatherSummary.split('\n')[0]}</p>
          )}
        </div>

        <div className="progress-section">
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <p className="progress-label">{progressPct}% packed · {checkedCount}/{allItems.length} items</p>
        </div>

        <button
          className="btn-secondary"
          onClick={onRegenerate}
          disabled={loading}
        >
          {loading ? (
            <span className="loading-row"><span className="spinner spinner-sm" /> Regenerating…</span>
          ) : (
            'Regenerate List'
          )}
        </button>
      </div>

      {packingList.categories.map(category => (
        <div key={category.name} className="category-card card">
          <h3 className="category-title">
            <span className="category-icon">{CATEGORY_ICONS[category.name] || '•'}</span>
            {category.name}
            <span className="category-count">{category.items.length}</span>
          </h3>
          <div className="category-items">
            {category.items.map(item => (
              <ChecklistItem
                key={item.id}
                item={item}
                checked={!!checkedItems[item.id]}
                onChange={onCheckChange}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
