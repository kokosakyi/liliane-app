// Generate realistic Pixar-style 3D characters, mascot, host, trophy, and panoramic stage backdrops
// using Google Nano Banana 3 (gemini-nano-banana-3) via the Interactions API (v1beta).
// Usage:
//   npm run generate:spell-jam-assets
//   node scripts/generate-spell-jam-assets.mjs --force
//   node scripts/generate-spell-jam-assets.mjs --only=char-maya.png,mascot-buzzby.png

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.resolve(__dirname, '../public/assets/spell-jam')
const ENV_LOCAL_PATH = path.resolve(__dirname, '../.env.local')

function loadEnvLocalKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY
  if (!fs.existsSync(ENV_LOCAL_PATH)) return ''
  const raw = fs.readFileSync(ENV_LOCAL_PATH, 'utf8')
  const match = raw.match(/^GEMINI_API_KEY=(.+)$/m)
  return match ? match[1].trim().replace(/^["']|["']$/g, '') : ''
}

const API_KEY = loadEnvLocalKey()
const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-3'
const FORCE = process.argv.includes('--force')
const onlyArg = process.argv.find((a) => a.startsWith('--only='))
const ONLY_SET = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',').map((s) => s.trim())) : null

if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY environment variable or .env.local entry.')
  process.exit(1)
}

const CHARACTER_STYLE_SUFFIX =
  'Full-body front-facing standing pose from head to shoes with generous margin around the character, centered symmetrically, looking straight at the camera with a big warm joyful smile. High-end Pixar and DreamWorks feature-film 3D CGI render with realistic subsurface skin scattering, finely rendered hair strands, tactile woven clothing textures, sculpted realistic sneakers, crisp expressive glossy eyes, soft rim lighting. Isolated character cutout with crisp edges, zero drop shadow, zero floor plane, zero text, zero watermark.'

