import { useEffect, useRef, useState } from 'react'
import {
  COLOR_MIXES,
  PIXEL_BOARDS,
  PRIMARY_PAINTS,
  SCENE_BACKDROPS,
  TRACE_TARGETS,
} from '../../utils/artData'
import { STICKER_CATALOG } from '../../utils/curriculumData'
import { getTotalStars, getUnlockedStickers } from '../../utils/storage'
import { playSfx } from '../../utils/soundManager'
import '../modules/ModulesShared.css'

const TABS = [
  { id: 'trace', label: 'Tracing Pad', icon: '✏️' },
  { id: 'mix', label: 'Color Mixing', icon: '🧪' },
  { id: 'symmetry', label: 'Symmetry Art', icon: '🦋' },
  { id: 'pixels', label: 'Pixel Art', icon: '🟩' },
  { id: 'scenes', label: 'Sticker Scene', icon: '🖼️' },
]

function ArtStudio({ profile, soundEnabled = true, onRecordWorldProgress, onBack }) {
  const [tab, setTab] = useState('trace')
  const [traceIdx, setTraceIdx] = useState(0)
  const [inkColor, setInkColor] = useState('#3b82f6')
  const traceCanvasRef = useRef(null)
  const symCanvasRef = useRef(null)
  const drawingRef = useRef(false)
  const lastPtRef = useRef(null)
  const [traceStrokes, setTraceStrokes] = useState(0)

  // Color mixing
  const [potA, setPotA] = useState('red')
  const [potB, setPotB] = useState('yellow')
  const mixKey = [potA, potB].sort().join('+')
  const mixResult = COLOR_MIXES[mixKey] || { name: 'Mystery Swirl', hex: '#94a3b8', emoji: '✨' }

  // Symmetry
  const [mirrorMode, setMirrorMode] = useState('2-way')

  // Pixel Art
  const [pxIdx, setPxIdx] = useState(0)
  const [pxColor, setPxColor] = useState('#ef4444')
  const [pxCells, setPxCells] = useState({})
  const pxBoard = PIXEL_BOARDS[pxIdx]

  // Sticker Scene Builder
  const totalStars = getTotalStars(profile)
  const unlockedStickers = getUnlockedStickers(totalStars)
  const artMeta = profile?.worldProgress?.art?.meta || {}
  const [backdropId, setBackdropId] = useState(artMeta.backdropId || 'dino')
  const [placedStickers, setPlacedStickers] = useState(
    Array.isArray(artMeta.placedStickers) ? artMeta.placedStickers : [],
  )
  const [activeStickerEmoji, setActiveStickerEmoji] = useState(
    unlockedStickers[0]?.emoji || '🌟',
  )
  const [sceneSavedMsg, setSceneSavedMsg] = useState('')

  const stars = profile?.worldProgress?.art?.stars || 0
  const traceTarget = TRACE_TARGETS[traceIdx]
  const activeBackdrop =
    SCENE_BACKDROPS.find((b) => b.id === backdropId) || SCENE_BACKDROPS[0]

  const clearTraceCanvas = () => {
    const canvas = traceCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.save()
    ctx.font = 'bold 185px Fredoka, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.setLineDash([10, 8])
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 4
    ctx.strokeText(traceTarget.label, canvas.width / 2, canvas.height / 2 + 8)
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)'
    ctx.fillText(traceTarget.label, canvas.width / 2, canvas.height / 2 + 8)
    ctx.restore()
    setTraceStrokes(0)
  }

  useEffect(() => {
    if (tab === 'trace') clearTraceCanvas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, traceIdx])

  useEffect(() => {
    if (tab === 'symmetry' && symCanvasRef.current) {
      const c = symCanvasRef.current
      const ctx = c.getContext('2d')
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'
      ctx.setLineDash([6, 6])
      ctx.beginPath()
      ctx.moveTo(c.width / 2, 0)
      ctx.lineTo(c.width / 2, c.height)
      ctx.stroke()
      ctx.setLineDash([])
    }
  }, [tab, mirrorMode])

  const getCanvasPoint = (e, canvas) => {
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const startDraw = (e, ref) => {
    const canvas = ref.current
    if (!canvas) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    drawingRef.current = true
    lastPtRef.current = getCanvasPoint(e, canvas)
  }

  const moveTrace = (e) => {
    if (!drawingRef.current) return
    const canvas = traceCanvasRef.current
    if (!canvas) return
    const pt = getCanvasPoint(e, canvas)
    const prev = lastPtRef.current || pt
    const ctx = canvas.getContext('2d')
    ctx.strokeStyle = inkColor
    ctx.lineWidth = 14
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(prev.x, prev.y)
    ctx.lineTo(pt.x, pt.y)
    ctx.stroke()
    lastPtRef.current = pt
    setTraceStrokes((s) => s + 1)
  }

  const moveSymmetry = (e) => {
    if (!drawingRef.current) return
    const canvas = symCanvasRef.current
    if (!canvas) return
    const pt = getCanvasPoint(e, canvas)
    const prev = lastPtRef.current || pt
    const ctx = canvas.getContext('2d')
    ctx.strokeStyle = inkColor
    ctx.lineWidth = 7
    ctx.lineCap = 'round'

    const drawSeg = (x1, y1, x2, y2) => {
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    const W = canvas.width
    const H = canvas.height
    drawSeg(prev.x, prev.y, pt.x, pt.y)
    drawSeg(W - prev.x, prev.y, W - pt.x, pt.y)
    if (mirrorMode === '4-way') {
      drawSeg(prev.x, H - prev.y, pt.x, H - pt.y)
      drawSeg(W - prev.x, H - prev.y, W - pt.x, H - pt.y)
    }
    lastPtRef.current = pt
  }

  const endDraw = () => {
    drawingRef.current = false
    lastPtRef.current = null
  }

  const handleSaveTrace = () => {
    playSfx('fanfare', soundEnabled)
    onRecordWorldProgress?.('art', {
      activityId: `trace-${traceTarget.id}`,
      earnedStars: 1,
    })
  }

  const handlePlaceSticker = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100)
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100)
    playSfx('tap', soundEnabled)
    setPlacedStickers((prev) => [
      ...prev.slice(-24),
      { id: Date.now(), emoji: activeStickerEmoji, x, y },
    ])
    setSceneSavedMsg('')
  }

  const handleSaveScene = () => {
    playSfx('correct', soundEnabled)
    onRecordWorldProgress?.('art', {
      activityId: `scene-${backdropId}`,
      earnedStars: 2,
      metaPatch: { backdropId, placedStickers },
    })
    setSceneSavedMsg('✅ Scene saved to your Art Studio! (+2 ⭐)')
  }

  const availableStickers =
    unlockedStickers.length > 0 ? unlockedStickers : STICKER_CATALOG.slice(0, 6)

  return (
    <div className="mod-shell">
      <div className="mod-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          🏠 Back to Doors
        </button>
        <h2 className="mod-title">🎨 Art &amp; Tracing Studio</h2>
        <span className="mod-stat-pill">⭐ {stars}</span>
      </div>

      <div className="mod-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`mod-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => {
              playSfx('tap', soundEnabled)
              setTab(t.id)
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'trace' && (
        <div className="mod-panel" style={{ alignItems: 'center' }}>
          <div className="mod-row mod-row-center">
            {TRACE_TARGETS.map((tr, idx) => (
              <button
                key={tr.id}
                type="button"
                className={`mod-choice-btn ${traceIdx === idx ? 'is-active' : ''}`}
                style={{ minWidth: 42, padding: '6px 10px' }}
                onClick={() => { playSfx('tap', soundEnabled); setTraceIdx(idx) }}
              >
                {tr.label}
              </button>
            ))}
          </div>

          <div className="mod-canvas-wrap" style={{ maxWidth: 360, width: '100%' }}>
            <canvas
              ref={traceCanvasRef}
              width={360}
              height={230}
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
              onPointerDown={(e) => startDraw(e, traceCanvasRef)}
              onPointerMove={moveTrace}
              onPointerUp={endDraw}
              onPointerCancel={endDraw}
            />
          </div>

          <div className="mod-row mod-row-center">
            {['#3b82f6', '#ef4444', '#22c55e', '#a855f7', '#f97316'].map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setInkColor(col)}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: col,
                  border: inkColor === col ? '4px solid #ffffff' : '2px solid rgba(0,0,0,0.3)',
                  cursor: 'pointer',
                }}
                aria-label={`Select color ${col}`}
              />
            ))}
            <button type="button" className="btn btn-back btn-small" onClick={clearTraceCanvas}>
              Clear
            </button>
            <button
              type="button"
              className="btn btn-green btn-small"
              onClick={handleSaveTrace}
              disabled={traceStrokes < 6}
            >
              ⭐ Finished!
            </button>
          </div>
        </div>
      )}

      {tab === 'mix' && (
        <div className="mod-panel" style={{ alignItems: 'center', textAlign: 'center' }}>
          <h3 className="mod-subhead">Mix Two Primary Paints!</h3>
          <div className="mod-grid mod-grid-2" style={{ width: '100%', maxWidth: 500 }}>
            <div>
              <div className="mod-badge" style={{ marginBottom: 6 }}>Paint Pot 1</div>
              <div className="mod-row mod-row-center">
                {PRIMARY_PAINTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`mod-choice-btn ${potA === p.id ? 'is-active' : ''}`}
                    style={{ borderColor: p.hex }}
                    onClick={() => { playSfx('tap', soundEnabled); setPotA(p.id) }}
                  >
                    <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%', background: p.hex, marginRight: 6 }} />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mod-badge" style={{ marginBottom: 6 }}>Paint Pot 2</div>
              <div className="mod-row mod-row-center">
                {PRIMARY_PAINTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`mod-choice-btn ${potB === p.id ? 'is-active' : ''}`}
                    style={{ borderColor: p.hex }}
                    onClick={() => { playSfx('tap', soundEnabled); setPotB(p.id) }}
                  >
                    <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%', background: p.hex, marginRight: 6 }} />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div
            style={{
              width: 140,
              height: 140,
              borderRadius: '50%',
              background: mixResult.hex,
              border: '6px solid #ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '3.2rem',
              boxShadow: `0 0 28px ${mixResult.hex}`,
            }}
          >
            {mixResult.emoji}
          </div>
          <h3 className="mod-subhead" style={{ fontSize: '1.5rem' }}>{mixResult.name}!</h3>
          <button
            type="button"
            className="btn btn-yellow btn-small"
            onClick={() => {
              playSfx('correct', soundEnabled)
              onRecordWorldProgress?.('art', { activityId: `mix-${mixKey}`, earnedStars: 1 })
            }}
          >
            ⭐ Collect Color Discovery!
          </button>
        </div>
      )}

      {tab === 'symmetry' && (
        <div className="mod-panel" style={{ alignItems: 'center' }}>
          <div className="mod-row mod-row-center">
            <button
              type="button"
              className={`mod-choice-btn ${mirrorMode === '2-way' ? 'is-active' : ''}`}
              onClick={() => setMirrorMode('2-way')}
            >
              🦋 2-Way Mirror
            </button>
            <button
              type="button"
              className={`mod-choice-btn ${mirrorMode === '4-way' ? 'is-active' : ''}`}
              onClick={() => setMirrorMode('4-way')}
            >
              ❄️ 4-Way Snowflake
            </button>
            {['#f472b6', '#38bdf8', '#facc15', '#4ade80', '#c084fc'].map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setInkColor(col)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: col,
                  border: inkColor === col ? '4px solid #fff' : '2px solid rgba(0,0,0,0.4)',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
          <div className="mod-canvas-wrap" style={{ maxWidth: 420, width: '100%' }}>
            <canvas
              ref={symCanvasRef}
              width={420}
              height={240}
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
              onPointerDown={(e) => startDraw(e, symCanvasRef)}
              onPointerMove={moveSymmetry}
              onPointerUp={endDraw}
              onPointerCancel={endDraw}
            />
          </div>
        </div>
      )}

      {tab === 'pixels' && (
        <div className="mod-panel" style={{ alignItems: 'center' }}>
          <div className="mod-row">
            {PIXEL_BOARDS.map((b, i) => (
              <button
                key={b.id}
                type="button"
                className={`mod-choice-btn ${pxIdx === i ? 'is-active' : ''}`}
                onClick={() => { setPxIdx(i); setPxCells({}) }}
              >
                {b.title}
              </button>
            ))}
            {['#ef4444', '#22c55e', '#92400e', '#3b82f6', '#facc15'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPxColor(c)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  background: c,
                  border: pxColor === c ? '4px solid #fff' : '1px solid #000',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
          <p className="mod-copy">Tap numbered cells to paint your pixel picture! (1 = Red/Green, 2 = Brown)</p>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(7, 38px)`, gap: 4 }}>
            {pxBoard.grid.map((row, r) =>
              row.map((num, c) => {
                const key = `${pxBoard.id}-${r}-${c}`
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      playSfx('tap', soundEnabled)
                      setPxCells((prev) => ({ ...prev, [key]: pxColor }))
                    }}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 6,
                      border: '1px solid rgba(255,255,255,0.35)',
                      background: pxCells[key] || (num > 0 ? '#e2e8f0' : '#1e293b'),
                      color: pxCells[key] ? 'transparent' : num > 0 ? '#0f172a' : 'transparent',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {num || ''}
                  </button>
                )
              }),
            )}
          </div>
        </div>
      )}

      {tab === 'scenes' && (
        <div className="mod-panel">
          <div className="mod-row mod-row-between">
            <div className="mod-row">
              {SCENE_BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`mod-choice-btn ${backdropId === b.id ? 'is-active' : ''}`}
                  onClick={() => setBackdropId(b.id)}
                >
                  {b.label}
                </button>
              ))}
            </div>
            <div className="mod-row">
              <button type="button" className="btn btn-back btn-small" onClick={() => setPlacedStickers([])}>
                Clear
              </button>
              <button type="button" className="btn btn-green btn-small" onClick={handleSaveScene}>
                💾 Save Scene
              </button>
            </div>
          </div>

          {sceneSavedMsg && <div className="mod-banner is-success">{sceneSavedMsg}</div>}

          <div
            onClick={handlePlaceSticker}
            style={{
              position: 'relative',
              width: '100%',
              height: 220,
              borderRadius: 18,
              backgroundImage: `url(${activeBackdrop.src})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              border: '3px solid rgba(255,255,255,0.65)',
              cursor: 'crosshair',
              overflow: 'hidden',
            }}
          >
            {placedStickers.map((st) => (
              <span
                key={st.id}
                style={{
                  position: 'absolute',
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  transform: 'translate(-50%, -50%)',
                  fontSize: '2.4rem',
                  pointerEvents: 'none',
                  filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))',
                }}
              >
                {st.emoji}
              </span>
            ))}
          </div>

          <div className="mod-row" style={{ overflowX: 'auto' }}>
            <span className="mod-badge">Tap sticker, then tap scene:</span>
            {availableStickers.slice(0, 14).map((s) => (
              <button
                key={s.id}
                type="button"
                className={`mod-choice-btn ${activeStickerEmoji === s.emoji ? 'is-active' : ''}`}
                style={{ fontSize: '1.5rem', padding: '4px 10px' }}
                onClick={() => setActiveStickerEmoji(s.emoji)}
                title={s.name}
              >
                {s.emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ArtStudio
