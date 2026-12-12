// Generate 3:4 storybook portal door artwork into public/assets/nano/
// Usage: node scripts/generate-portal-images.mjs

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.resolve(__dirname, '../public/assets/nano')
const ENV_LOCAL_PATH = path.resolve(__dirname, '../.env.local')

function loadEnvLocalKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY
  if (!fs.existsSync(ENV_LOCAL_PATH)) return ''
  const raw = fs.readFileSync(ENV_LOCAL_PATH, 'utf8')
  const match = raw.match(/^GEMINI_API_KEY=(.+)$/m)
  return match ? match[1].trim().replace(/^["']|["']$/g, '') : ''
}

const API_KEY = loadEnvLocalKey()
if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY in environment or .env.local')
  process.exit(1)
}

const MODELS = [
  'gemini-nano-banana-2.1',
  'gemini-3.1-flash-image-preview',
  'gemini-3.1-flash-image',
  'gemini-2.5-flash-image',
]

const TARGET_IMAGES = [
  {
    file: 'portal-math.png',
    prompt:
      'Vertical 3:4 3D Pixar/Disney storybook illustration matching a cozy treehouse fantasy doorway: centered ornate arched wooden and brass observatory door set in a warm sunlit tree trunk, decorated with carved glowing stars, colorful wooden abacus beads, playful carved geometric shapes (stars, circles, triangles), hanging golden lanterns, brass hinges and doorknob, warm amber-gold magical portal light softly glowing around the door edges. Child-safe 3D animated movie aesthetic, NO text, NO numbers, NO letters, NO written words anywhere.',
  },
  {
    file: 'portal-countries.png',
    prompt:
      'Vertical 3:4 3D Pixar/Disney storybook illustration matching a cozy treehouse fantasy doorway: centered ornate arched wooden world-explorer door set in a lush treehouse arch, decorated with colorful festive bunting banners, a shiny carved brass compass rose medallion, tiny decorative hot-air balloon carvings, hanging brass ship lanterns, brass hinges and doorknob, bright turquoise-blue sky magic softly glowing around the door edges. Child-safe 3D animated movie aesthetic, NO text, NO letters, NO written words anywhere.',
  },
  {
    file: 'portal-chess.png',
    prompt:
      'Vertical 3:4 3D Pixar/Disney storybook illustration matching a cozy fairytale fantasy doorway: centered ornate arched royal castle wooden gate framed by cute storybook stone battlements and warm ivy, decorated with a carved friendly golden crown and smiling toy knight horse crest on the wood, warm glowing castle torches, ornate brass hinges and doorknob, royal purple and gold magical shimmer softly glowing around the door edges. Child-safe 3D animated movie aesthetic, NO text, NO letters, NO written words anywhere.',
  },
]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function convertTempToPng(tempPath, outPath) {
  const psScript = `
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('${tempPath.replace(/'/g, "''")}')
$img.Save('${outPath.replace(/'/g, "''")}', [System.Drawing.Imaging.ImageFormat]::Png)
$img.Dispose()
`

  execFileSync('powershell', ['-NoProfile', '-Command', psScript], {
    stdio: 'inherit',
  })
}

async function generateOneImage(prompt) {
  let lastError = null

  for (const model of MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(API_KEY)}`
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ['IMAGE'],
            imageConfig: { aspectRatio: '3:4' },
          },
        }),
      })

      if (!response.ok) {
        const text = await response.text()
        lastError = `${model} HTTP ${response.status}: ${text.slice(0, 260)}`
        console.warn(`  [warn] ${lastError}`)
        continue
      }

      const data = await response.json()
      const parts = data?.candidates?.[0]?.content?.parts || []
      const imgPart = parts.find((p) => p?.inlineData?.data)
      if (!imgPart) {
        lastError = `${model} returned no inlineData image part`
        console.warn(`  [warn] ${lastError}`)
        continue
      }

      return {
        model,
        mimeType: imgPart.inlineData.mimeType || 'image/png',
        buffer: Buffer.from(imgPart.inlineData.data, 'base64'),
      }
    } catch (err) {
      lastError = `${model} fetch error: ${err.message}`
      console.warn(`  [warn] ${lastError}`)
    }
  }

  throw new Error(lastError || 'All models failed to generate an image')
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })

  for (let i = 0; i < TARGET_IMAGES.length; i++) {
    const item = TARGET_IMAGES[i]
    const outPath = path.join(OUT_DIR, item.file)

    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1000) {
      console.log(`[skip] ${item.file} already exists`)
      continue
    }

    console.log(`[gen] ${item.file}...`)
    const result = await generateOneImage(item.prompt)

    if (result.mimeType === 'image/png') {
      fs.writeFileSync(outPath, result.buffer)
    } else {
      const ext = result.mimeType === 'image/webp' ? '.webp' : '.jpg'
      const tempPath = path.join(OUT_DIR, `.__tmp_${item.file}${ext}`)
      fs.writeFileSync(tempPath, result.buffer)
      try {
        convertTempToPng(tempPath, outPath)
      } finally {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath)
      }
    }

    const size = fs.statSync(outPath).size
    console.log(`  [ok] ${item.file} (${size} bytes via ${result.model}, ${result.mimeType})`)

    if (i < TARGET_IMAGES.length - 1) {
      await sleep(1500)
    }
  }
}

main().catch((err) => {
  console.error('Generation failed:', err.message)
  process.exit(1)
})
