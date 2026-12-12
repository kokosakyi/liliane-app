// Generate warm, human-like Gemini TTS audio clips for Math Builders Academy (Phases 1–5)
// Usage:
//   $env:GEMINI_API_KEY="your-key"; npm run generate:math-audio
// Optional:
//   $env:GEMINI_TTS_MODEL="gemini-3.8-flash-tts"
//   $env:GEMINI_TTS_DELAY_MS="1500"
//   node scripts/generate-math-audio.mjs --force

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_CHECKPOINTS, ALL_LESSONS } from '../src/utils/mathBuilders/curriculumMap.js'
import { generateLessonSession } from '../src/utils/mathBuilders/lessonGenerators.js'
import { THINKING_CAP_PUZZLES } from '../src/utils/mathBuilders/thinkingCapPuzzles.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.resolve(__dirname, '../public/assets/math/audio')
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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

if (!API_KEY) {
  console.error(
    'Missing GEMINI_API_KEY environment variable.\nSet it in PowerShell first:\n  $env:GEMINI_API_KEY="YOUR_KEY"; npm run generate:math-audio',
  )
  process.exit(1)
}

function cleanSpeechText(text) {
  return String(text || '')
    .replace(/\+/g, ' plus ')
    .replace(/−/g, ' minus ')
    .replace(/\s-\s/g, ' minus ')
    .replace(/×/g, ' times ')
    .replace(/=/g, ' equals ')
    .replace(/_+/g, ' blank ')
    .replace(/\s+/g, ' ')
    .trim()
}

function buildClipManifest() {
  const clips = [
    {
      id: 'academy-welcome',
      text: 'Welcome to Math Builders Academy! Pick a phase and unit below to build, see, and master math!',
    },
  ]

  const checkpointIds = new Set(ALL_CHECKPOINTS.map((c) => c.id))

  // Priority 1: Discover narration for all 73 unit lessons
  for (const lesson of ALL_LESSONS) {
    if (checkpointIds.has(lesson.id)) continue
    const session = generateLessonSession(lesson.id)
    if (session.discoverStep) {
      clips.push({
        id: `discover-${lesson.id}`,
        text: session.discoverStep.spokenPrompt || session.discoverStep.prompt,
      })
    }
  }

  // Priority 2: Thinking Cap Lab prompts (41 puzzles)
  for (const puzzle of THINKING_CAP_PUZZLES) {
    clips.push({
      id: `tc-prompt-${puzzle.id}`,
      text: puzzle.spokenPrompt || puzzle.prompt,
    })
  }

  // Priority 3: Thinking Cap Lab success celebrations (41 puzzles)
  for (const puzzle of THINKING_CAP_PUZZLES) {
    clips.push({
      id: `tc-success-${puzzle.id}`,
      text: puzzle.successText,
    })
  }

  // Priority 4: Lesson & Checkpoint completion celebrations (stars 3, 2, 1 across 78 entries = 234 clips)
  for (const stars of [3, 2, 1]) {
    for (const lesson of ALL_LESSONS) {
      clips.push({
        id: `complete-${lesson.id}-${stars}`,
        text: `Hooray! You finished ${lesson.title} and earned ${stars} ${stars === 1 ? 'star' : 'stars'}!`,
      })
    }
  }

  return clips
}

function extractAudioBase64(data) {
  const outputs = data?.outputs || []
  for (const item of outputs) {
    if (item?.type === 'audio' && item?.data) return item.data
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

class DailyQuotaError extends Error {
  constructor(message) {
    super(message)
    this.name = 'DailyQuotaError'
    this.isDailyQuota = true
  }
}

async function synthesizeClip(text, modelName, attempt = 1, onRateLimit = null) {
  const spokenText = cleanSpeechText(text)
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/interactions?key=${encodeURIComponent(API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelName,
        input: [
          {
            type: 'text',
            text: spokenText,
          },
        ],
        response_modalities: ['audio'],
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
        return synthesizeClip(text, modelName, attempt + 1, onRateLimit)
      }
    }
    throw new Error(`Gemini API ${res.status} (${modelName}): ${errBody.slice(0, 260)}`)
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
  let currentDelayMs = Number(process.env.GEMINI_TTS_DELAY_MS ?? 1500)
  let modelIdx = 0
  let apiCallsMade = 0
  let generated = 0
  let skipped = 0
  let failed = 0
  let stoppedOnQuota = false

  console.log(
    `Generating up to ${manifest.length} Math Builders audio clips (models: ${MODELS.join(' -> ')}, initial delay: ${currentDelayMs}ms)...`,
  )

  for (let i = 0; i < manifest.length; i++) {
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
      process.stdout.write(`[${i + 1}/${manifest.length}] ${clip.id} (${activeModel})... `)
      apiCallsMade++
      try {
        const rawBuf = await synthesizeClip(clip.text, activeModel, 1, () => {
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
