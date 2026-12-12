// Unified CPA 3-Stage Lesson Generators (Phases 1–5)
// + Phase Spiral Checkpoints (1–5) & Daily Brain Spark Warm-Up

import { generateSmartMathChoices, randomInt, shuffle } from '../randomEngine.js'
import { ALL_PHASE_1_LESSONS, ALL_UNIT_LESSONS } from './curriculumMap.js'
import { generatePhase2Lesson } from './phase2Generators.js'
import { generatePhase3Lesson } from './phase3Generators.js'
import { generatePhase4Lesson } from './phase4Generators.js'
import { generatePhase5Lesson } from './phase5Generators.js'

const NUMBER_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five',
  'six', 'seven', 'eight', 'nine', 'ten',
]

const ITEMS = [
  { emoji: '🍎', name: 'apples' },
  { emoji: '⭐', name: 'stars' },
  { emoji: '🦋', name: 'butterflies' },
  { emoji: '🐧', name: 'penguins' },
  { emoji: '🍓', name: 'strawberries' },
  { emoji: '🐸', name: 'frogs' },
  { emoji: '🎈', name: 'balloons' },
  { emoji: '🍪', name: 'cookies' },
]

function pickItem() {
  return ITEMS[randomInt(0, ITEMS.length - 1)]
}

function makeWordChoices(correctWord) {
  const set = new Set([correctWord])
  const idx = NUMBER_WORDS.indexOf(correctWord)
  const neighbors = [idx - 1, idx + 1, idx - 2, idx + 2]
  for (const n of neighbors) {
    if (set.size >= 4) break
    if (n >= 0 && n <= 10) set.add(NUMBER_WORDS[n])
  }
  while (set.size < 4) {
    set.add(NUMBER_WORDS[randomInt(0, 10)])
  }
  return shuffle([...set])
}

function pickDistinctNumbers(count, min, max, exclude = []) {
  const pool = []
  for (let n = min; n <= max; n++) {
    if (!exclude.includes(n)) pool.push(n)
  }
  return shuffle(pool).slice(0, count)
}

function pickDistinctPairs(count, generatorFn) {
  const seen = new Set()
  const results = []
  let guard = 0
  while (results.length < count && guard < 80) {
    guard++
    const item = generatorFn()
    const key = item.sig
    if (!seen.has(key)) {
      seen.add(key)
      results.push(item)
    }
  }
  return results
}

