import { AgeLevel, DictionaryLookupResult, WordEntry } from '../types/game';

const CACHE_KEY = 'spelljam_dict_cache_v1';
const memoryCache = new Map<string, DictionaryLookupResult>();

let cacheLoaded = false;
function loadCache(): void {
  if (cacheLoaded) return;
  cacheLoaded = true;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const obj = JSON.parse(raw) as Record<string, DictionaryLookupResult>;
    Object.entries(obj).forEach(([k, v]) => memoryCache.set(k, v));
  } catch {
    // ignore storage errors
  }
}

function persistCache(): void {
  try {
    const entries = Array.from(memoryCache.entries()).slice(-120);
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore storage quota errors
  }
}

interface RawFreeDictEntry {
  word?: string;
  phonetic?: string;
  origin?: string;
  phonetics?: Array<{ text?: string; audio?: string }>;
  meanings?: Array<{
    partOfSpeech?: string;
    definitions?: Array<{
      definition?: string;
      example?: string;
    }>;
  }>;
}

export async function lookupDictionary(rawWord: string): Promise<DictionaryLookupResult | null> {
  const clean = rawWord.trim().toLowerCase().replace(/[^a-z-]/g, '');
  if (!clean) return null;

  loadCache();
  const cached = memoryCache.get(clean);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);
    if (!res.ok) return null;

    const json = (await res.json()) as RawFreeDictEntry[];
    const first = json?.[0];
    if (!first) return null;

    const phonetics = first.phonetics || [];
    const usAudio = phonetics.find((p) => p.audio && /-us\.mp3$/i.test(p.audio))?.audio;
    const anyAudio = phonetics.find((p) => p.audio && p.audio.length > 0)?.audio;
    const rawAudio = usAudio || anyAudio;
    const audioUrl = rawAudio
      ? rawAudio.startsWith('//')
        ? `https:${rawAudio}`
        : rawAudio
      : undefined;

    const phonetic =
      first.phonetic || phonetics.find((p) => p.text && p.text.length > 0)?.text || '';

    const meaning = first.meanings?.find((m) => m.partOfSpeech === 'noun') || first.meanings?.[0];
    const partOfSpeech = meaning?.partOfSpeech || 'word';
    // Prefer the primary everyday definition (definitions[0]) so common words like
    // "butterfly" don't jump to obscure medical/idiom senses just because they have an example.
    const primaryDef = meaning?.definitions?.[0];
    const fallbackExample =
      primaryDef?.example ||
      meaning?.definitions?.find((d) => d.example && d.example.length > 10 && d.example.length < 110)?.example ||
      `Can you spell the word ${clean}?`;

    const result: DictionaryLookupResult = {
      word: clean,
      phonetic,
      partOfSpeech,
      definition: primaryDef?.definition || `A cool ${partOfSpeech} to spell!`,
      example: fallbackExample,
      audioUrl,
      origin: first.origin || undefined,
    };

    memoryCache.set(clean, result);
    persistCache();
    return result;
  } catch {
    return null;
  }
}

