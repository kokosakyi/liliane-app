// Generate square (1:1) Nano Banana puzzle artwork into public/assets/nano/
// Usage: node scripts/generate-slider-images.mjs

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
  'gemini-3.1-flash-image',
  'gemini-2.5-flash-image',
]

const TARGET_IMAGES = [
  {
    file: 'slider-princess.png',
    prompt:
      'Luminous 3D animated fairytale storybook illustration of an elegant ice-and-starlight princess in a sparkling sky-blue and gold gown standing before an enchanted crystal castle with glowing golden lanterns, snow-dusted pine trees, blooming roses, friendly bluebirds, and a starry twilight aurora sky. Full-bleed 1:1 square, vibrant distinct landmarks across all four quadrants, no text, no watermarks, no borders.',
  },
  {
    file: 'slider-panda.png',
    prompt:
      'Charming 3D animated cartoon illustration of two playful baby giant pandas having a joyful picnic on a red-and-white checkered blanket with watermelon slices, honey jar, lush green bamboo stalks, pink cherry blossoms, and fluttering butterflies. Full-bleed 1:1 square, vibrant distinct colors in all four quadrants, no text, no watermarks, no borders.',
  },
  {
    file: 'slider-ocean.png',
    prompt:
      'Vibrant colorful 3D cartoon underwater storybook scene featuring a friendly smiling dolphin leaping near sunlit coral reefs, a cute orange clownfish, a happy green sea turtle, a smiling purple octopus, colorful starfish, and sparkling bubbles across all quadrants. Full-bleed 1:1 square, no text, no watermarks, no borders.',
  },
  {
    file: 'slider-garden.png',
    prompt:
      'Elegant, dreamy watercolor-and-storybook illustration of iridescent blue and gold butterflies fluttering around a blooming rose archway, lavender beds, tiny emerald hummingbirds, and a sparkling crystal garden fountain bathed in warm golden sunlight. Full-bleed 1:1 square, distinct bright details across all four quadrants, no text, no watermarks, no borders.',
  },
  {
    file: 'slider-unicorn.png',
    prompt:
      'Enchanting, elegant storybook painting of a graceful white unicorn with a flowing pastel rainbow mane standing beside a shimmering waterfall, glowing wildflowers, golden fireflies, and a dreamy pastel sunset-and-crescent-moon sky. Full-bleed 1:1 square, distinct details across all four quadrants, no text, no watermarks, no borders.',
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
            imageConfig: { aspectRatio: '1:1' },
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
      await sleep(2000)
    }
  }
}

main().catch((err) => {
  console.error('Generation failed:', err.message)
  process.exit(1)
})