function buildQuestionForPhase1(lessonId, stage, idx, seedVal) {
  const item = pickItem()

  switch (lessonId) {
    // ── UNIT 1: NUMBERS 0 TO 10 & PATTERNS ──────────────────────────────
    case 'mb-u1-l1': {
      const target = seedVal
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'count-ten-frame',
          inputMode: 'discover-ten-frame',
          targetCount: target,
          emoji: item.emoji,
          prompt: `Tap the ten-frame slots to build ${target} ${item.name}! Notice how the top row holds 5.`,
          spokenPrompt: `Let's build ${target} ${item.name} on the ten-frame! Tap the squares to place ${target} tokens.`,
          hintText: 'Fill the top row of 5 first, then keep going on the bottom row!',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'count-ten-frame',
        alwaysShowVisual: true,
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: 'How many tokens are in the ten-frame?',
        spokenPrompt: 'Look at the ten-frame! How many tokens are there?',
        hintText: 'The top row has 5! Count on from 5 if the top row is full.',
        answer: target,
        choices: generateSmartMathChoices(target, { min: 0, max: 10 }),
        visual: { kind: 'ten-frame', mode: 'display', filledA: target, emoji: item.emoji },
      }
    }

    case 'mb-u1-l2': {
      const target = seedVal
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'count-words-10',
          inputMode: 'discover-ten-frame',
          targetCount: target,
          emoji: item.emoji,
          prompt: `Build "${NUMBER_WORDS[target]}" (${target}) on the ten-frame!`,
          spokenPrompt: `Can you place ${NUMBER_WORDS[target]}, which is ${target} ${item.name}, on the ten-frame?`,
          hintText: `Tap ${target} squares one by one and count aloud!`,
        }
      }
      const askWord = idx % 2 === 1
      if (askWord) {
        const word = NUMBER_WORDS[target]
        return {
          id: `${lessonId}-${stage}-${idx}`,
          stage,
          skillTag: 'count-words-10',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: `Which number word matches ${target} ${item.emoji}?`,
          spokenPrompt: `Count the ${item.name}. Which word matches ${target}?`,
          hintText: `Count carefully from 1 up to ${target}.`,
          answer: word,
          choices: makeWordChoices(word),
          visual: { kind: 'dot-count', count: target, emoji: item.emoji },
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'count-words-10',
        alwaysShowVisual: true,
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `How many ${item.name} do you see? ("${NUMBER_WORDS[target]}")`,
        spokenPrompt: `Count the ${item.name}! Which number shows ${NUMBER_WORDS[target]}?`,
        hintText: 'Touch and count each picture one by one!',
        answer: target,
        choices: generateSmartMathChoices(target, { min: 0, max: 10 }),
        visual: { kind: 'dot-count', count: target, emoji: item.emoji },
      }
    }

    case 'mb-u1-l3': {
      const { a, b } = seedVal
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'compare-10',
          inputMode: 'choice',
          prompt: `Look at the matching lines! Does the top row (${a} 🐸) have MORE, FEWER, or the SAME as the bottom row (${b} 🪷)?`,
          spokenPrompt: `Match each frog to a lily pad! Does the top row have more, fewer, or the same?`,
          hintText: 'Any leftover items sticking out at the end show which row has MORE!',
          answer: a > b ? 'More' : a < b ? 'Fewer' : 'Same',
          choices: ['More', 'Fewer', 'Same'],
          visual: { kind: 'compare-groups', a, b, emojiA: '🐸', emojiB: '🪷', labelA: 'Frogs', labelB: 'Lily Pads' },
        }
      }
      if (stage === 'practice') {
        const ans = a > b ? 'More' : a < b ? 'Fewer' : 'Same'
        return {
          id: `${lessonId}-${stage}-${idx}`,
          stage,
          skillTag: 'compare-10',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: `Row A has ${a} ${item.emoji}. Row B has ${b} ⭐. Row A has ___ than Row B.`,
          spokenPrompt: `Row A has ${a} and Row B has ${b}. Does Row A have more, fewer, or the same?`,
          hintText: 'Line them up 1-to-1! Bigger number means More.',
          answer: ans,
          choices: ['More', 'Fewer', 'Same'],
          visual: { kind: 'compare-groups', a, b, emojiA: item.emoji, emojiB: '⭐', labelA: 'Row A', labelB: 'Row B' },
        }
      }
      const askGreater = idx % 2 === 0
      const target = askGreater ? Math.max(a, b) : Math.min(a, b)
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'compare-10',
        inputMode: 'choice',
        prompt: askGreater
          ? `Which number is GREATER: ${a} or ${b}?`
          : `Which number is LESS: ${a} or ${b}?`,
        spokenPrompt: askGreater
          ? `Which number is greater, ${a} or ${b}?`
          : `Which number is less, ${a} or ${b}?`,
        hintText: 'Picture both numbers on a ten-frame—the fuller frame is greater!',
        answer: target,
        choices: shuffle([a, b]),
        visual: { kind: 'compare-groups', a, b, emojiA: item.emoji, emojiB: '⭐', labelA: String(a), labelB: String(b) },
      }
    }

    case 'mb-u1-l4': {
      const { start, dir, missingIdx } = seedVal
      const seq = [0, 1, 2, 3, 4].map((offset) => start + dir * offset)
      const answer = seq[missingIdx]
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'patterns-10',
          inputMode: 'discover-hop',
          stripMode: 'hop-add',
          startNum: 3,
          hopCount: 2,
          prompt: 'Hop forward +1, +1 from 3 on the number path to see how numbers grow by 1!',
          spokenPrompt: 'Tap to hop the frog forward one step at a time from 3!',
          hintText: 'Tap the glowing next lily pad to hop +1!',
        }
      }
      const promptSeq = seq.map((n, i) => (i === missingIdx ? '?' : n)).join(', ')
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'patterns-10',
        alwaysShowVisual: true,
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `What number goes in the ? spot:  ${promptSeq}`,
        spokenPrompt: `Look at the pattern: ${seq.map((n, i) => (i === missingIdx ? 'blank' : n)).join(', ')}. What number goes in the blank?`,
        hintText: dir > 0 ? 'Each step goes UP by 1 (+1)!' : 'Each step counts BACK by 1 (−1)!',
        answer,
        choices: generateSmartMathChoices(answer, { min: 0, max: 10 }),
        visual: { kind: 'number-strip', mode: 'pattern', sequence: seq, missingIdx },
      }
    }

    // ── UNIT 2: NUMBER BONDS ────────────────────────────────────────────
    case 'mb-u2-l1': {
      const { whole, partA } = seedVal
      const partB = whole - partA
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'bond-split',
          inputMode: 'discover-bond-slice',
          whole,
          prompt: `Tap between the cubes to slice ${whole} into two parts on Number-Bond Bot!`,
          spokenPrompt: `Meet Number-Bond Bot! Tap between any two cubes to slice ${whole} into two parts!`,
          hintText: 'Tap any scissor gap between the cubes to split them into two arms!',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'bond-split',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `${partA} and ? make ${whole}. What is the missing part?`,
        spokenPrompt: `${partA} and what number make ${whole}?`,
        hintText: `Start with ${whole} cubes and cover ${partA}—how many are left?`,
        answer: partB,
        choices: generateSmartMathChoices(partB, { min: 0, max: whole }),
        visual: { kind: 'bond-robot', mode: 'display', whole, partA, partB: '?', emoji: item.emoji },
      }
    }

    case 'mb-u2-l2': {
      const { whole, partA } = seedVal
      const partB = whole - partA
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'bond-stories',
          inputMode: 'discover-bond-slice',
          whole: 5,
          suggestedSplit: 2,
          prompt: 'There are 5 penguins! Slice the 5-cube train into 2 swimming and 3 resting!',
          spokenPrompt: 'There are 5 penguins! Slice the cube train so 2 are on the left and 3 are on the right!',
          hintText: 'Tap right after the 2nd cube to make 2 and 3!',
        }
      }
      const askWhole = idx === 2 && stage === 'master'
      if (askWhole) {
        return {
          id: `${lessonId}-${stage}-${idx}`,
          stage,
          skillTag: 'bond-stories',
          inputMode: 'numpad',
          prompt: `${partA} ${item.name} are playing and ${partB} are sleeping. How many ${item.name} in ALL?`,
          spokenPrompt: `${partA} ${item.name} are playing and ${partB} are sleeping. How many ${item.name} in all?`,
          hintText: `Put both parts together: ${partA} and ${partB} make the whole!`,
          answer: whole,
          visual: { kind: 'bond-robot', mode: 'display', whole: '?', partA, partB, emoji: item.emoji },
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'bond-stories',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `There are ${whole} ${item.name}. ${partA} are red and the rest are blue. How many are blue?`,
        spokenPrompt: `There are ${whole} ${item.name}. ${partA} are red and the rest are blue. How many are blue?`,
        hintText: `${whole} is the whole, and ${partA} is one part. Find the other part!`,
        answer: partB,
        choices: generateSmartMathChoices(partB, { min: 0, max: whole }),
        visual: { kind: 'bond-robot', mode: 'display', whole, partA, partB: '?', emoji: item.emoji },
      }
    }

    case 'mb-u2-l3': {
      const { whole, partA } = seedVal
      const partB = whole - partA
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'bond-make-9',
          inputMode: 'discover-bond-slice',
          whole: 7,
          prompt: 'Explore 7! Slice the 7-cube train to find your favorite pair that makes 7.',
          spokenPrompt: 'Let’s explore ways to make 7! Slice the 7 cubes into two colorful parts.',
          hintText: 'Tap any gap between the 7 cubes!',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'bond-make-9',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `Make ${whole}! ${partA} and ? make ${whole}.`,
        spokenPrompt: `${partA} and what number make ${whole}?`,
        hintText: `Count up from ${partA} to ${whole} on your fingers or the cubes!`,
        answer: partB,
        choices: generateSmartMathChoices(partB, { min: 0, max: whole }),
        visual: { kind: 'bond-robot', mode: 'display', whole, partA, partB: '?', emoji: item.emoji },
      }
    }

    case 'mb-u2-l4': {
      const partA = seedVal
      const partB = 10 - partA
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'bond-make-10',
          inputMode: 'discover-ten-frame',
          targetCount: 10,
          prefillCount: 6,
          emoji: '⭐',
          prompt: 'You have 6 stars in the ten-frame. Tap the empty squares to fill up to 10!',
          spokenPrompt: 'You have 6 stars in the ten-frame! Tap the empty squares to see how many more make 10!',
          hintText: 'Fill the 4 empty squares to complete the 10-frame!',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'bond-make-10',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `Partner of 10:  ${partA} + ? = 10`,
        spokenPrompt: `${partA} plus what number equals 10?`,
        hintText: `Look at the empty squares in the 10-frame! ${partA} and ${partB} make 10.`,
        answer: partB,
        choices: generateSmartMathChoices(partB, { min: 0, max: 10 }),
        visual: {
          kind: 'ten-frame',
          mode: 'display',
          filledA: partA,
          filledB: partB,
          showMissingQuestion: true,
          emoji: '⭐',
        },
      }
    }

    // ── UNIT 3: ADDITION WITHIN 10 ──────────────────────────────────────
    case 'mb-u3-l1': {
      const { a, b } = seedVal
      const sum = a + b
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'add-stories-10',
          inputMode: 'discover-ten-frame',
          targetCount: 7,
          prefillCount: 4,
          emoji: '🦋',
          prompt: '4 butterflies are flying and 3 join them! Tap 3 more squares to find 4 + 3.',
          spokenPrompt: '4 butterflies are flying and 3 more join them! Tap 3 empty squares to put them together!',
          hintText: 'Add 3 more butterflies into the ten-frame to see 7!',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'add-stories-10',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `${a} ${item.name} are playing. ${b} more join them.  ${a} + ${b} = ?`,
        spokenPrompt: `${a} ${item.name} are playing and ${b} more join them. What is ${a} plus ${b}?`,
        hintText: `Put the two parts ${a} and ${b} together on the ten-frame!`,
        answer: sum,
        choices: generateSmartMathChoices(sum, { min: 1, max: 10, operation: 'addition', a, b }),
        visual: { kind: 'ten-frame', mode: 'display', filledA: a, filledB: b, emoji: item.emoji },
      }
    }

    case 'mb-u3-l2': {
      const { big, small } = seedVal
      const sum = big + small
      const showFlipped = idx % 2 === 1
      const left = showFlipped ? small : big
      const right = showFlipped ? big : small
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'add-count-on',
          inputMode: 'discover-hop',
          stripMode: 'hop-add',
          startNum: 6,
          hopCount: 2,
          prompt: 'To solve 2 + 6 fast, start at the BIGGER number 6 and hop forward 2 steps!',
          spokenPrompt: 'Smart frog trick! To add 2 plus 6, start at the bigger number 6 and hop forward 2 steps!',
          hintText: 'Tap the frog’s next lily pad twice: 7, then 8!',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'add-count-on',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `Start at ${big} and count on ${small}:  ${left} + ${right} = ?`,
        spokenPrompt: `What is ${left} plus ${right}? Start at the bigger number ${big} and count on ${small}!`,
        hintText: `Put ${big} in your head and hop forward ${small} steps!`,
        answer: sum,
        choices: generateSmartMathChoices(sum, { min: 2, max: 10, operation: 'addition', a: left, b: right }),
        visual: { kind: 'number-strip', mode: 'hop-add', startNum: big, hopCount: small },
      }
    }

    case 'mb-u3-l3': {
      const { a, b } = seedVal
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'add-turnaround',
          inputMode: 'discover-bond-slice',
          whole: 7,
          suggestedSplit: 2,
          prompt: '2 + 5 and 5 + 2 are turn-around twins! Slice 7 into 2 and 5 to see both give 7!',
          spokenPrompt: '2 plus 5 and 5 plus 2 are turn-around twins! Slice 7 into 2 and 5 to see they make the same whole!',
          hintText: 'Tap after 2 cubes (or 5 cubes) to see both parts make 7!',
        }
      }
      if (b === 0) {
        return {
          id: `${lessonId}-${stage}-${idx}`,
          stage,
          skillTag: 'add-turnaround',
          inputMode: stage === 'practice' ? 'choice' : 'numpad',
          prompt: `Adding Zero:  ${a} + 0 = ?`,
          spokenPrompt: `What is ${a} plus zero?`,
          hintText: 'Adding zero means nothing new joins, so the number stays the same!',
          answer: a,
          choices: generateSmartMathChoices(a, { min: 0, max: 10 }),
          visual: { kind: 'ten-frame', mode: 'display', filledA: a, filledB: 0, emoji: item.emoji },
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'add-turnaround',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `Turn-Around Twins! If ${a} + ${b} = ${a + b}, then  ${b} + ? = ${a + b}`,
        spokenPrompt: `If ${a} plus ${b} equals ${a + b}, then ${b} plus what number equals ${a + b}?`,
        hintText: 'Turn-around twins use the exact same two parts!',
        answer: a,
        choices: generateSmartMathChoices(a, { min: 0, max: 10 }),
        visual: { kind: 'bond-robot', mode: 'display', whole: a + b, partA: b, partB: '?', emoji: item.emoji },
      }
    }

    case 'mb-u3-l4': {
      const { a, b } = seedVal
      const sum = a + b
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'add-missing',
          inputMode: 'discover-ten-frame',
          targetCount: 8,
          prefillCount: 5,
          emoji: '🍪',
          prompt: 'Mystery Addend: ? + 5 = 8. You have 5 cookies—tap squares until you reach 8!',
          spokenPrompt: 'What number plus 5 equals 8? Tap empty squares until there are 8 cookies!',
          hintText: 'Count how many new squares you tapped to reach 8!',
        }
      }
      const missingFirst = idx % 2 === 0
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'add-missing',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: missingFirst ? `? + ${b} = ${sum}` : `${a} + ? = ${sum}`,
        spokenPrompt: missingFirst
          ? `What number plus ${b} equals ${sum}?`
          : `${a} plus what number equals ${sum}?`,
        hintText: `${sum} is the whole, and one part is ${missingFirst ? b : a}. Find the other part!`,
        answer: missingFirst ? a : b,
        choices: generateSmartMathChoices(missingFirst ? a : b, { min: 0, max: sum }),
        visual: {
          kind: 'bond-robot',
          mode: 'display',
          whole: sum,
          partA: missingFirst ? b : a,
          partB: '?',
          emoji: item.emoji,
        },
      }
    }

    // ── UNIT 4: SUBTRACTION & FACT FAMILIES ─────────────────────────────
    case 'mb-u4-l1': {
      const { total, take } = seedVal
      const left = total - take
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'sub-stories-10',
          inputMode: 'discover-ten-frame',
          tenFrameMode: 'crossout',
          prefillCount: 8,
          targetPop: 3,
          emoji: '🎈',
          prompt: '8 balloons are floating, and 3 pop! Tap 3 balloons to cross them out and see 8 − 3.',
          spokenPrompt: '8 balloons are floating and 3 pop! Tap 3 balloons to pop them!',
          hintText: 'Tap any 3 balloons to cross them out, then count how many are left!',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'sub-stories-10',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `There are ${total} ${item.name}. ${take} go away.  ${total} − ${take} = ?`,
        spokenPrompt: `There are ${total} ${item.name}, and ${take} go away. What is ${total} minus ${take}?`,
        hintText: `Cross out ${take} from ${total} and count the ones still glowing!`,
        answer: left,
        choices: generateSmartMathChoices(left, { min: 0, max: total, operation: 'subtraction', a: total, b: take }),
        visual: { kind: 'ten-frame', mode: 'crossout-display', total, crossed: take, emoji: item.emoji },
      }
    }

    case 'mb-u4-l2': {
      const { total, take } = seedVal
      const left = total - take
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'sub-count-back',
          inputMode: 'discover-hop',
          stripMode: 'hop-sub-back',
          startNum: 9,
          hopCount: 3,
          prompt: 'To solve 9 − 3, start at 9 and hop BACKWARD 3 steps!',
          spokenPrompt: 'Start at 9 and hop backward 3 steps to subtract 3!',
          hintText: 'Tap the glowing lily pad to the left 3 times: 8, 7, 6!',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'sub-count-back',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `Start at ${total} and count back ${take}:  ${total} − ${take} = ?`,
        spokenPrompt: `What is ${total} minus ${take}? Start at ${total} and count back ${take}!`,
        hintText: `Hop backward ${take} steps from ${total} on the number strip!`,
        answer: left,
        choices: generateSmartMathChoices(left, { min: 0, max: total }),
        visual: { kind: 'number-strip', mode: 'hop-sub-back', startNum: total, hopCount: take },
      }
    }

    case 'mb-u4-l3': {
      const { whole, partA } = seedVal
      const partB = whole - partA
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'sub-from-10',
          inputMode: 'discover-ten-frame',
          tenFrameMode: 'crossout',
          prefillCount: 10,
          targetPop: 4,
          emoji: '⭐',
          prompt: '10 − 4 = ? Tap 4 stars in the full 10-frame and see the partner of 10 left over!',
          spokenPrompt: 'Use partners of 10! Tap 4 stars to take away from 10 and see who is left!',
          hintText: '4 and 6 make 10! Pop 4 stars to leave 6.',
        }
      }
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'sub-from-10',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: `${partA} and ? make ${whole}. So  ${whole} − ${partA} = ?`,
        spokenPrompt: `Use your number bond! What is ${whole} minus ${partA}?`,
        hintText: `Think: ${partA} plus WHAT makes ${whole}?`,
        answer: partB,
        choices: generateSmartMathChoices(partB, { min: 0, max: whole }),
        visual: { kind: 'bond-robot', mode: 'display', whole, partA, partB: '?', emoji: item.emoji },
      }
    }

    case 'mb-u4-l4':
    default: {
      const { partA, partB } = seedVal
      const whole = partA + partB
      if (stage === 'discover') {
        return {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'fact-families-10',
          inputMode: 'discover-fact-family',
          partA: 3,
          partB: 4,
          whole: 7,
          prompt: 'Meet Fact Family Theater! Use 3, 4, and 7 to complete all 4 twin equations!',
          spokenPrompt: 'Welcome to Fact Family Theater! Tap the number chips 3, 4, and 7 to finish all 4 equations!',
          hintText: 'Addition puts the whole (7) after =. Subtraction puts the whole (7) at the front!',
        }
      }
      if (stage === 'master' && idx === 2) {
        return {
          id: `${lessonId}-${stage}-${idx}`,
          stage,
          skillTag: 'fact-families-10',
          inputMode: 'fact-family-fill',
          partA,
          partB,
          whole,
          prompt: `Complete the Fact Family for ${partA}, ${partB}, and ${whole}!`,
          spokenPrompt: `Use ${partA}, ${partB}, and ${whole} to fill in the missing spots in this fact family!`,
          hintText: 'Addition ends with the whole; subtraction starts with the whole!',
          answer: whole,
        }
      }
      const isSub = idx % 2 === 1
      return {
        id: `${lessonId}-${stage}-${idx}`,
        stage,
        skillTag: 'fact-families-10',
        inputMode: stage === 'practice' ? 'choice' : 'numpad',
        prompt: isSub
          ? `Fact Family (${partA}, ${partB}, ${whole}):  ${whole} − ${partA} = ?`
          : `Fact Family (${partA}, ${partB}, ${whole}):  ${partB} + ${partA} = ?`,
        spokenPrompt: isSub
          ? `Using the family ${partA}, ${partB}, and ${whole}, what is ${whole} minus ${partA}?`
          : `Using the family ${partA}, ${partB}, and ${whole}, what is ${partB} plus ${partA}?`,
        hintText: 'Every equation in the family only uses those exact 3 numbers!',
        answer: isSub ? partB : whole,
        choices: generateSmartMathChoices(isSub ? partB : whole, { min: 1, max: 10 }),
        visual: { kind: 'fact-family', partA, partB, whole, highlightOp: isSub ? 'sub' : 'add' },
      }
    }
  }
}

