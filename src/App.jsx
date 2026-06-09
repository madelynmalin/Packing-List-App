import { useState } from 'react'
import PackingForm from './components/PackingForm.jsx'
import PackingList from './components/PackingList.jsx'
import { geocodeDestination, fetchWeatherForecast, buildWeatherSummary } from './utils/weather.js'
import { getTripHash, loadCheckedState, saveCheckedState } from './utils/storage.js'

export default function App() {
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    days: 7,
    activities: [],
  })
  const [weatherSummary, setWeatherSummary] = useState('')
  const [packingList, setPackingList] = useState(null)
  const [checkedItems, setCheckedItems] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentTripHash, setCurrentTripHash] = useState(null)

  async function fetchAndSetList(destination, startDate, days, activities, existingWeatherSummary) {
    let summary = existingWeatherSummary

    if (!summary) {
      const { latitude, longitude } = await geocodeDestination(destination)
      const weatherData = await fetchWeatherForecast(latitude, longitude, startDate, days)
      summary = buildWeatherSummary(weatherData)
      setWeatherSummary(summary)
    }

    const startObj = new Date(startDate + 'T00:00:00')
    const endObj = new Date(startDate + 'T00:00:00')
    endObj.setDate(endObj.getDate() + days - 1)
    const fmt = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const travelDates = `${fmt(startObj)} – ${fmt(endObj)}`

    const res = await fetch('/api/generate-list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ destination, travelDates, weatherSummary: summary, activities, days }),
    })

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      throw new Error(errData.error || 'Failed to generate packing list.')
    }

    const data = await res.json()
    return data
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const { destination, startDate, days, activities } = formData
    if (!destination.trim() || !startDate) return

    setLoading(true)
    setError(null)
    setWeatherSummary('')
    setPackingList(null)

    try {
      const data = await fetchAndSetList(destination.trim(), startDate, days, activities, '')
      const tripHash = getTripHash(destination.trim(), startDate)
      setCurrentTripHash(tripHash)
      setPackingList(data)
      setCheckedItems(loadCheckedState(tripHash))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRegenerate() {
    const { destination, startDate, days, activities } = formData
    setLoading(true)
    setError(null)

    try {
      const data = await fetchAndSetList(destination.trim(), startDate, days, activities, weatherSummary)
      setPackingList(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleCheckChange(itemId, checked) {
    const updated = { ...checkedItems, [itemId]: checked }
    setCheckedItems(updated)
    if (currentTripHash) saveCheckedState(currentTripHash, updated)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>✈ Packing List Generator</h1>
        <p className="app-subtitle">AI-powered lists tailored to your destination, weather, and activities</p>
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner" role="alert">
            <strong>Error:</strong> {error}
          </div>
        )}

        <PackingForm
          formData={formData}
          onChange={setFormData}
          onSubmit={handleSubmit}
          loading={loading}
        />

        {packingList && (
          <PackingList
            packingList={packingList}
            checkedItems={checkedItems}
            onCheckChange={handleCheckChange}
            onRegenerate={handleRegenerate}
            loading={loading}
            destination={formData.destination}
            startDate={formData.startDate}
            days={formData.days}
            weatherSummary={weatherSummary}
          />
        )}
      </main>
    </div>
  )
}