export function generatePhonicDecoys(word: string): [string, string, string] {
  const lower = word.toLowerCase();
  const candidates = new Set<string>();

  const swaps: Array<[RegExp, string]> = [
    [/ie/, 'ei'],
    [/ei/, 'ie'],
    [/ee/, 'ea'],
    [/ea/, 'ee'],
    [/ph/, 'f'],
    [/ck/, 'k'],
    [/oo/, 'ou'],
    [/ai/, 'ay'],
    [/oa/, 'oe'],
    [/sh/, 'ch'],
    [/ch/, 'sh'],
    [/tion/, 'shun'],
    [/qu/, 'kw'],
    [/c([eiy])/, 's$1'],
    [/([aeiou])([bcdfghjklmnpqrstvwxyz])$/, '$1$2$2'],
    [/([bcdfghjklmnpqrstvwxyz])\1/, '$1'],
    [/a/, 'e'],
    [/e/, 'i'],
    [/i/, 'e'],
    [/o/, 'u'],
    [/u/, 'o'],
    [/c/, 'k'],
    [/s/, 'z'],
  ];

  for (const [pattern, replacement] of swaps) {
    if (pattern.test(lower)) {
      const decoy = lower.replace(pattern, replacement);
      if (decoy !== lower && decoy.length >= 2) {
        candidates.add(decoy);
      }
    }
    if (candidates.size >= 3) break;
  }

  // Fallback simple letter swap/omission
  if (lower.length >= 3 && candidates.size < 3) {
    const arr = lower.split('');
    const idx = Math.floor(lower.length / 2);
    [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
    const swapped = arr.join('');
    if (swapped !== lower) candidates.add(swapped);
  }
  const suffixes = ['e', 's', 'y', 'a'];
  let sIdx = 0;
  while (candidates.size < 3) {
    const attempt = `${lower}${suffixes[sIdx % suffixes.length]}`;
    if (attempt !== lower) candidates.add(attempt);
    sIdx++;
  }

  const list = Array.from(candidates).slice(0, 3);
  return [list[0], list[1], list[2]];
}

export function buildPhonicsChunks(word: string): string {
  const lower = word.toLowerCase();
  if (lower.length <= 4) return lower.split('').join('-');
  const parts = lower.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]+(?![aeiouy]))?/g);
  if (!parts || parts.length <= 1) return lower.split('').join('-');
  // Ensure no trailing consonants are ever dropped by the regex
  const joined = parts.join('');
  if (joined.length < lower.length) {
    parts[parts.length - 1] += lower.slice(joined.length);
  }
  return parts.join('-');
}

export async function lookupCustomWord(
  rawWord: string,
  ageLevel: AgeLevel = 1
): Promise<WordEntry | null> {
  const clean = rawWord.trim().toLowerCase().replace(/[^a-z]/g, '');
  if (clean.length < 2) return null;

  const info = await lookupDictionary(clean);
  if (!info) return null;

  return {
    word: clean,
    ageLevel,
    category: 'Custom',
    emoji: '✨',
    phonics: buildPhonicsChunks(clean),
    kidDefinition: info.definition,
    sentence: info.example,
    origin: info.origin ? info.origin.slice(0, 60) : 'Dictionary API',
    trickyDecoys: generatePhonicDecoys(clean),
    isCustom: true,
    audioUrl: info.audioUrl,
  };
}

const TOPIC_EMOJIS: Record<string, string> = {
  space: '🚀',
  ocean: '🐳',
  dinosaurs: '🦕',
  music: '🎵',
  animals: '🦊',
  magic: '🪄',
  food: '🍓',
  nature: '🌿',
  sports: '⚽',
};

export async function fetchBonusThemedWords(
  topic: string,
  ageLevel: AgeLevel
): Promise<WordEntry[]> {
  const cleanTopic = topic.trim().toLowerCase();
  if (!cleanTopic) return [];

  const minLen = ageLevel <= 1 ? 3 : ageLevel === 2 ? 4 : 5;
  const maxLen = ageLevel <= 1 ? 5 : ageLevel === 2 ? 6 : ageLevel === 3 ? 7 : ageLevel === 4 ? 8 : 11;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://api.datamuse.com/words?ml=${encodeURIComponent(cleanTopic)}&max=24`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);
    if (!res.ok) return [];

    const raw = (await res.json()) as Array<{ word: string; score?: number }>;
    const filtered = raw
      .map((r) => r.word.toLowerCase())
      .filter((w) => /^[a-z]+$/.test(w) && w.length >= minLen && w.length <= maxLen)
      .slice(0, 6);

    const results: WordEntry[] = [];
    for (const w of filtered) {
      const info = await lookupDictionary(w);
      if (info) {
        results.push({
          word: w,
          ageLevel,
          category: cleanTopic.charAt(0).toUpperCase() + cleanTopic.slice(1),
          emoji: TOPIC_EMOJIS[cleanTopic] || '📚',
          phonics: buildPhonicsChunks(w),
          kidDefinition: info.definition,
          sentence: info.example,
          origin: info.origin ? info.origin.slice(0, 60) : 'Themed Bonus Pack',
          trickyDecoys: generatePhonicDecoys(w),
          isCustom: true,
          audioUrl: info.audioUrl,
        });
      }
      if (results.length >= 4) break;
    }
    return results;
  } catch {
    return [];
  }
}
