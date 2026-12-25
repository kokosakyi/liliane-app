// Generate expressive Gemini 3.8 TTS character voice clips for the Manga Math Book
// ("The Manga Guide to Magical Bakery Math!")
// Usage:
//   npm run generate:manga-audio
//   node scripts/generate-manga-audio.mjs --limit=1
//   node scripts/generate-manga-audio.mjs --force
// Optional env vars:
//   GEMINI_API_KEY (or set in .env.local)
//   GEMINI_TTS_MODEL="gemini-3.8-flash-tts"
//   GEMINI_TTS_DELAY_MS="500"

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MANGA_BOOK_META, MANGA_CHAPTERS } from '../src/utils/mangaMathData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.resolve(__dirname, '../public/assets/manga-math/audio')
const ENV_LOCAL_PATH = path.resolve(__dirname, '../.env.local')

function loadEnvLocalKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY
  if (!fs.existsSync(ENV_LOCAL_PATH)) return ''
  const raw = fs.readFileSync(ENV_LOCAL_PATH, 'utf8')
  const match = raw.match(/^GEMINI_API_KEY=(.+)$/m)
  return match ? match[1].trim().replace(/^["']|["']$/g, '') : ''
}

const API_KEY = loadEnvLocalKey()
const MODELS = process.env.GEMINI_TTS_MODEL
  ? [process.env.GEMINI_TTS_MODEL]
  : ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']
const FORCE = process.argv.includes('--force')
const limitArg = process.argv.find((arg) => arg.startsWith('--limit='))
const LIMIT = limitArg ? Number(limitArg.slice('--limit='.length)) : Infinity

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

if (!API_KEY) {
  console.error(
    'Missing GEMINI_API_KEY environment variable or .env.local entry.\nSet it in PowerShell first:\n  $env:GEMINI_API_KEY="YOUR_KEY"; npm run generate:manga-audio',
  )
  process.exit(1)
}

if (limitArg && (!Number.isInteger(LIMIT) || LIMIT < 1)) {
  console.error(`Invalid --limit value: ${limitArg}. Expected a positive integer.`)
  process.exit(1)
}

const SPEAKER_PROFILES = {
  liliane: {
    voice: 'Leda',
    style:
      'bright, cheerful, excited young girl talking happily in a magical cupcake bakery',
  },
  mochi: {
    voice: 'Puck',
    style:
      'warm, playful, enthusiastic friendly teacher cat mentoring a young child',
  },
  narrator: {
    voice: 'Sulafat',
    style:
      "warm, cozy, whimsical children's storybook narrator, gentle and expressive",
  },
}

const NUMBER_WORDS = [
  'One!',
  'Two!',
  'Three!',
  'Four!',
  'Five!',
  'Six!',
  'Seven!',
  'Eight!',
  'Nine!',
  'Ten!',
  'Eleven!',
  'Twelve!',
  'Thirteen!',
  'Fourteen!',
  'Fifteen!',
]

function cleanSpeechText(text) {
  return String(text || '')
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/sign\s*\(\s*[+−-]\s*\)/gi, 'sign')
    .replace(/\(\s*[+−]\s*\)/g, '')
    .replace(/(\d+)\+/g, '$1 plus')
    .replace(/\+/g, ' plus ')
    .replace(/−/g, ' minus ')
    .replace(/\s-\s/g, ' minus ')
    .replace(/×/g, ' times ')
    .replace(/=/g, ' equals ')
    .replace(/&/g, ' and ')
    .replace(/—/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
}

function buildClipManifest() {
  const clips = []

  // Priority 1: Manga panel speech bubbles (30 clips)
  for (const chapter of MANGA_CHAPTERS) {
    for (const page of chapter.pages) {
      if (page.type === 'manga-spread') {
        for (const panel of page.panels || []) {
          ;(panel.bubbles || []).forEach((bubble, bIdx) => {
            clips.push({
              id: `${panel.id}-b-${bIdx}`,
              speaker: bubble.speaker || 'narrator',
              text: bubble.text,
            })
          })
        }
      } else if (page.type === 'manga-twist' && page.panel) {
        ;(page.panel.bubbles || []).forEach((bubble, bIdx) => {
          clips.push({
            id: `${page.panel.id}-b-${bIdx}`,
            speaker: bubble.speaker || 'narrator',
            text: bubble.text,
          })
        })
      }
    }
  }

  // Priority 2: Book cover & cast intros (3 clips)
  clips.push(
    {
      id: 'cover-read',
      speaker: 'mochi',
      text: `${MANGA_BOOK_META.seriesLabel} ${MANGA_BOOK_META.title}! ${MANGA_BOOK_META.subtitle}. Tap a chapter to start reading with Liliane and Professor Mochi!`,
    },
    {
      id: 'cast-liliane-intro',
      speaker: 'liliane',
      text: MANGA_BOOK_META.cast.liliane.intro,
    },
    {
      id: 'cast-mochi-intro',
      speaker: 'mochi',
      text: MANGA_BOOK_META.cast.mochi.intro,
    },
  )

  // Priority 3: Sensei's Secret pages & interactive dialogue (25 clips)
  for (const chapter of MANGA_CHAPTERS) {
    for (const page of chapter.pages) {
      if (page.type === 'sensei-secret') {
        clips.push(
          {
            id: `secret-${page.id}-intro`,
            speaker: 'mochi',
            text: `${page.pageTitle}. ${page.intro}`,
          },
          {
            id: `secret-${page.id}-full`,
            speaker: 'mochi',
            text: `${page.pageTitle}. ${page.intro} ${page.tip}`,
          },
        )
      }
    }
  }

  clips.push(
    {
      id: 'secret-ch1-merge',
      speaker: 'mochi',
      text: 'Whoosh! 2 plus 3 equals 5 cupcakes altogether!',
    },
    { id: 'secret-ch2-start-6', speaker: 'mochi', text: 'Start at 6!' },
    { id: 'secret-ch2-start-7', speaker: 'mochi', text: 'Start at 7!' },
    { id: 'secret-ch2-done-6-3', speaker: 'mochi', text: '9! 6 plus 3 equals 9!' },
    { id: 'secret-ch2-done-7-3', speaker: 'mochi', text: '10! 7 plus 3 equals 10!' },
    {
      id: 'secret-ch3-reset',
      speaker: 'mochi',
      text: 'Start with 7, pack 2 away, and 5 stay! 7 minus 2 equals 5.',
    },
    {
      id: 'secret-ch3-zero',
      speaker: 'mochi',
      text: 'Magic Zero Trick! 5 minus 0 is still 5! And 4 minus 4 leaves 0!',
    },
  )

  for (let k = 0; k <= 7; k++) {
    clips.push({
      id: `secret-ch3-sub-${k}`,
      speaker: 'mochi',
      text: `7 minus ${k} equals ${7 - k} left!`,
    })
  }

  clips.push(
    {
      id: 'secret-ch4-plus-clue',
      speaker: 'mochi',
      text: 'PLUS clue! Words like MORE, BAKE MORE, and ALTOGETHER mean ADD!',
    },
    {
      id: 'secret-ch4-minus-clue',
      speaker: 'mochi',
      text: 'MINUS clue! Words like EATEN, GIFTED, and LEFT mean SUBTRACT!',
    },
  )

  // Priority 4: Challenge puzzles & chapter victories (44 clips)
  for (const chapter of MANGA_CHAPTERS) {
    clips.push({
      id: `victory-${chapter.id}`,
      speaker: 'mochi',
      text: chapter.victoryLine,
    })

    for (const page of chapter.pages) {
      if (page.type === 'challenge') {
        for (const puzzle of page.puzzles || []) {
          clips.push(
            {
              id: `puzzle-${puzzle.id}-prompt`,
              speaker: 'liliane',
              text: puzzle.storyPrompt,
            },
            {
              id: `puzzle-${puzzle.id}-hint`,
              speaker: 'mochi',
              text: puzzle.hint,
            },
            {
              id: `puzzle-${puzzle.id}-success`,
              speaker: 'liliane',
              text: puzzle.successLine,
            },
          )
        }
      }
    }
  }

  clips.push({
    id: 'challenge-packed-nudge',
    speaker: 'mochi',
    text: 'That cupcake was packed away in the gift box!',
  })

  // Priority 5: Counting numbers 1–15 (15 clips)
  NUMBER_WORDS.forEach((word, idx) => {
    clips.push({
      id: `count-${idx + 1}`,
      speaker: 'liliane',
      text: word,
    })
  })

  return clips
}

function extractAudioBase64(data) {
  const steps = data?.steps || []
  for (const step of steps) {
    for (const c of step?.content || []) {
      if (c?.type === 'audio' && c?.data) return c.data
    }
  }
  const outputs = data?.outputs || []
  for (const item of outputs) {
    if (item?.type === 'audio' && item?.data) return item.data
    if (Array.isArray(item?.content)) {
      for (const c of item.content) {
        if (c?.type === 'audio' && c?.data) return c.data
      }
    }
  }
  return null
}

class DailyQuotaError extends Error {
  constructor(message) {
    super(message)
    this.name = 'DailyQuotaError'
    this.isDailyQuota = true
  }
}

async function synthesizeClip(clip, modelName, attempt = 1, onRateLimit = null) {
  const profile = SPEAKER_PROFILES[clip.speaker] || SPEAKER_PROFILES.narrator
  const spokenText = cleanSpeechText(clip.text)

  const res = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/interactions',
    {
      method: 'POST',
      headers: {
        'x-goog-api-key': API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text: spokenText,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: profile.style,
                  },
                ],
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ voice: profile.voice }],
        },
      }),
    },
  )

  if (!res.ok) {
    const errBody = await res.text()
    if (res.status === 429) {
      if (/per\s*day|perday|daily|requestsperday/i.test(errBody)) {
        throw new DailyQuotaError(`Daily quota reached on ${modelName}: ${errBody.slice(0, 220)}`)
      }
      if (attempt <= 4) {
        onRateLimit?.()
        const retryMatch = errBody.match(/retry in\s+(\d+(?:\.\d+)?)s/i)
        const waitSec = retryMatch ? Math.ceil(Number(retryMatch[1])) + 3 : 26
        console.warn(`  Rate limit (429) on ${modelName}. Waiting ${waitSec}s before retry ${attempt}/4...`)
        await sleep(waitSec * 1000)
        return synthesizeClip(clip, modelName, attempt + 1, onRateLimit)
      }
    }
    throw new Error(`Gemini API ${res.status} (${modelName}): ${errBody.slice(0, 320)}`)
  }

  const data = await res.json()
  const base64Audio = extractAudioBase64(data)
  if (!base64Audio) {
    throw new Error(`No audio payload returned (${modelName}). Response keys: ${Object.keys(data || {}).join(', ')}`)
  }
  return Buffer.from(base64Audio, 'base64')
}

