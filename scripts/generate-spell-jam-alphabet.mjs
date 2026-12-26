// Generate 52 kid-like male & female A-Z alphabet WAV clips via Google Gemini 3.8 TTS
// Uses Voice Design (POST /v1beta/voices) with automatic fallback to prebuilt youthful voices (Leda / Puck).
// Usage:
//   npm run generate:spell-jam-audio
//   node scripts/generate-spell-jam-alphabet.mjs --force
//   node scripts/generate-spell-jam-alphabet.mjs --only=girl:a,h --only=boy:w
// Optional env vars:
//   GEMINI_API_KEY (or set in .env.local)
//   GEMINI_TTS_MODEL="gemini-3.8-flash-tts"
//   GEMINI_TTS_DELAY_MS="500"

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_BASE = path.resolve(__dirname, '../public/audio/spell-jam/letters')
const VOICE_CACHE_PATH = path.resolve(__dirname, '.spell-jam-voices.json')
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
const SKIP_VOICE_DESIGN = process.argv.includes('--prebuilt')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

if (!API_KEY) {
  console.error(
    'Missing GEMINI_API_KEY environment variable or .env.local entry.\nSet it in PowerShell first:\n  $env:GEMINI_API_KEY="YOUR_KEY"; npm run generate:spell-jam-audio',
  )
  process.exit(1)
}

const LETTER_PROMPTS = {
  a: 'A.',
  b: 'Bee.',
  c: 'See.',
  d: 'Dee.',
  e: 'Ee.',
  f: 'Eff.',
  g: 'Jee.',
  h: 'Aitch.',
  i: 'Eye.',
  j: 'Jay.',
  k: 'Kay.',
  l: 'Ell.',
  m: 'Em.',
  n: 'En.',
  o: 'Oh.',
  p: 'Pee.',
  q: 'Cue.',
  r: 'Are.',
  s: 'Ess.',
  t: 'Tee.',
  u: 'You.',
  v: 'Vee.',
  w: 'Double-you.',
  x: 'Ex.',
  y: 'Why.',
  z: 'Zee.',
}

const VOICE_SPECS = {
  girl: {
    display_name: 'SpellJam Kid Girl',
    gender: 'female',
    language_code: 'en-US',
    prompt:
      'A cheerful, bright 7-year-old American girl with a clear, sweet, playful child voice, pronouncing English alphabet letters crisply and enthusiastically.',
    fallbackVoice: 'Leda',
    fallbackStyle: 'bright, cheerful 7-year-old kid clearly saying a single alphabet letter',
    designedStyle: 'cheerful, crisp, clear young child saying one letter',
  },
  boy: {
    display_name: 'SpellJam Kid Boy',
    gender: 'male',
    language_code: 'en-US',
    prompt:
      'A cheerful, energetic 7-year-old American boy with a clear, friendly, playful child voice, pronouncing English alphabet letters crisply and enthusiastically.',
    fallbackVoice: 'Puck',
    fallbackStyle: 'bright, cheerful 7-year-old kid clearly saying a single alphabet letter',
    designedStyle: 'cheerful, crisp, clear young child saying one letter',
  },
}

function loadVoiceCache() {
  if (!fs.existsSync(VOICE_CACHE_PATH)) return {}
  try {
    return JSON.parse(fs.readFileSync(VOICE_CACHE_PATH, 'utf8'))
  } catch {
    return {}
  }
}

function saveVoiceCache(cache) {
  fs.writeFileSync(VOICE_CACHE_PATH, JSON.stringify(cache, null, 2))
}

