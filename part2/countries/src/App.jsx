import { useEffect, useState } from 'react'
import axios from 'axios'

const Weather = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const capital = country.capital?.[0]
  const apiKey = import.meta.env.VITE_SOME_KEY

  useEffect(() => {
    if (!capital) {
      return
    }

    if (apiKey) {
      axios
        .get('https://api.openweathermap.org/data/2.5/weather', {
          params: { q: capital, appid: apiKey, units: 'metric' },
        })
        .then((response) => {
          setWeather({
            temp: response.data.main.temp,
            wind: response.data.wind.speed,
            iconUrl: `https://openweathermap.org/img/wn/${response.data.weather[0].icon}@2x.png`,
            description: response.data.weather[0].description,
          })
        })
        .catch(() => setWeather(null))
      return
    }

    const latlng = country.capitalInfo?.latlng
    if (!latlng || latlng.length < 2) {
      return
    }

    axios
      .get('https://api.open-meteo.com/v1/forecast', {
        params: {
          latitude: latlng[0],
          longitude: latlng[1],
          current: 'temperature_2m,wind_speed_10m',
          wind_speed_unit: 'ms',
        },
      })
      .then((response) => {
        const current = response.data.current
        setWeather({
          temp: current.temperature_2m,
          wind: current.wind_speed_10m,
          iconUrl: null,
          description: 'Current weather',
        })
      })
      .catch(() => setWeather(null))
  }, [capital, apiKey, country])

  if (!capital || !weather) {
    return null
  }

  return (
    <div>
      <h3>Weather in {capital}</h3>
      <p>temperature {weather.temp} Celsius</p>
      {weather.iconUrl && (
        <img src={weather.iconUrl} alt={weather.description} />
      )}
      <p>wind {weather.wind} m/s</p>
    </div>
  )
}

const CountryDetails = ({ country }) => {
  const languages = country.languages ? Object.values(country.languages) : []

  return (
    <div>
      <h1>{country.name.common}</h1>
      <p>Capital {country.capital?.[0] || 'N/A'}</p>
      <p>Area {country.area}</p>

      <h3>Languages</h3>
      <ul>
        {languages.map((language) => (
          <li key={language}>{language}</li>
        ))}
      </ul>

      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="160"
      />

      <Weather country={country} />
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((response) => {
        setCountries(response.data)
      })
  }, [])

  const handleQueryChange = (event) => {
    setQuery(event.target.value)
    setSelectedCountry(null)
  }

  const matches = query.trim()
    ? countries.filter((country) =>
        country.name.common.toLowerCase().includes(query.trim().toLowerCase())
      )
    : []

  const renderContent = () => {
    if (!query.trim()) {
      return null
    }

    if (selectedCountry) {
      return <CountryDetails country={selectedCountry} />
    }

    if (matches.length > 10) {
      return <p>Too many matches, specify another filter</p>
    }

    if (matches.length > 1) {
      return (
        <div>
          {matches.map((country) => (
            <p key={country.cca3}>
              {country.name.common}{' '}
              <button onClick={() => setSelectedCountry(country)}>show</button>
            </p>
          ))}
        </div>
      )
    }

    if (matches.length === 1) {
      return <CountryDetails country={matches[0]} />
    }

    return <p>No matches</p>
  }

  return (
    <div>
      <div>
        find countries <input value={query} onChange={handleQueryChange} />
      </div>
      {renderContent()}
    </div>
  )
}

export default App
