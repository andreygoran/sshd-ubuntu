import { useEffect, useState } from 'react'
import './App.css'

const conditionIcons = {
  Sunny: '☀️',
  Cloudy: '☁️',
  Rainy: '🌧️',
  Stormy: '⛈️',
  Snowy: '❄️',
  Windy: '💨',
  Foggy: '🌫️',
}

function App() {
  const [forecasts, setForecasts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadWeather = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/weather')
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      setForecasts(await res.json())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWeather()
  }, [])

  return (
    <div className="app">
      <header>
        <h1>🌍 Weather Forecast</h1>
        <button onClick={loadWeather} disabled={loading}>
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </header>

      {error && <p className="error">⚠️ {error}</p>}

      <div className="cards">
        {forecasts.map((f) => (
          <div className="card" key={f.city}>
            <h2>{f.city}</h2>
            <div className="icon">{conditionIcons[f.condition] ?? '🌡️'}</div>
            <p className="temp">{f.temperatureC}°C / {f.temperatureF}°F</p>
            <p className="condition">{f.condition}</p>
            <p className="humidity">Humidity: {f.humidity}%</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
