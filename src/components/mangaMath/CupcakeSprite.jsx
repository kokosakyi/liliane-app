import { CUPCAKE_FLAVORS } from '../../utils/mangaMathData'

/**
 * Cute colorful SVG Cupcake visual for 5-year-old counting, adding, and taking away.
 * Supports interactive tap-to-count badges and "packed in gift box" subtraction ghosts.
 */
function CupcakeSprite({
  flavor = 'strawberry',
  size = 'md',
  countedNumber = null,
  isPacked = false,
  isHighlighted = false,
  isInteractive = true,
  label,
  onClick,
}) {
  const palette = CUPCAKE_FLAVORS[flavor] || CUPCAKE_FLAVORS.strawberry
  const sizeClass = `cupcake-sprite is-${size} ${isPacked ? 'is-packed' : ''} ${
    countedNumber != null ? 'is-counted' : ''
  } ${isHighlighted ? 'is-highlighted' : ''}`

  const svgArt = (
    <svg
      className="cupcake-svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      {/* Cupcake wrapper */}
      <path
        d="M15 36 L49 36 L44 57 C43.5 59 41.5 60 39.5 60 L24.5 60 C22.5 60 20.5 59 20 57 Z"
        fill={palette.wrapper}
        stroke="#2d1b2e"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Pleat lines */}
      <line x1="23" y1="38" x2="26" y2="58" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
      <line x1="32" y1="38" x2="32" y2="58" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
      <line x1="41" y1="38" x2="38" y2="58" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />

      {/* Frosting base cloud */}
      <path
        d="M12 36 C10 27 17 21 23 22 C24 14 39 13 42 22 C49 21 54 27 52 36 C51 39 48 40 44 39 C40 41 36 41 32 39 C28 41 24 41 20 39 C16 40 13 39 12 36 Z"
        fill={palette.frosting}
        stroke="#2d1b2e"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Frosting top swirl highlight */}
      <path
        d="M22 25 C25 18 35 17 39 22 C35 21 29 22 25 26 Z"
        fill={palette.frostingLight}
        opacity="0.85"
      />
      {/* Top berry / star cherry */}
      <circle
        cx="32"
        cy="14"
        r="5.5"
        fill="#ef4444"
        stroke="#2d1b2e"
        strokeWidth="2.2"
      />
      <circle cx="30.2" cy="12.2" r="1.6" fill="#ffffff" opacity="0.9" />

      {/* Cute sprinkles */}
      <rect x="20" y="29" width="5" height="2.4" rx="1.2" transform="rotate(-24 20 29)" fill={palette.sprinkle} />
      <rect x="38" y="27" width="5" height="2.4" rx="1.2" transform="rotate(28 38 27)" fill={palette.sprinkle} />
      <rect x="29" y="32" width="5" height="2.4" rx="1.2" transform="rotate(10 29 32)" fill="#ffffff" />
      <circle cx="44" cy="33" r="1.7" fill={palette.sprinkle} />
    </svg>
  )

  if (!isInteractive) {
    return (
      <span className={sizeClass} aria-label={label || `${palette.label} cupcake`}>
        {svgArt}
        {isPacked && (
          <span className="cupcake-packed-tag" aria-hidden="true">
            🎁
          </span>
        )}
        {countedNumber != null && !isPacked && (
          <span className="cupcake-count-badge" aria-hidden="true">
            {countedNumber}
          </span>
        )}
      </span>
    )
  }

  return (
    <button
      type="button"
      className={sizeClass}
      onClick={onClick}
      aria-label={
        label ||
        `${palette.label} cupcake${isPacked ? ', packed in gift box' : ''}${
          countedNumber != null ? `, counted ${countedNumber}` : ''
        }`
      }
    >
      {svgArt}
      {isPacked && (
        <span className="cupcake-packed-tag" aria-hidden="true">
          🎁
        </span>
      )}
      {countedNumber != null && !isPacked && (
        <span className="cupcake-count-badge" aria-hidden="true">
          {countedNumber}
        </span>
      )}
    </button>
  )
}

export default CupcakeSprite