const ASSETS = [
  {
    file: 'char-maya.png',
    transparent: true,
    aspectRatio: '3:4',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `A cute 6-year-old girl spelling bee contestant with warm light peach skin, dark brown hair styled in bouncy twin pigtails fastened with glowing golden star hair clips, wearing a cozy hot-pink and sunny-yellow varsity jacket over a white tee, blue denim jeans, and pink sneakers with white soles. ${CHARACTER_STYLE_SUFFIX}`,
  },
  {
    file: 'char-leo.png',
    transparent: true,
    aspectRatio: '3:4',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `A friendly 7-year-old boy spelling bee contestant with warm tan skin, tousled spiky dark brown hair, stylish sunny-yellow round glasses, wearing a royal-blue hoodie with cute embroidered rocket and planet patches, dark navy joggers, and blue sneakers with white soles. ${CHARACTER_STYLE_SUFFIX}`,
  },
  {
    file: 'char-zara.png',
    transparent: true,
    aspectRatio: '3:4',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `A confident cheerful 7-year-old Black girl spelling bee contestant with rich brown skin, sculpted braided double buns decorated with gleaming gold hair beads, wearing a royal-purple knit sweater vest with a golden star emblem over a crisp white collared shirt, pleated skirt, and purple sneakers with white soles. ${CHARACTER_STYLE_SUFFIX}`,
  },
  {
    file: 'char-finn.png',
    transparent: true,
    aspectRatio: '3:4',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `An adventurous 6-year-old boy spelling bee contestant with fair peachy skin and light freckles, curly auburn-red hair peeking out from under a bright red baseball cap, wearing an emerald-green dinosaur hoodie with cute tiny yellow fabric spikes on the hood, khaki cargo shorts, and green sneakers with white soles. ${CHARACTER_STYLE_SUFFIX}`,
  },
  {
    file: 'char-hana.png',
    transparent: true,
    aspectRatio: '3:4',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `A sweet creative 6-year-old East Asian girl spelling bee contestant with sleek dark bob hair wearing a cheerful sunny-yellow bow headband, dressed in a cozy coral-pink knit cardigan over a cream blouse, pleated skirt with a cute tiny heart button, white socks, and rosy-pink sneakers. ${CHARACTER_STYLE_SUFFIX}`,
  },
  {
    file: 'char-mateo.png',
    transparent: true,
    aspectRatio: '3:4',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `A cheerful musical 7-year-old Hispanic boy spelling bee contestant with warm olive-tan skin, wavy dark brown hair, wearing a warm amber-gold knit cardigan over a cream collared shirt with a crisp crimson bow tie, dark trousers, and amber-orange sneakers with white soles. ${CHARACTER_STYLE_SUFFIX}`,
  },
  {
    file: 'host-barnaby.png',
    transparent: true,
    aspectRatio: '3:4',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `A dapper, warm, charismatic elderly male spelling bee game-show host in his late 60s, full-body front-facing standing pose with generous margin, silver-white styled pompadour hair, neat fluffy silver mustache, gleaming gold-rimmed round spectacles, wearing a tailored royal-blue velvet tuxedo jacket with metallic gold satin lapels, crisp white pleated shirt, oversized crimson silk bow tie, dark tuxedo trousers, glossy black dress shoes with subtle gold trim. Holding a classic gleaming retro chrome microphone in his right hand and tucking a thick embossed red hardcover dictionary under his left arm. High-end Pixar feature-film 3D CGI render with realistic subsurface skin, velvet fabric sheen, detailed hair strands, joyful welcoming smile. Isolated character cutout with crisp edges, zero drop shadow, zero floor plane, zero text, zero watermark.`,
  },
  {
    file: 'mascot-buzzby.png',
    transparent: true,
    aspectRatio: '1:1',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `An adorable ultra-detailed fluffy golden bumblebee mascot character in Pixar 3D CGI style, plump fuzzy golden-yellow and deep espresso-brown striped body, big glossy expressive dark eyes with sparkling highlights, sweet rosy cheeks, cheerful little smile, cute curved antennae with glowing golden bobble tips, wearing a tiny ornate gleaming golden scholar crown tilted playfully on its head, delicate translucent iridescent gossamer wings spread slightly in mid-hover. Centered with generous margin, isolated object cutout with crisp edges, zero drop shadow, zero text, zero watermark.`,
  },
  {
    file: 'prop-trophy.png',
    transparent: true,
    aspectRatio: '1:1',
    imageSize: '2K',
    mimeType: 'image/png',
    prompt: `A gleaming sculpted championship Spelling Bee golden trophy cup, Pixar feature-film 3D CGI render, ornate polished 24k gold goblet with delicate curved handles, subtle embossed golden bumblebee crest on the front bowl, tiered dark mahogany and brushed brass base, crisp studio specular reflections and soft rim highlights. Centered with generous margin, isolated object cutout with crisp edges, zero drop shadow, zero text, zero watermark.`,
  },
  {
    file: 'backdrop-studio.jpg',
    transparent: false,
    aspectRatio: '16:9',
    imageSize: '2K',
    mimeType: 'image/jpeg',
    prompt: `Cinematic wide panoramic interior background vista of a glamorous kids TV spelling bee game-show arena dome ("Starlight Studio"), deep twilight royal indigo and violet architecture, sweeping curved glowing neon cyan and magenta light arches, dramatic soft volumetric concert spotlight beams curving upward into a starry ceiling, subtle warm golden bokeh star particles drifting in the far distance, polished tiered stadium balconies in soft depth-of-field bokeh. Completely empty open dark-blue center mid-ground area so 3D foreground characters and a central stage screen can sit cleanly in front. High-end Pixar 3D animation environment art, rich lighting, zero characters, zero text, zero logos, zero watermark.`,
  },
  {
    file: 'backdrop-treehouse.jpg',
    transparent: false,
    aspectRatio: '16:9',
    imageSize: '2K',
    mimeType: 'image/jpeg',
    prompt: `Cinematic wide panoramic sunlit Pixar-style magical storybook oak treehouse forest vista, golden morning sunbeams filtering softly through lush layered emerald-green oak canopies on the left and right edges, warm clear sky-blue sky with soft fluffy sunlit cumulus clouds across the center, gentle distant rolling emerald hills and tiny wildflowers below, cozy twinkling warm amber fairy lights strung along far tree branches. Airy open composition in the center mid-ground so a 3D treehouse deck and characters fit cleanly in front. High-end animated feature-film environment painting, zero characters, zero text, zero logos, zero watermark.`,
  },
  {
    file: 'backdrop-auditorium.jpg',
    transparent: false,
    aspectRatio: '16:9',
    imageSize: '2K',
    mimeType: 'image/jpeg',
    prompt: `Cinematic wide panoramic interior background of a grand warm Broadway-style Spelling Bee theater auditorium, sumptuous pleated crimson-red velvet curtains draped along the far left and right arches with thick braided gold tie-backs, ornate curved gilded gold theater balconies glowing softly in the distance, warm crystal chandelier bokeh overhead, deep rich burgundy-velvet ambience with golden rim lighting. Clean open darker center backdrop so a 3D oak stage and marquee board pop cleanly in front. Pixar 3D animated film environment art, zero characters, zero text, zero logos, zero watermark.`,
  },
  {
    file: 'portal-banner.jpg',
    transparent: false,
    aspectRatio: '16:9',
    imageSize: '2K',
    mimeType: 'image/jpeg',
    prompt: `Vibrant joyful Pixar 3D rendered banner illustration for a magical kids spelling game show stage: glowing circular Starlight Studio stage with sweeping neon cyan, royal purple, and golden spotlights, floating glossy golden wooden A, B, C letter cubes trailing golden sparkles, an adorable tiny golden bee crown glowing softly in the upper corner, confetti sparkles in the air. Warm inviting kid-friendly colors, cinematic depth of field, high-end 3D CGI render, zero paragraphs of text, zero watermarks.`,
  },
]