function getSeedsForPhase1(lessonId) {
  switch (lessonId) {
    case 'mb-u1-l1':
      return { discover: 7, items: pickDistinctNumbers(6, 1, 10) }
    case 'mb-u1-l2':
      return { discover: 6, items: pickDistinctNumbers(6, 0, 10) }
    case 'mb-u1-l3': {
      const pairs = pickDistinctPairs(6, () => {
        const a = randomInt(2, 9)
        const b = Math.random() < 0.2 ? a : randomInt(2, 9)
        return { a, b, sig: `${a}-${b}` }
      })
      return { discover: { a: 6, b: 4 }, items: pairs }
    }
    case 'mb-u1-l4': {
      const items = pickDistinctPairs(6, () => {
        const dir = Math.random() < 0.6 ? 1 : -1
        const start = dir > 0 ? randomInt(0, 6) : randomInt(4, 10)
        const missingIdx = randomInt(1, 4)
        return { start, dir, missingIdx, sig: `${start}-${dir}-${missingIdx}` }
      })
      return { discover: { start: 3, dir: 1, missingIdx: 4 }, items }
    }
    case 'mb-u2-l1': {
      const items = pickDistinctPairs(6, () => {
        const whole = randomInt(4, 9)
        const partA = randomInt(1, whole - 1)
        return { whole, partA, sig: `${whole}-${partA}` }
      })
      return { discover: { whole: 6, partA: 2 }, items }
    }
    case 'mb-u2-l2': {
      const items = pickDistinctPairs(6, () => {
        const whole = randomInt(5, 10)
        const partA = randomInt(1, whole - 1)
        return { whole, partA, sig: `${whole}-${partA}` }
      })
      return { discover: { whole: 5, partA: 2 }, items }
    }
    case 'mb-u2-l3': {
      const items = pickDistinctPairs(6, () => {
        const whole = randomInt(5, 9)
        const partA = randomInt(1, whole - 1)
        return { whole, partA, sig: `${whole}-${partA}` }
      })
      return { discover: { whole: 7, partA: 3 }, items }
    }
    case 'mb-u2-l4':
      return { discover: 6, items: pickDistinctNumbers(6, 1, 9) }
    case 'mb-u3-l1': {
      const items = pickDistinctPairs(6, () => {
        const a = randomInt(2, 7)
        const b = randomInt(1, 10 - a)
        return { a, b, sig: `${a}+${b}` }
      })
      return { discover: { a: 4, b: 3 }, items }
    }
    case 'mb-u3-l2': {
      const items = pickDistinctPairs(6, () => {
        const big = randomInt(4, 8)
        const small = randomInt(1, Math.min(3, 10 - big))
        return { big, small, sig: `${big}+${small}` }
      })
      return { discover: { big: 6, small: 2 }, items }
    }
    case 'mb-u3-l3': {
      const items = pickDistinctPairs(6, () => {
        const useZero = Math.random() < 0.25
        if (useZero) {
          const a = randomInt(2, 10)
          return { a, b: 0, sig: `${a}+0` }
        }
        const a = randomInt(1, 6)
        const b = randomInt(1, 10 - a)
        if (a === b) return { a, b: b + 1 <= 10 - a ? b + 1 : Math.max(1, b - 1), sig: `${a}+${b}x` }
        return { a, b, sig: `${Math.min(a, b)}+${Math.max(a, b)}` }
      })
      return { discover: { a: 2, b: 5 }, items }
    }
    case 'mb-u3-l4': {
      const items = pickDistinctPairs(6, () => {
        const a = randomInt(1, 8)
        const b = randomInt(1, 10 - a)
        return { a, b, sig: `${a}+${b}` }
      })
      return { discover: { a: 3, b: 5 }, items }
    }
    case 'mb-u4-l1': {
      const items = pickDistinctPairs(6, () => {
        const total = randomInt(4, 10)
        const take = randomInt(1, total - 1)
        return { total, take, sig: `${total}-${take}` }
      })
      return { discover: { total: 8, take: 3 }, items }
    }
    case 'mb-u4-l2': {
      const items = pickDistinctPairs(6, () => {
        const total = randomInt(5, 10)
        const take = randomInt(1, Math.min(3, total - 1))
        return { total, take, sig: `${total}-${take}` }
      })
      return { discover: { total: 9, take: 3 }, items }
    }
    case 'mb-u4-l3': {
      const items = pickDistinctPairs(6, () => {
        const whole = Math.random() < 0.6 ? 10 : randomInt(6, 9)
        const partA = randomInt(1, whole - 1)
        return { whole, partA, sig: `${whole}-${partA}` }
      })
      return { discover: { whole: 10, partA: 4 }, items }
    }
    case 'mb-u4-l4':
    default: {
      const items = pickDistinctPairs(6, () => {
        const partA = randomInt(2, 6)
        const partB = randomInt(1, Math.min(5, 10 - partA))
        if (partA === partB) {
          const adj = partB > 1 ? partB - 1 : partB + 1
          return { partA, partB: adj, sig: `${Math.min(partA, adj)}-${Math.max(partA, adj)}` }
        }
        return { partA, partB, sig: `${Math.min(partA, partB)}-${Math.max(partA, partB)}` }
      })
      return { discover: { partA: 3, partB: 4 }, items }
    }
  }
}

