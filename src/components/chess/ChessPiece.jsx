// Renders either our custom 3D Storybook Chess Figurines or crisp Classic Staunton SVGs

const CLASSIC_SVGS = {
  king: (fill, stroke, accent) => (
    <g stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
      <path d="M32 8v9M27.5 12.5h9" strokeWidth="3.2" />
      <path
        d="M24 22c0-3.5 3.6-6 8-6s8 2.5 8 6c0 2.5-1.4 4.5-3.4 5.5 5 1.8 8.4 6.1 8.4 11.2 0 4-2 7.3-4.5 9.3H23.5c-2.5-2-4.5-5.3-4.5-9.3 0-5.1 3.4-9.4 8.4-11.2C25.4 26.5 24 24.5 24 22Z"
        fill={fill}
      />
      <path d="M21 50h22l2 5H19l2-5Z" fill={accent} />
      <rect x="17" y="55" width="30" height="4" rx="2" fill={fill} />
    </g>
  ),
  queen: (fill, stroke, accent) => (
    <g stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="13" cy="20" r="3" fill={accent} />
      <circle cx="22.5" cy="14" r="3" fill={accent} />
      <circle cx="32" cy="12" r="3.2" fill={accent} />
      <circle cx="41.5" cy="14" r="3" fill={accent} />
      <circle cx="51" cy="20" r="3" fill={accent} />
      <path
        d="M14.5 23l7.5 14 1.5-19 8.5 17 8.5-17 1.5 19 7.5-14-4.5 24H19l-4.5-24Z"
        fill={fill}
      />
      <path d="M19 49h26l2 6H17l2-6Z" fill={accent} />
      <rect x="16" y="55" width="32" height="4" rx="2" fill={fill} />
    </g>
  ),
  rook: (fill, stroke, accent) => (
    <g stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
      <path
        d="M17 13h7v5h4.5v-5h7v5H40v-5h7v10l-4 4v19l4 4v5H17v-5l4-4V27l-4-4V13Z"
        fill={fill}
      />
      <rect x="21" y="25" width="22" height="4" rx="1.5" fill={accent} />
      <rect x="16" y="55" width="32" height="4" rx="2" fill={accent} />
    </g>
  ),
  bishop: (fill, stroke, accent) => (
    <g stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="11" r="3.4" fill={accent} />
      <path
        d="M32 15c-7 5.5-11 12-11 18.5 0 4.8 2.6 8.5 6 10.5l-4 5h18l-4-5c3.4-2 6-5.7 6-10.5 0-6.5-4-13-11-18.5Z"
        fill={fill}
      />
      <path d="M28 28l8 8M36 28l-8 8" stroke={accent} strokeWidth="3" />
      <path d="M20 49h24l2 6H18l2-6Z" fill={accent} />
      <rect x="17" y="55" width="30" height="4" rx="2" fill={fill} />
    </g>
  ),
  knight: (fill, stroke, accent) => (
    <g stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
      <path
        d="M21 49c0-8 4-13 8-17-3.5.5-7 1-10.5-.5-2.5-1-3.5-4-1.5-6.5l8-9.5 1-5.5 6.5 4c7 0 13.5 5 14.5 14 .8 7.5-1.5 14.5-4.5 21H21Z"
        fill={fill}
      />
      <circle cx="27" cy="21" r="2" fill={stroke} stroke="none" />
      <path d="M19 49h26l2 6H17l2-6Z" fill={accent} />
      <rect x="16" y="55" width="32" height="4" rx="2" fill={fill} />
    </g>
  ),
  pawn: (fill, stroke, accent) => (
    <g stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="20" r="8.5" fill={fill} />
      <path d="M24 30h16c-1.5 5 1 11 4 17H20c3-6 5.5-12 4-17Z" fill={fill} />
      <rect x="22" y="28" width="20" height="4" rx="2" fill={accent} />
      <rect x="18" y="49" width="28" height="5" rx="2.5" fill={accent} />
      <rect x="16" y="54" width="32" height="5" rx="2.5" fill={fill} />
    </g>
  ),
}

function ChessPiece({
  type,
  color = 'w',
  pieceStyle = 'storybook',
  className = '',
  alt,
}) {
  if (!type) return null

  if (pieceStyle === 'classic') {
    const isWhite = color === 'w'
    const fill = isWhite ? '#fff6df' : '#2d3247'
    const stroke = isWhite ? '#6f4818' : '#141724'
    const accent = isWhite ? '#f4b942' : '#9c78e8'
    const renderer = CLASSIC_SVGS[type] || CLASSIC_SVGS.pawn

    return (
      <svg
        viewBox="0 0 64 64"
        className={`chess-piece-svg ${className}`}
        aria-label={alt || `${color === 'w' ? 'White' : 'Black'} ${type}`}
      >
        {renderer(fill, stroke, accent)}
      </svg>
    )
  }

  return (
    <img
      src={`/assets/chess/${color}-${type}.png`}
      alt={alt || `${color === 'w' ? 'Sunny' : 'Starlight'} ${type}`}
      className={`chess-piece-img ${className}`}
      draggable={false}
    />
  )
}

export default ChessPiece