async function createDesignedVoice(packName, spec) {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/voices', {
    method: 'POST',
    headers: {
      'x-goog-api-key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      store: true,
      voice: {
        model: 'gemini-3.8-flash-tts',
        type: 'prompted',
        display_name: spec.display_name,
        gender: spec.gender,
        language_code: spec.language_code,
        prompted: {
          input: spec.prompt,
        },
      },
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Voice Design HTTP ${res.status} for ${packName}: ${errText.slice(0, 260)}`)
  }

  const data = await res.json()
  if (!data?.id) {
    throw new Error(`Voice Design returned no id for ${packName}: ${Object.keys(data || {}).join(', ')}`)
  }
  return data.id
}

async function resolveVoices() {
  const cache = loadVoiceCache()
  const resolved = {}

  for (const [packName, spec] of Object.entries(VOICE_SPECS)) {
    if (SKIP_VOICE_DESIGN) {
      resolved[packName] = {
        voice: spec.fallbackVoice,
        style: spec.fallbackStyle,
        isDesigned: false,
      }
      continue
    }

    if (cache[packName]?.id) {
      console.log(`Using cached designed voice for ${packName}: ${cache[packName].id}`)
      resolved[packName] = {
        voice: cache[packName].id,
        style: spec.designedStyle,
        isDesigned: true,
      }
      continue
    }

    try {
      console.log(`Designing custom kid voice for ${packName}...`)
      const id = await createDesignedVoice(packName, spec)
      cache[packName] = { id, display_name: spec.display_name, createdAt: new Date().toISOString() }
      saveVoiceCache(cache)
      console.log(`Created designed voice for ${packName}: ${id}`)
      resolved[packName] = {
        voice: id,
        style: spec.designedStyle,
        isDesigned: true,
      }
    } catch (err) {
      console.warn(`Voice Design unavailable for ${packName} (${err.message}). Falling back to prebuilt voice "${spec.fallbackVoice}".`)
      resolved[packName] = {
        voice: spec.fallbackVoice,
        style: spec.fallbackStyle,
        isDesigned: false,
      }
    }
  }

  return resolved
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

class DailyQuotaError extends Error {
  constructor(message) {
    super(message)
    this.name = 'DailyQuotaError'
    this.isDailyQuota = true
  }
}

async function synthesizeLetter(promptText, voiceConfig, modelName, attempt = 1, onRateLimit = null) {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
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
              text: promptText,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: voiceConfig.style,
                },
              ],
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ voice: voiceConfig.voice }],
      },
    }),
  })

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
        return synthesizeLetter(promptText, voiceConfig, modelName, attempt + 1, onRateLimit)
      }
    }
    throw new Error(`Gemini API ${res.status} (${modelName}): ${errBody.slice(0, 320)}`)
  }

  const data = await res.json()
  const base64Audio = extractAudioBase64(data)
  if (!base64Audio) {
    throw new Error(`No audio payload returned (${modelName}). Response keys: ${Object.keys(data || {}).join(', ')}`)
  }
  return wrapPcmAsWav(Buffer.from(base64Audio, 'base64'))
}

function parseOnlyFilter() {
  const onlyArgs = process.argv.filter((a) => a.startsWith('--only='))
  if (onlyArgs.length === 0) return null

  const byPack = new Map()
  for (const arg of onlyArgs) {
    const value = arg.slice('--only='.length)
    for (const part of value.split(';')) {
      const [pack, list] = part.split(':')
      if (!VOICE_SPECS[pack]) continue
      const letters = list
        ? list.toLowerCase().split(',').filter((l) => Boolean(LETTER_PROMPTS[l]))
        : Object.keys(LETTER_PROMPTS)
      if (letters.length > 0) {
        const existing = byPack.get(pack) || []
        byPack.set(pack, Array.from(new Set([...existing, ...letters])))
      }
    }
  }
  return byPack.size > 0 ? byPack : null
}

async function main() {
  const onlyFilter = parseOnlyFilter()
  const resolvedVoices = await resolveVoices()

  const jobs = []
  for (const packName of Object.keys(VOICE_SPECS)) {
    if (onlyFilter && !onlyFilter.has(packName)) continue
    const letters = onlyFilter ? onlyFilter.get(packName) : Object.keys(LETTER_PROMPTS)
    for (const letter of letters) {
      jobs.push({ packName, letter, promptText: LETTER_PROMPTS[letter] })
    }
  }

  let currentDelayMs = Number(process.env.GEMINI_TTS_DELAY_MS ?? 450)
  let modelIdx = 0
  let apiCallsMade = 0
  let generated = 0
  let skipped = 0
  let failed = 0
  let stoppedOnQuota = false

  console.log(
    `Generating ${jobs.length} Spell-Jam alphabet WAV files (models: ${MODELS.join(' -> ')}, initial delay: ${currentDelayMs}ms, force=${FORCE})...`,
  )

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i]
    const outDir = path.join(OUT_BASE, job.packName)
    fs.mkdirSync(outDir, { recursive: true })
    const outPath = path.join(outDir, `${job.letter}.wav`)

    if (!FORCE && fs.existsSync(outPath) && fs.statSync(outPath).size > 4000) {
      skipped++
      continue
    }

    let done = false
    while (modelIdx < MODELS.length && !done) {
      const activeModel = MODELS[modelIdx]
      const baseCfg = resolvedVoices[job.packName]
      // Note: custom designed voices belong to gemini-3.8-flash-tts; if falling back to lite model, use prebuilt voice.
      const voiceCfg =
        baseCfg.isDesigned && activeModel !== 'gemini-3.8-flash-tts'
          ? {
              voice: VOICE_SPECS[job.packName].fallbackVoice,
              style: VOICE_SPECS[job.packName].fallbackStyle,
              isDesigned: false,
            }
          : baseCfg

      if (apiCallsMade > 0 && currentDelayMs > 0) {
        await sleep(currentDelayMs)
      }

      process.stdout.write(
        `[${i + 1}/${jobs.length}] ${job.packName}/${job.letter}.wav ("${job.promptText}", ${activeModel}, ${voiceCfg.isDesigned ? 'designed' : voiceCfg.voice})... `,
      )
      apiCallsMade++

      try {
        const wavBuf = await synthesizeLetter(job.promptText, voiceCfg, activeModel, 1, () => {
          if (currentDelayMs < 21000) {
            currentDelayMs = 21000
            console.warn(`  Escalating inter-clip delay to ${currentDelayMs}ms due to RPM limit.`)
          }
        })
        if (wavBuf.length < 4000) {
          throw new Error(`WAV too small (${wavBuf.length} bytes)`)
        }
        fs.writeFileSync(outPath, wavBuf)
        generated++
        done = true
        console.log(`ok (${(wavBuf.length / 1024).toFixed(1)} KB)`)
      } catch (err) {
        if (err?.isDailyQuota) {
          console.warn(`DAILY QUOTA (${activeModel})`)
          modelIdx++
          if (modelIdx < MODELS.length) {
            console.log(`Switching fallback TTS model -> ${MODELS[modelIdx]}`)
          }
        } else if (voiceCfg.isDesigned && /voice|400|404/i.test(err.message)) {
          console.warn(`Designed voice failed (${err.message.slice(0, 120)}); retrying with prebuilt "${VOICE_SPECS[job.packName].fallbackVoice}"`)
          resolvedVoices[job.packName] = {
            voice: VOICE_SPECS[job.packName].fallbackVoice,
            style: VOICE_SPECS[job.packName].fallbackStyle,
            isDesigned: false,
          }
        } else {
          failed++
          done = true
          console.error(`FAILED: ${err.message}`)
        }
      }
    }

    if (modelIdx >= MODELS.length && !done) {
      stoppedOnQuota = true
      console.warn('\nAll configured TTS models hit daily quota. Stopping cleanly.')
      break
    }
  }

  let validCount = 0
  for (const packName of Object.keys(VOICE_SPECS)) {
    for (const letter of Object.keys(LETTER_PROMPTS)) {
      const p = path.join(OUT_BASE, packName, `${letter}.wav`)
      if (fs.existsSync(p) && fs.statSync(p).size > 4000) validCount++
    }
  }

  console.log(
    `Summary: generated=${generated}, skipped=${skipped}, failed=${failed}, validTotal=${validCount}/52, stoppedOnQuota=${stoppedOnQuota}, outBase=${OUT_BASE}`,
  )
  if (failed > 0 || stoppedOnQuota) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error('Fatal:', err)
  process.exit(1)
})