function getUnitNumFromLessonId(lessonId) {
  const m = /^mb-u(\d+)-/.exec(lessonId || '')
  return m ? Number(m[1]) : 1
}

export function generateLessonSession(lessonId) {
  const unitNum = getUnitNumFromLessonId(lessonId)
  if (unitNum >= 5 && unitNum <= 7) return generatePhase2Lesson(lessonId)
  if (unitNum >= 8 && unitNum <= 11) return generatePhase3Lesson(lessonId)
  if (unitNum >= 12 && unitNum <= 16) return generatePhase4Lesson(lessonId)
  if (unitNum >= 17 && unitNum <= 18) return generatePhase5Lesson(lessonId)

  const seeds = getSeedsForPhase1(lessonId)
  const discoverStep = buildQuestionForPhase1(lessonId, 'discover', 0, seeds.discover)
  const practiceSteps = seeds.items
    .slice(0, 3)
    .map((val, idx) => buildQuestionForPhase1(lessonId, 'practice', idx, val))
  const masterSteps = seeds.items
    .slice(3, 6)
    .map((val, idx) => buildQuestionForPhase1(lessonId, 'master', idx, val))

  return {
    lessonId,
    discoverStep,
    questions: [...practiceSteps, ...masterSteps],
  }
}

const CHECKPOINT_POOLS = {
  'mb-cp-1': ['mb-u1-l1', 'mb-u1-l4', 'mb-u2-l3', 'mb-u2-l4', 'mb-u3-l2', 'mb-u3-l4', 'mb-u4-l2', 'mb-u4-l4'],
  'mb-cp-2': ['mb-u5-l1', 'mb-u5-l3', 'mb-u5-l4', 'mb-u6-l1', 'mb-u6-l3', 'mb-u6-l4', 'mb-u7-l2', 'mb-u7-l4'],
  'mb-cp-3': ['mb-u8-l1', 'mb-u8-l2', 'mb-u9-l1', 'mb-u9-l2', 'mb-u9-l4', 'mb-u10-l2', 'mb-u10-l3', 'mb-u11-l4'],
  'mb-cp-4': ['mb-u12-l2', 'mb-u12-l3', 'mb-u13-l3', 'mb-u13-l4', 'mb-u14-l1', 'mb-u14-l3', 'mb-u15-l2', 'mb-u16-l2'],
  'mb-cp-5': [
    'mb-u2-l4', 'mb-u4-l4', 'mb-u5-l3', 'mb-u7-l4', 'mb-u9-l1',
    'mb-u11-l4', 'mb-u13-l4', 'mb-u16-l4', 'mb-u17-l3', 'mb-u18-l4',
  ],
}

