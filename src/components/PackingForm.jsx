import ActivitySelector from './ActivitySelector.jsx'

const today = new Date().toISOString().split('T')[0]

export default function PackingForm({ formData, onChange, onSubmit, loading }) {
  function handleChange(field, value) {
    onChange({ ...formData, [field]: value })
  }

  return (
    <form className="packing-form card" onSubmit={onSubmit}>
      <h2 className="form-title">Plan your trip</h2>

      <div className="form-group">
        <label htmlFor="destination">Destination</label>
        <input
          id="destination"
          type="text"
          value={formData.destination}
          onChange={e => handleChange('destination', e.target.value)}
          placeholder="e.g. Miami, FL or Bali, Indonesia"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="startDate">Start date</label>
          <input
            id="startDate"
            type="date"
            value={formData.startDate}
            min={today}
            onChange={e => handleChange('startDate', e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="days">Number of days</label>
          <input
            id="days"
            type="number"
            value={formData.days}
            min={1}
            max={90}
            onChange={e => handleChange('days', parseInt(e.target.value, 10) || 1)}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label>Activities</label>
        <ActivitySelector
          selected={formData.activities}
          onChange={activities => handleChange('activities', activities)}
        />
      </div>

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? (
          <span className="loading-row">
            <span className="spinner" />
            Generating your list…
          </span>
        ) : (
          'Generate Packing List'
        )}
      </button>
    </form>
  )
}