function wrapPcmAsWav(buf, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  if (buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === 'RIFF') return buf
  const header = Buffer.alloc(44)
  const byteRate = (sampleRate * channels * bitsPerSample) / 8
  const blockAlign = (channels * bitsPerSample) / 8
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + buf.length, 4)
  header.write('WAVE', 8)
  header.write('fmt ', 12)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(channels, 22)
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(byteRate, 28)
  header.writeUInt16LE(blockAlign, 32)
  header.writeUInt16LE(bitsPerSample, 34)
  header.write('data', 36)
  header.writeUInt32LE(buf.length, 40)
  return Buffer.concat([header, buf])
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  const manifest = buildClipManifest()
  let currentDelayMs = Number(process.env.GEMINI_TTS_DELAY_MS ?? 500)
  let modelIdx = 0
  let apiCallsMade = 0
  let generated = 0
  let skipped = 0
  let failed = 0
  let stoppedOnQuota = false

  console.log(
    `Generating up to ${Math.min(manifest.length, LIMIT)} of ${manifest.length} Manga Math audio clips (models: ${MODELS.join(' -> ')}, initial delay: ${currentDelayMs}ms, force=${FORCE})...`,
  )

  for (let i = 0; i < manifest.length; i++) {
    if (generated + failed >= LIMIT) break

    const clip = manifest[i]
    const outPath = path.join(OUT_DIR, `${clip.id}.wav`)
    if (!FORCE && fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
      skipped++
      continue
    }

    let doneClip = false
    while (modelIdx < MODELS.length && !doneClip) {
      const activeModel = MODELS[modelIdx]
      if (apiCallsMade > 0 && currentDelayMs > 0) {
        await sleep(currentDelayMs)
      }
      const voice = (SPEAKER_PROFILES[clip.speaker] || SPEAKER_PROFILES.narrator).voice
      process.stdout.write(`[${i + 1}/${manifest.length}] ${clip.id} (${clip.speaker}/${voice}, ${activeModel})... `)
      apiCallsMade++
      try {
        const rawBuf = await synthesizeClip(clip, activeModel, 1, () => {
          if (currentDelayMs < 21000) {
            currentDelayMs = 21000
            console.warn(`  Escalating inter-clip delay to ${currentDelayMs}ms due to RPM limit.`)
          }
        })
        const wavBuf = wrapPcmAsWav(rawBuf)
        fs.writeFileSync(outPath, wavBuf)
        generated++
        doneClip = true
        console.log(`ok (${(wavBuf.length / 1024).toFixed(1)} KB)`)
      } catch (err) {
        if (err?.isDailyQuota) {
          console.warn(`DAILY QUOTA (${activeModel})`)
          modelIdx++
          if (modelIdx < MODELS.length) {
            console.log(`Switching fallback TTS model -> ${MODELS[modelIdx]}`)
          }
        } else {
          failed++
          doneClip = true
          console.error(`FAILED: ${err.message}`)
        }
      }
    }

    if (modelIdx >= MODELS.length && !doneClip) {
      stoppedOnQuota = true
      console.warn('\nAll configured TTS models hit daily quota. Stopping cleanly.')
      break
    }
  }

  const existingTotal = manifest.filter((clip) => {
    const p = path.join(OUT_DIR, `${clip.id}.wav`)
    return fs.existsSync(p) && fs.statSync(p).size > 1000
  }).length
  const remaining = manifest.length - existingTotal

  console.log(
    `Summary: generated=${generated}, skipped=${skipped}, failed=${failed}, existingTotal=${existingTotal}/${manifest.length}, remaining=${remaining}, stoppedOnQuota=${stoppedOnQuota}, outDir=${OUT_DIR}`,
  )
}

main().catch((err) => {
  console.error('Fatal:', err)
  process.exit(1)
})
