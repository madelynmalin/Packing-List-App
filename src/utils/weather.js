const WMO_DESCRIPTIONS = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Foggy', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
  61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
  71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
  85: 'Slight snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
}

export async function geocodeDestination(destination) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Geocoding service unavailable. Check your internet connection.')
  const data = await res.json()
  if (!data.results || data.results.length === 0) {
    throw new Error(`Could not find "${destination}". Try a more specific city name.`)
  }
  const { latitude, longitude, name, country } = data.results[0]
  return { latitude, longitude, name, country }
}

export async function fetchWeatherForecast(latitude, longitude, startDate, days) {
  const clampedDays = Math.min(days, 16)
  const end = new Date(startDate)
  end.setDate(end.getDate() + clampedDays - 1)
  const endDate = end.toISOString().split('T')[0]

  const params = new URLSearchParams({
    latitude,
    longitude,
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
    temperature_unit: 'fahrenheit',
    precipitation_unit: 'inch',
    timezone: 'auto',
    start_date: startDate,
    end_date: endDate,
  })

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
  if (!res.ok) throw new Error('Weather data unavailable. Check your internet connection.')
  const data = await res.json()
  return { daily: data.daily, clampedDays, requestedDays: days }
}

export function buildWeatherSummary({ daily, clampedDays, requestedDays }) {
  const { temperature_2m_max, temperature_2m_min, precipitation_sum, weather_code } = daily

  const avgHigh = Math.round(temperature_2m_max.reduce((a, b) => a + b, 0) / temperature_2m_max.length)
  const avgLow = Math.round(temperature_2m_min.reduce((a, b) => a + b, 0) / temperature_2m_min.length)
  const overallMax = Math.round(Math.max(...temperature_2m_max))
  const overallMin = Math.round(Math.min(...temperature_2m_min))
  const rainyDays = precipitation_sum.filter(p => p > 0.1).length

  const codeCounts = {}
  weather_code.forEach(code => { codeCounts[code] = (codeCounts[code] || 0) + 1 })
  const dominantCode = Object.entries(codeCounts).sort((a, b) => b[1] - a[1])[0][0]
  const dominantCondition = WMO_DESCRIPTIONS[dominantCode] || 'Variable conditions'

  let summary = `Average high: ${avgHigh}°F | Average low: ${avgLow}°F
Trip temperature range: ${overallMin}°F – ${overallMax}°F
Rainy days: ${rainyDays} of ${clampedDays} days
Predominant conditions: ${dominantCondition}`

  if (requestedDays > 16) {
    summary += `\nNote: Weather data shown for first 16 days only (Open-Meteo forecast limit).`
  }

  return summary
}
