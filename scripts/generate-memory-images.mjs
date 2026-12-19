// Generate 15 square (1:1, resized to 512x512 PNG) Nano Banana images for Memory Card Match
// Usage: node scripts/generate-memory-images.mjs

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

const STYLE_SPACE =
  'Square 1:1 cozy 3D Pixar/Disney animated storybook illustration, vibrant child-safe space backdrop, centered subject with clear silhouette, glossy lighting, soft sparkles, full-bleed, NO text, NO letters, NO numbers, NO watermarks, NO borders.'
const STYLE_PHONICS =
  'Square 1:1 cozy 3D Pixar/Disney animated storybook illustration, soft warm pastel background, adorable friendly centered character with clear silhouette, glossy lighting, full-bleed, NO text, NO letters, NO numbers, NO watermarks, NO borders.'

const TARGET_IMAGES = [
  {
    file: 'mem-card-back.png',
    prompt:
      'Square 1:1 ornate pastel lavender-and-gold fairytale starlight playing card back pattern, centered glowing golden star medallion surrounded by tiny swirling constellations, clouds, and twinkling sparkles on a dreamy purple gradient. Cozy 3D storybook style, full-bleed, NO text, NO letters, NO numbers, NO watermarks.',
  },
  // Space Theme (8)
  {
    file: 'mem-space-rocket.png',
    prompt: `A cute red-and-cream toy rocket ship blasting gently upward with golden glowing flames and tiny stars. ${STYLE_SPACE}`,
  },
  {
    file: 'mem-space-saturn.png',
    prompt: `Golden-amber planet Saturn with dazzling sparkling icy rainbow-tinted rings floating in deep starry indigo space. ${STYLE_SPACE}`,
  },
  {
    file: 'mem-space-moon.png',
    prompt: `A friendly glowing silver-cream crescent moon resting peacefully in starry midnight-blue sky with soft golden clouds and tiny sparkles. ${STYLE_SPACE}`,
  },
  {
    file: 'mem-space-sun.png',
    prompt: `A warm radiant golden-orange smiling sun beaming cheerful golden light rays across a deep sky-blue cosmic background. ${STYLE_SPACE}`,
  },
  {
    file: 'mem-space-star.png',
    prompt: `A chunky plump glowing golden five-pointed storybook star radiating soft sparkles in deep twilight-purple starry space. ${STYLE_SPACE}`,
  },
  {
    file: 'mem-space-comet.png',
    prompt: `A shimmering icy blue-and-gold comet streaking diagonally with a sparkling rainbow-gold stardust tail across dark starry space. ${STYLE_SPACE}`,
  },
  {
    file: 'mem-space-ufo.png',
    prompt: `A cute friendly mint-and-silver toy flying saucer spaceship with glowing rainbow dome lights hovering in starry purple space. ${STYLE_SPACE}`,
  },
  {
    file: 'mem-space-earth.png',
    prompt: `Planet Earth glowing with bright turquoise oceans, lush emerald continents, and fluffy white swirling clouds in starry navy space. ${STYLE_SPACE}`,
  },
  // Phonics Theme (6 new; star and moon reuse Space images)
  {
    file: 'mem-phonics-cat.png',
    prompt: `An adorable fluffy orange-and-cream smiling kitten sitting neatly with big sparkling eyes and a cute little paw raised. Soft mint-cream backdrop. ${STYLE_PHONICS}`,
  },
  {
    file: 'mem-phonics-dog.png',
    prompt: `An adorable happy golden puppy with floppy ears sitting cheerfully with a wagging tail and bright smiling face. Soft sky-blue backdrop. ${STYLE_PHONICS}`,
  },
  {
    file: 'mem-phonics-frog.png',
    prompt: `A cute chubby bright-green smiling frog sitting on a glossy lily pad with a tiny pink water lily. Soft aqua-mint backdrop. ${STYLE_PHONICS}`,
  },
  {
    file: 'mem-phonics-bee.png',
    prompt: `A cute fuzzy plump yellow-and-black bumblebee with sparkling translucent wings hovering happily beside a little daisy. Soft butter-yellow backdrop. ${STYLE_PHONICS}`,
  },
  {
    file: 'mem-phonics-apple.png',
    prompt: `A glossy crisp ruby-red storybook apple with a shiny dew drop, brown stem, and two bright green leaves. Soft cream-peach backdrop. ${STYLE_PHONICS}`,
  },
  {
    file: 'mem-phonics-fish.png',
    prompt: `A cheerful bright orange-and-white clownfish swimming gracefully with tiny sparkling bubbles around it. Soft turquoise-blue backdrop. ${STYLE_PHONICS}`,
  },
]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function saveAs512Png(tempPath, outPath) {
  const safeTmp = tempPath.replace(/'/g, "''")
  const safeOut = outPath.replace(/'/g, "''")
  const psScript = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${safeTmp}')
$bmp = New-Object System.Drawing.Bitmap 512, 512
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.DrawImage($src, 0, 0, 512, 512)
$g.Dispose()
$src.Dispose()
$bmp.Save('${safeOut}', [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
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

    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 5000) {
      console.log(`[skip] ${item.file} already exists`)
      continue
    }

    console.log(`[gen ${i + 1}/${TARGET_IMAGES.length}] ${item.file}...`)
    const result = await generateOneImage(item.prompt)

    const ext = result.mimeType === 'image/png' ? '.png' : result.mimeType === 'image/webp' ? '.webp' : '.jpg'
    const tempPath = path.join(OUT_DIR, `.__tmp_${item.file}${ext}`)
    fs.writeFileSync(tempPath, result.buffer)
    try {
      saveAs512Png(tempPath, outPath)
    } finally {
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath)
    }

    const size = fs.statSync(outPath).size
    console.log(`  [ok] ${item.file} (${size} bytes, 512x512 via ${result.model})`)

    if (i < TARGET_IMAGES.length - 1) {
      await sleep(1200)
    }
  }
}

main().catch((err) => {
  console.error('Generation failed:', err.message)
  process.exit(1)
})