export function generateCheckpointSession(checkpointId = 'mb-cp-1') {
  const pool = CHECKPOINT_POOLS[checkpointId] || CHECKPOINT_POOLS['mb-cp-1']
  const questions = pool.map((lid, idx) => {
    const sess = generateLessonSession(lid)
    const poolQs = sess.questions || []
    const picked = poolQs[idx % poolQs.length] || poolQs[0]
    return {
      ...picked,
      id: `${checkpointId}-q${idx}-${picked.id}`,
    }
  })

  return {
    lessonId: checkpointId,
    discoverStep: null,
    questions: shuffle(questions),
  }
}

export function generateWarmupSession(profile) {
  const mb = profile?.mathBuildersProgress || {}
  const reviewQueue = Array.isArray(mb.reviewQueue) ? mb.reviewQueue : []
  const lessonProg = mb.lessonProgress || {}

  const practicedLessons = ALL_UNIT_LESSONS.filter(
    (l) => (lessonProg[l.id]?.stars || 0) > 0,
  )

  const chosenLessons = []
  for (const tag of reviewQueue) {
    if (chosenLessons.length >= 2) break
    const match = ALL_UNIT_LESSONS.find((l) => l.skillTag === tag)
    if (match && !chosenLessons.some((c) => c.id === match.id)) {
      chosenLessons.push(match)
    }
  }

  const fallbackPool =
    practicedLessons.length > 0
      ? shuffle(practicedLessons)
      : ALL_PHASE_1_LESSONS.slice(0, 4)

  for (const l of fallbackPool) {
    if (chosenLessons.length >= 3) break
    if (!chosenLessons.some((c) => c.id === l.id)) {
      chosenLessons.push(l)
    }
  }
  while (chosenLessons.length < 3) {
    chosenLessons.push(ALL_PHASE_1_LESSONS[chosenLessons.length])
  }

  const questions = chosenLessons.slice(0, 3).map((lesson, idx) => {
    const sess = generateLessonSession(lesson.id)
    const targetQ = sess.questions[idx === 0 ? 0 : Math.min(3, sess.questions.length - 1)]
    return {
      ...targetQ,
      id: `mb-warmup-${idx}-${targetQ.id}`,
    }
  })

  return {
    lessonId: 'mb-warmup',
    discoverStep: null,
    questions,
  }
}
