// Generate warm, human-like Gemini TTS audio clips for Chess Academy Lesson 1
// Usage:
//   $env:GEMINI_API_KEY="your-key"; npm run generate:chess-audio
// Optional:
//   $env:GEMINI_TTS_VOICE="Kore" (default: Kore)

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { LESSON_1_CHAPTERS } from '../src/utils/chessLessons.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.resolve(__dirname, '../public/assets/chess/audio')
const ENV_LOCAL_PATH = path.resolve(__dirname, '../.env.local')

function loadEnvLocalKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY
  if (!fs.existsSync(ENV_LOCAL_PATH)) return ''
  const raw = fs.readFileSync(ENV_LOCAL_PATH, 'utf8')
  const match = raw.match(/^GEMINI_API_KEY=(.+)$/m)
  return match ? match[1].trim().replace(/^["']|["']$/g, '') : ''
}

const API_KEY = loadEnvLocalKey()
const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts'
const VOICE = process.env.GEMINI_TTS_VOICE || 'Kore'
const DELAY_MS = Number(process.env.GEMINI_TTS_DELAY_MS ?? 21000)

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

if (!API_KEY) {
  console.error(
    'Missing GEMINI_API_KEY environment variable.\nSet it in PowerShell first:\n  $env:GEMINI_API_KEY="YOUR_KEY"; npm run generate:chess-audio',
  )
  process.exit(1)
}

function buildClipManifest() {
  const clips = [
    {
      id: 'academy-overview',
      text: 'Lesson 1: Meet the Pieces! Tap any of the six chess heroes to learn how they move and capture, then try the Grand Mix challenge!',
    },
    {
      id: 'praise-star',
      text: 'Sparkly! Star collected!',
    },
    {
      id: 'praise-boop',
      text: 'Boop! Sleepy Starlight piece tagged!',
    },
    {
      id: 'praise-flag',
      text: 'Hooray! King Nibbles reached the Golden Flag safely!',
    },
    {
      id: 'praise-knight',
      text: 'Boing! Sir Bouncy hopped to a brand new square color!',
    },
    {
      id: 'nudge-watch-zone',
      text: 'Watch out! That square is inside a Starlight Watch Zone! King Nibbles must step somewhere safe.',
    },
  ]

  for (const chap of LESSON_1_CHAPTERS) {
    clips.push({
      id: `story-${chap.id}`,
      text: `${chap.title}, ${chap.nickname}. ${chap.story} Remember: ${chap.rememberTip}`,
    })

    for (const stars of [1, 2, 3]) {
      clips.push({
        id: `complete-${chap.id}-${stars}`,
        text: `Hooray! You finished ${chap.title} and earned ${stars} ${stars === 1 ? 'star' : 'stars'}!`,
      })
    }

    const allPuzzles = chap.isGrandMix
      ? chap.puzzles
      : [...(chap.movePuzzles || []), ...(chap.capturePuzzles || [])]

    for (const p of allPuzzles) {
      clips.push({
        id: `puzzle-${p.id}-prompt`,
        text: `${p.prompt} ${p.speechHint || ''}`.trim(),
      })
      clips.push({
        id: `puzzle-${p.id}-invalid`,
        text: p.invalidHint || 'Oops! Check how this chess friend moves.',
      })
    }
  }

  return clips
}

function extractAudioBase64(data) {
  const outputs = data?.outputs || []
  for (const item of outputs) {
    if (item?.type === 'audio' && item?.data) {
      return item.data
    }
    if (Array.isArray(item?.content)) {
      for (const c of item.content) {
        if (c?.type === 'audio' && c?.data) return c.data
      }
    }
  }
  const steps = data?.steps || []
  for (const step of steps) {
    for (const c of step?.content || []) {
      if (c?.type === 'audio' && c?.data) return c.data
    }
  }
  return null
}

async function synthesizeClip(text, attempt = 1) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/interactions?key=${encodeURIComponent(API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        input: [
          {
            type: 'text',
            text,
          },
        ],
        response_modalities: ['audio'],
      }),
    },
  )

  if (res.status === 429 && attempt <= 4) {
    const errText = await res.text()
    if (/per day/i.test(errText)) {
      throw new Error(`HTTP 429 (Daily quota reached): ${errText}`)
    }
    const match = errText.match(/retry in (\d+)s/i)
    const waitSec = match ? Number(match[1]) + 3 : 26
    console.log(`  Rate-limited (429). Waiting ${waitSec}s before retry #${attempt}...`)
    await sleep(waitSec * 1000)
    return synthesizeClip(text, attempt + 1)
  }

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`HTTP ${res.status}: ${errText}`)
  }

  const json = await res.json()
  const b64 = extractAudioBase64(json)
  if (!b64) {
    throw new Error(`No audio payload returned: ${JSON.stringify(json).slice(0, 300)}`)
  }
  return Buffer.from(b64, 'base64')
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  const manifest = buildClipManifest()
  console.log(
    `Generating ${manifest.length} chess voice clips using ${MODEL} (pacing: ${DELAY_MS}ms)...`,
  )

  let generated = 0
  let skipped = 0

  for (const clip of manifest) {
    const outPath = path.join(OUT_DIR, `${clip.id}.wav`)
    if (fs.existsSync(outPath) && !process.argv.includes('--force')) {
      skipped++
      continue
    }
    if (generated > 0 && DELAY_MS > 0) {
      await sleep(DELAY_MS)
    }
    const buf = await synthesizeClip(clip.text)
    fs.writeFileSync(outPath, buf)
    generated++
    console.log(`  [${generated + skipped}/${manifest.length}] ${clip.id}.wav (${buf.length} bytes)`)
  }

  console.log(`Done! Generated ${generated} new clips (${skipped} already existed).`)
}

main().catch((err) => {
  console.error('Failed:', err)
  process.exit(1)
})
