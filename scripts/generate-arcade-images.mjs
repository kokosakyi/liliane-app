// Generate Nano Banana 3D storybook artwork for the Brain Games Arcade into public/assets/nano/
// Usage: node scripts/generate-arcade-images.mjs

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
    file: 'arcade-slider.png',
    aspectRatio: '1:1',
    prompt:
      'Cozy 3D Pixar/Disney storybook illustration of a glossy pastel wooden sliding tile puzzle board with colorful fairytale picture tiles sliding into place, tiny golden stars and sparkles floating around on a warm sunny wooden table. Child-safe 3D animated movie style, vibrant colors, full-bleed, NO text, NO numbers, NO letters, NO watermarks, NO borders.',
  },
  {
    file: 'arcade-memory.png',
    aspectRatio: '1:1',
    prompt:
      'Cozy 3D Pixar/Disney storybook illustration of magical pastel purple-and-gold memory matching cards floating above a glowing table, two matching cards flipping open to reveal cute smiling baby dinosaurs and shimmering stars with soft sparkles. Child-safe 3D animated movie style, vibrant colors, full-bleed, NO text, NO numbers, NO letters, NO watermarks, NO borders.',
  },
  {
    file: 'arcade-sudoku.png',
    aspectRatio: '1:1',
    prompt:
      'Cozy 3D Pixar/Disney storybook illustration of a smooth pastel mint-and-cream wooden 4x4 puzzle tray filled with adorable sculpted glossy toy tokens — sunny yellow sunflowers, red ladybugs, blue butterflies, and ripe strawberries arranged neatly in squares with soft magical glow. Child-safe 3D animated movie style, vibrant colors, full-bleed, NO text, NO numbers, NO letters, NO watermarks, NO borders.',
  },
  {
    file: 'arcade-tangram.png',
    aspectRatio: '1:1',
    prompt:
      'Cozy 3D Pixar/Disney storybook illustration of bright glossy wooden geometric tangram shapes (coral triangles, golden square, sky-blue diamond, emerald triangle) snapping together on a warm craft desk to form a playful toy rocket and cozy house, surrounded by soft glowing sparkles. Child-safe 3D animated movie style, vibrant colors, full-bleed, NO text, NO numbers, NO letters, NO watermarks, NO borders.',
  },
  {
    file: 'arcade-spotdiff.png',
    aspectRatio: '1:1',
    prompt:
      'Cozy 3D Pixar/Disney storybook illustration of a chunky golden toy magnifying glass hovering over an enchanting miniature fairytale meadow with a smiling butterfly, rainbow, cute little house, and sparkling clue stars popping with soft golden light. Child-safe 3D animated movie style, vibrant colors, full-bleed, NO text, NO numbers, NO letters, NO watermarks, NO borders.',
  },
  {
    file: 'arcade-banner.png',
    aspectRatio: '16:9',
    prompt:
      'Cozy 3D Pixar/Disney storybook wide illustration of a whimsical magical fairytale toyshop and brain-games playroom filled with glowing wooden puzzle boxes, colorful geometric blocks, twinkling lanterns, rainbow shelves, and soft golden sparkles. Child-safe 3D animated movie style, vibrant colors, full-bleed, NO text, NO numbers, NO letters, NO watermarks, NO borders.',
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

async function generateOneImage(prompt, aspectRatio = '1:1') {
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
            imageConfig: { aspectRatio },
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

    console.log(`[gen] ${item.file} (${item.aspectRatio})...`)
    const result = await generateOneImage(item.prompt, item.aspectRatio)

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
      await sleep(2000)
    }
  }
}

main().catch((err) => {
  console.error('Generation failed:', err.message)
  process.exit(1)
})
