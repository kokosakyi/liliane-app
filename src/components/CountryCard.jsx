import { getFlagUrl } from '../utils/flagLoader'
import { speakText } from '../utils/soundManager'

function CountryCard({ country, showCapital = true, size = 'large' }) {
  const flagSrc = getFlagUrl(country.flag)

  const handleSpeak = () => {
    const capitalPart = country.capital ? ` Capital: ${country.capital}.` : ''
    speakText(`${country.name}.${capitalPart} In ${country.continent}.`)
  }

  return (
    <div className={`country-card country-card-${size}`}>
      <div className="country-flag-container">
        <img
          src={flagSrc}
          alt={`Flag of ${country.name}`}
          className="country-flag"
        />
      </div>
      <div className="country-info">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <h3 className="country-name" style={{ margin: 0 }}>{country.name}</h3>
          <button
            type="button"
            className="btn-icon-speaker btn-speaker-mini"
            onClick={handleSpeak}
            aria-label={`Listen to ${country.name}`}
            title={`Listen to ${country.name}`}
          >
            🔊
          </button>
        </div>
        {showCapital && country.capital && (
          <p className="country-capital">
            <span className="capital-label">Capital:</span> {country.capital}
          </p>
        )}
        <span className={`continent-badge continent-${country.continent.toLowerCase().replace(' ', '-')}`}>
          {country.continent}
        </span>
      </div>
    </div>
  )
}

export default CountryCard