function extractImageBase64(data) {
  const steps = data?.steps || []
  for (const step of steps) {
    for (const c of step?.content || []) {
      if (c?.type === 'image' && c?.data) return c.data
    }
  }
  const outputs = data?.outputs || []
  for (const item of outputs) {
    if (item?.type === 'image' && item?.data) return item.data
    if (Array.isArray(item?.content)) {
      for (const c of item.content) {
        if (c?.type === 'image' && c?.data) return c.data
      }
    }
  }
  return null
}

async function generateAsset(asset) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 300_000)
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'x-goog-api-key': API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        input: asset.prompt,
        response_modalities: ['text', 'image'],
        generation_config: {
          thinking_level: 'medium',
        },
        response_format: {
          type: 'image',
          background: asset.transparent ? 'transparent' : 'opaque',
          mime_type: asset.mimeType,
          aspect_ratio: asset.aspectRatio,
          image_size: asset.imageSize,
        },
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`HTTP ${res.status}: ${errText.slice(0, 320)}`)
    }

    const json = await res.json()
    const b64 = extractImageBase64(json)
    if (!b64) {
      throw new Error(`No image returned. Keys: ${Object.keys(json || {}).join(', ')}`)
    }
    return Buffer.from(b64, 'base64')
  } finally {
    clearTimeout(timer)
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  const targets = ONLY_SET ? ASSETS.filter((a) => ONLY_SET.has(a.file)) : ASSETS
  console.log(`Generating ${targets.length} Nano Banana 3 assets using ${MODEL}...`)

  let ok = 0
  let skipped = 0
  let failed = 0

  for (const asset of targets) {
    const outPath = path.join(OUT_DIR, asset.file)
    if (!FORCE && fs.existsSync(outPath) && fs.statSync(outPath).size > 10_000) {
      skipped++
      continue
    }

    process.stdout.write(`  -> ${asset.file} (${asset.aspectRatio}, ${asset.transparent ? 'transparent RGBA' : 'opaque'})... `)
    try {
      const buf = await generateAsset(asset)
      fs.writeFileSync(outPath, buf)
      ok++
      console.log(`ok (${(buf.length / 1024).toFixed(1)} KB)`)
    } catch (err) {
      failed++
      console.error(`FAILED: ${err.message}`)
    }
  }

  console.log(`Summary: generated=${ok}, skipped=${skipped}, failed=${failed}, outDir=${OUT_DIR}`)
  if (failed > 0) process.exitCode = 1
}

main().catch((err) => {
  console.error('Fatal:', err)
  process.exit(1)
})
