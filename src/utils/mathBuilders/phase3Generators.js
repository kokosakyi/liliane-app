// Phase 3 Lesson Generators: Units 8–11 (Numbers to 20, Mental Strategies to 20, Difference Bars, Picture Graphs)
import { generateSmartMathChoices, randomInt, shuffle } from '../randomEngine.js'

const TEEN_WORDS = {
  11: 'eleven', 12: 'twelve', 13: 'thirteen', 14: 'fourteen', 15: 'fifteen',
  16: 'sixteen', 17: 'seventeen', 18: 'eighteen', 19: 'nineteen', 20: 'twenty',
}

function pickUniqueNumbers(count, min, max) {
  const pool = []
  for (let n = min; n <= max; n++) pool.push(n)
  return shuffle(pool).slice(0, count)
}

export function generatePhase3Lesson(lessonId) {
  switch (lessonId) {
    // ── UNIT 8: NUMBERS TO 20 ────────────────────────────────────────────
    case 'mb-u8-l1': {
      const nums = pickUniqueNumbers(6, 11, 19)
      const questions = nums.map((n, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'teen-bundle-10',
        alwaysShowVisual: true,
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: `10 and ${n - 10} make what number? ("${TEEN_WORDS[n]}")`,
        spokenPrompt: `Count on from the bundle of 10! 10 and ${n - 10} make what number?`,
        hintText: `Start at 10 and count the ${n - 10} extra ones: 11, ... up to ${n}!`,
        answer: n,
        choices: generateSmartMathChoices(n, { min: 10, max: 20 }),
        visual: { kind: 'double-ten-frame', mode: 'display', a: 10, b: n - 10, emoji: '🐥' },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'teen-bundle-10',
          inputMode: 'discover-double-tf',
          prompt: 'Bundle a 10! Tap 10 chicks to lasso them into a Ten-Box and see 10 and 4 = 14!',
          spokenPrompt: 'Tap 10 chicks to bundle them into one group of ten, then see how many extra chicks are left!',
          hintText: 'Keep tapping chicks until 10 are bundled!',
          visual: { kind: 'double-ten-frame', mode: 'discover-bundle', total: 14, targetBundle: 10, emoji: '🐥' },
        },
        questions,
      }
    }

    case 'mb-u8-l2': {
      const nums = pickUniqueNumbers(6, 11, 20)
      const questions = nums.map((n, i) => {
        const tens = Math.floor(n / 10)
        const ones = n % 10
        const askOnes = i % 2 === 1 && i < 4
        const prompt = askOnes
          ? `In the number ${n}, how many ONES are in the Ones place?`
          : `${tens} ten${tens > 1 ? 's' : ''} and ${ones} ones = ?`
        const ans = askOnes ? ones : n
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'teen-place-value',
          alwaysShowVisual: i < 3,
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt,
          spokenPrompt: prompt,
          hintText: `${n} has ${tens} ten-rod${tens > 1 ? 's' : ''} and ${ones} single one${ones === 1 ? '' : 's'}.`,
          answer: ans,
          choices: generateSmartMathChoices(ans, { min: 0, max: 20 }),
          visual: { kind: 'base10-chart', mode: 'display', tens, ones },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'teen-place-value',
          inputMode: 'discover-base10',
          prompt: 'Build 16 on the Tens | Ones chart! Add 1 Ten-Rod and 6 Ones.',
          spokenPrompt: 'Build 16 on the place value chart by adding 1 ten and 6 ones!',
          hintText: 'Tap +1 Ten once and +1 One six times!',
          visual: { kind: 'base10-chart', mode: 'discover-build', targetTens: 1, targetOnes: 6 },
        },
        questions,
      }
    }

    case 'mb-u8-l3': {
      const pairs = [
        [15, 12], [17, 14], [19, 13], [18, 11], [16, 12], [20, 14],
      ]
      const questions = pairs.map(([a, b], i) => {
        const diff = a - b
        const askGreater = i === 1
        const ans = askGreater ? a : diff
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'teen-compare',
          alwaysShowVisual: i < 3,
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: askGreater
            ? `Which number is GREATER: ${a} or ${b}?`
            : `How much greater is ${a} than ${b}? (${a} − ${b} = ?)`,
          spokenPrompt: askGreater
            ? `Which number is greater, ${a} or ${b}?`
            : `How much greater is ${a} than ${b}?`,
          hintText: `Compare the ones! ${a} has ${a - 10} ones and ${b} has ${b - 10} ones.`,
          answer: ans,
          choices: askGreater ? shuffle([a, b, a - 1, b - 1]) : generateSmartMathChoices(diff, { min: 1, max: 10 }),
          visual: { kind: 'compare-bar', a, b, labelA: String(a), labelB: String(b) },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'teen-compare',
          inputMode: 'choice',
          prompt: 'Set A has 15 kangaroos. Set B has 12 kangaroos. How many MORE does Set A have?',
          spokenPrompt: 'Set A has 15 and Set B has 12. How many more does Set A have?',
          hintText: 'Both have 10! Compare 5 ones minus 2 ones!',
          answer: 3,
          choices: [2, 3, 4, 5],
          visual: { kind: 'compare-bar', a: 15, b: 12, labelA: 'Set A (15)', labelB: 'Set B (12)' },
        },
        questions,
      }
    }

    case 'mb-u8-l4': {
      const specs = [
        { seq: [12, 13, 14, 15, 16], missingIdx: 3, q: 'What number goes in the ? spot: 12, 13, 14, ?, 16' },
        { seq: [19, 18, 17, 16, 15], missingIdx: 2, q: 'Count backward: 19, 18, ?, 16, 15' },
        { q: 'Which number is the GREATEST: 12, 19, 14, 17?', ans: 19, choices: [12, 19, 14, 17] },
        { q: 'Which number is the LEAST: 20, 11, 16, 13?', ans: 11, choices: [20, 11, 16, 13] },
        { seq: [10, 12, 14, 16, 18], missingIdx: 3, q: 'Skip count by 2s: 10, 12, 14, ?, 18' },
        { q: 'Order from LEAST to GREATEST: 18, 12, 15. Which comes FIRST?', ans: 12, choices: [12, 15, 18, 20] },
      ]
      const questions = specs.map((sp, i) => {
        const ans = sp.seq ? sp.seq[sp.missingIdx] : sp.ans
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'teen-patterns',
          alwaysShowVisual: Boolean(sp.seq),
          inputMode: i < 3 || !sp.seq ? 'choice' : 'numpad',
          prompt: sp.q,
          spokenPrompt: sp.q.replace('?', 'blank'),
          hintText: 'Check whether the numbers are going UP or DOWN!',
          answer: ans,
          choices: sp.choices || generateSmartMathChoices(ans, { min: 10, max: 20 }),
          visual: sp.seq
            ? { kind: 'number-strip', mode: 'pattern', sequence: sp.seq, missingIdx: sp.missingIdx }
            : { kind: 'base10-chart', mode: 'display', tens: Math.floor(ans / 10), ones: ans % 10 },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'teen-patterns',
          inputMode: 'choice',
          prompt: 'Look at the stepping stones: 14, 15, 16, ?. Which teen number comes next?',
          spokenPrompt: '14, 15, 16—which number comes next?',
          hintText: 'Each stone adds +1!',
          answer: 17,
          choices: [15, 17, 18, 19],
          visual: { kind: 'number-strip', mode: 'pattern', sequence: [14, 15, 16, 17, 18], missingIdx: 3 },
        },
        questions,
      }
    }

    // ── UNIT 9: MENTAL STRATEGIES TO 20 ──────────────────────────────────
    case 'mb-u9-l1': {
      const pairs = [
        [9, 4], [8, 5], [7, 6], [8, 6], [9, 7], [7, 5],
      ]
      const questions = pairs.map(([a, b], i) => {
        const sum = a + b
        const need = 10 - a
        const rem = b - need
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'mental-make-10',
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `Make a 10!  ${a} + ${b} = 10 + ${rem} = ?`,
          spokenPrompt: `Make a 10 first! What is ${a} plus ${b}?`,
          hintText: `${a} needs ${need} to make 10! Take ${need} from ${b} to get 10 + ${rem} = ${sum}.`,
          answer: sum,
          choices: generateSmartMathChoices(sum, { min: 11, max: 19, operation: 'addition', a, b }),
          visual: { kind: 'double-ten-frame', mode: 'make-10-display', a, b, emoji: '⭐' },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mental-make-10',
          inputMode: 'discover-double-tf',
          prompt: 'Make-a-10 Bridge! Tap "Move 1 →" twice to move 2 stars into the 8-frame so it turns GOLD (10 + 4 = 14)!',
          spokenPrompt: 'Let’s make a 10 for 8 plus 6! Tap Move 1 twice to fill the left ten-frame to 10!',
          hintText: '8 needs 2 more to become 10!',
          visual: { kind: 'double-ten-frame', mode: 'discover-make-10', a: 8, b: 6, emoji: '⭐' },
        },
        questions,
      }
    }

    case 'mb-u9-l2': {
      const specs = [
        { a: 6, b: 6 }, { a: 8, b: 8 }, { a: 6, b: 7 }, { a: 7, b: 8 }, { a: 8, b: 9 }, { a: 5, b: 6 },
      ]
      const questions = specs.map(({ a, b }, i) => {
        const sum = a + b
        const isDouble = a === b
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'mental-doubles-plus1',
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: isDouble
            ? `Doubles Power!  ${a} + ${b} = ?`
            : `Doubles + 1!  ${a} + ${b} = (${a} + ${a}) + 1 = ?`,
          spokenPrompt: isDouble
            ? `Double ${a}! What is ${a} plus ${b}?`
            : `Use Doubles plus 1! What is ${a} plus ${b}?`,
          hintText: isDouble
            ? `Count two equal rows of ${a}!`
            : `Double ${a} is ${a + a}, plus 1 more makes ${sum}!`,
          answer: sum,
          choices: generateSmartMathChoices(sum, { min: 8, max: 19 }),
          visual: { kind: 'double-ten-frame', mode: 'display', a, b, emoji: '🟦' },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mental-doubles-plus1',
          inputMode: 'choice',
          prompt: '6 + 6 = 12. So what is 6 + 7 (one extra cube)?',
          spokenPrompt: '6 plus 6 equals 12. So what is 6 plus 7?',
          hintText: 'Add 1 more onto 12!',
          answer: 13,
          choices: [11, 12, 13, 14],
          visual: { kind: 'double-ten-frame', mode: 'display', a: 6, b: 7, emoji: '🟦' },
        },
        questions,
      }
    }

    case 'mb-u9-l3': {
      const specs = [
        { op: '+', a: 12, b: 5 }, { op: '+', a: 14, b: 4 }, { op: '−', a: 17, b: 3 },
        { op: '+', a: 13, b: 6 }, { op: '−', a: 18, b: 5 }, { op: '−', a: 16, b: 4 },
      ]
      const questions = specs.map(({ op, a, b }, i) => {
        const ans = op === '+' ? a + b : a - b
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'mental-teen-ones',
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `Keep the 10, work with the ones:  ${a} ${op} ${b} = ?`,
          spokenPrompt: `What is ${a} ${op === '+' ? 'plus' : 'minus'} ${b}?`,
          hintText: op === '+'
            ? `Split ${a} into 10 and ${a - 10}. Add ${a - 10} + ${b} = ${ans - 10}, then 10 + ${ans - 10}!`
            : `Split ${a} into 10 and ${a - 10}. Subtract ${a - 10} − ${b} = ${ans - 10}, then 10 + ${ans - 10}!`,
          answer: ans,
          choices: generateSmartMathChoices(ans, { min: 10, max: 20 }),
          visual: { kind: 'base10-chart', mode: 'display', tens: 1, ones: a - 10, deltaOp: op, delta: b },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mental-teen-ones',
          inputMode: 'choice',
          prompt: 'Split 12 into 10 and 2! Add 2 + 5 = 7. So 12 + 5 = ?',
          spokenPrompt: '12 is 10 and 2. 2 plus 5 is 7. So 12 plus 5 equals what?',
          hintText: '10 and 7 make 17!',
          answer: 17,
          choices: [15, 16, 17, 18],
          visual: { kind: 'base10-chart', mode: 'display', tens: 1, ones: 2, deltaOp: '+', delta: 5 },
        },
        questions,
      }
    }

    case 'mb-u9-l4': {
      const specs = [
        [13, 8], [12, 6], [14, 9], [15, 7], [16, 8], [18, 9],
      ]
      const questions = specs.map(([total, take], i) => {
        const ans = total - take
        const ones = total - 10
        const fromTen = 10 - take
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'mental-sub-from-10',
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `Subtract from 10!  ${total} − ${take} = ?`,
          spokenPrompt: `Subtract from 10! What is ${total} minus ${take}?`,
          hintText: `Split ${total} into 10 and ${ones}. Cross ${take} from 10 (10 − ${take} = ${fromTen}), then ${fromTen} + ${ones} = ${ans}!`,
          answer: ans,
          choices: generateSmartMathChoices(ans, { min: 1, max: 10 }),
          visual: { kind: 'double-ten-frame', mode: 'sub-from-10-display', total, take, emoji: '🍌' },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mental-sub-from-10',
          inputMode: 'discover-double-tf',
          prompt: 'For 13 − 8, tap 8 bananas in the FULL 10-frame to pop them! See 2 left + 3 extra = 5!',
          spokenPrompt: 'For 13 minus 8, pop 8 bananas from the full ten-frame! Then add the 2 left with the 3 extra!',
          hintText: 'Pop 8 bananas in the top ten-frame!',
          visual: { kind: 'double-ten-frame', mode: 'discover-sub-10', total: 13, targetPop: 8, emoji: '🍌' },
        },
        questions,
      }
    }

    case 'mb-u9-l5': {
      const specs = [
        { q: 'Missing sign:  10 ○ 6 = 4', a: '−', choices: ['+', '−'], hint: '4 is smaller than 10, so we subtracted!', aVal: 10, bVal: 6 },
        { q: 'Missing sign:  14 ○ 6 = 20', a: '+', choices: ['+', '−'], hint: '20 is bigger than 14, so we added!', aVal: 14, bVal: 6 },
        { q: 'Leo read 8 pages yesterday and 7 pages today. How many pages altogether?', a: 15, choices: [13, 14, 15, 16], hint: '8 + 7: Make 10 (8 + 2 = 10) plus 5 = 15!', aVal: 8, bVal: 7 },
        { q: 'Missing number:  18 − ? = 10', a: 8, hint: '18 is 10 and 8, so take away 8!', aVal: 10, bVal: 8 },
        { q: 'Missing number:  ? − 9 = 11', a: 20, hint: 'Work backwards! 11 + 9 = 20!', aVal: 11, bVal: 9 },
        { q: 'Missing number:  ? + 6 = 15', a: 9, hint: '15 − 6 = 9!', aVal: 9, bVal: 6 },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'mental-ops-stories-20',
        inputMode: sp.choices ? 'choice' : 'numpad',
        prompt: sp.q,
        spokenPrompt: sp.q.replace('○', 'blank').replace('?', 'what number'),
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices,
        visual: { kind: 'double-ten-frame', mode: 'display', a: Math.min(10, sp.aVal), b: Math.min(10, sp.bVal), emoji: '⭐' },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mental-ops-stories-20',
          inputMode: 'choice',
          prompt: 'Which symbol makes it true?  12 ○ 5 = 17',
          spokenPrompt: '12 what 5 equals 17? Plus or minus?',
          hintText: '17 is bigger than 12, so pick +!',
          answer: '+',
          choices: ['+', '−'],
          visual: { kind: 'double-ten-frame', mode: 'display', a: 10, b: 7, emoji: '⭐' },
        },
        questions,
      }
    }

    // ── UNIT 10: COMPARISON & DIFFERENCE BARS ────────────────────────────
    case 'mb-u10-l1': {
      const pairs = [[8, 5], [9, 4], [11, 6], [13, 7], [14, 8], [16, 9]]
      const questions = pairs.map(([a, b], i) => {
        const diff = a - b
        const askFewer = i % 2 === 1
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'compare-bars',
          alwaysShowVisual: i < 3,
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: askFewer
            ? `Bar A has ${a}, Bar B has ${b}. How many FEWER does Bar B have?`
            : `Bar A has ${a}, Bar B has ${b}. How many MORE does Bar A have?`,
          spokenPrompt: askFewer
            ? `Bar A has ${a} and Bar B has ${b}. How many fewer does Bar B have?`
            : `Bar A has ${a} and Bar B has ${b}. How many more does Bar A have?`,
          hintText: `Look at the extra piece! Subtract ${a} − ${b} = ${diff}.`,
          answer: diff,
          choices: generateSmartMathChoices(diff, { min: 1, max: 10 }),
          visual: { kind: 'compare-bar', a, b, labelA: `A (${a})`, labelB: `B (${b})` },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'compare-bars',
          inputMode: 'choice',
          prompt: 'Look at the glowing Difference bracket! How many MORE flowers (8) than vases (5)?',
          spokenPrompt: 'There are 8 flowers and 5 vases. How many more flowers than vases?',
          hintText: '8 − 5 = 3 extra flowers!',
          answer: 3,
          choices: [2, 3, 4, 5],
          visual: { kind: 'compare-bar', a: 8, b: 5, labelA: 'Flowers (8)', labelB: 'Vases (5)' },
        },
        questions,
      }
    }

    case 'mb-u10-l2': {
      const stories = [
        { q: 'Adam read 8 books. Haley read 6 books. How many books did they read ALTOGETHER?', a: 14, a0: 8, b0: 6, op: '+' },
        { q: 'Adam read 8 books. Haley read 6 books. How many MORE books did Adam read?', a: 2, a0: 8, b0: 6, op: '−' },
        { q: 'Joe has 9 marbles. John has 3 marbles. How many FEWER marbles does John have?', a: 6, a0: 9, b0: 3, op: '−' },
        { q: 'Mia picked 7 shells and Leo picked 8 shells. How many shells in ALL?', a: 15, a0: 7, b0: 8, op: '+' },
        { q: 'There are 14 birds and 5 nests. How many MORE birds than nests?', a: 9, a0: 14, b0: 5, op: '−' },
        { q: 'Emma baked 9 cookies and Dad baked 8 cookies. Total cookies baked?', a: 17, a0: 9, b0: 8, op: '+' },
      ]
      const questions = stories.map((st, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'operator-detective',
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: st.q,
        spokenPrompt: st.q,
        hintText: st.op === '+'
          ? `"Altogether" or "in all" means ADD: ${st.a0} + ${st.b0}!`
          : `"How many more" or "fewer" compares bars, so SUBTRACT: ${st.a0} − ${st.b0}!`,
        answer: st.a,
        choices: generateSmartMathChoices(st.a, { min: 1, max: 19 }),
        visual: { kind: 'compare-bar', a: st.a0, b: st.b0, labelA: String(st.a0), labelB: String(st.b0) },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'operator-detective',
          inputMode: 'choice',
          prompt: '"How many MORE apples than oranges?" Should we ADD (+) or SUBTRACT (−)?',
          spokenPrompt: 'When a story asks how many more apples than oranges, should we add or subtract?',
          hintText: 'Comparing two bars to find the extra part uses subtraction (−)!',
          answer: 'Subtract (−)',
          choices: ['Add (+)', 'Subtract (−)'],
          visual: { kind: 'compare-bar', a: 9, b: 4, labelA: 'Apples (9)', labelB: 'Oranges (4)' },
        },
        questions,
      }
    }

    case 'mb-u10-l3': {
      const riddles = [
        { q: '4 is 7 LESS than what number?', a: 11, b0: 4, diff: 7, hint: 'If 4 is 7 less than ?, then ? is 7 MORE than 4: 4 + 7 = 11!' },
        { q: '15 is 5 MORE than what number?', a: 10, b0: 10, diff: 5, hint: '15 is the bigger bar! Subtract 5 from 15: 15 − 5 = 10!' },
        { q: '6 is 8 LESS than what number?', a: 14, b0: 6, diff: 8, hint: 'The mystery number is 8 bigger than 6: 6 + 8 = 14!' },
        { q: '17 is 6 MORE than what number?', a: 11, b0: 11, diff: 6, hint: '17 − 6 = 11!' },
        { q: '9 is 9 LESS than what number?', a: 18, b0: 9, diff: 9, hint: '9 + 9 = 18!' },
        { q: '19 is 7 MORE than what number?', a: 12, b0: 12, diff: 7, hint: '19 − 7 = 12!' },
      ]
      const questions = riddles.map((r, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'flipped-compare',
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: r.q,
        spokenPrompt: r.q,
        hintText: r.hint,
        answer: r.a,
        choices: generateSmartMathChoices(r.a, { min: 5, max: 20 }),
        visual: { kind: 'compare-bar', a: Math.max(r.a, r.b0), b: Math.min(r.a, r.b0), labelA: 'Big', labelB: 'Small' },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'flipped-compare',
          inputMode: 'choice',
          prompt: 'Careful! "5 is 4 LESS than ?" — Is the mystery number BIGGER or SMALLER than 5?',
          spokenPrompt: 'If 5 is 4 less than a mystery number, is the mystery number bigger or smaller than 5?',
          hintText: '5 is the smaller one, so the mystery number must be BIGGER (5 + 4 = 9)!',
          answer: 'Bigger (9)',
          choices: ['Bigger (9)', 'Smaller (1)'],
          visual: { kind: 'compare-bar', a: 9, b: 5, labelA: '? (9)', labelB: '5' },
        },
        questions,
      }
    }

    case 'mb-u10-l4': {
      const specs = [
        { q: 'There are 7 pears and 3 apples. Adam adds 2 apples. How many apples now?', a: 5, hint: '3 + 2 = 5 apples!' },
        { q: 'Now there are 7 pears and 5 apples. How many MORE apples are needed to make them EQUAL?', a: 2, hint: '7 − 5 = 2 more apples!' },
        { q: 'Lisa has 11 stars and Aaron has 5 stars. How many must Lisa give Aaron so BOTH have the same?', a: 3, hint: 'Difference is 6 stars—give HALF of 6, which is 3 stars (8 each)!' },
        { q: 'Sam has 10 stickers and Mia has 4. How many should Sam give Mia so they are EQUAL?', a: 3, hint: 'Difference is 6, half is 3 (both end up with 7)!' },
        { q: 'Box A has 6 toys. Box B has 4 MORE than A. How many in Box B?', a: 10, hint: '6 + 4 = 10 toys!' },
        { q: 'Max has 12 cards and Zoe has 8. How many must Max give Zoe so both have 10?', a: 2, hint: '12 − 2 = 10 and 8 + 2 = 10!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'dynamic-equalize',
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: generateSmartMathChoices(sp.a, { min: 1, max: 12 }),
        visual: { kind: 'compare-bar', a: 11, b: 5, labelA: 'More', labelB: 'Fewer' },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'dynamic-equalize',
          inputMode: 'choice',
          prompt: '9 stars vs 5 stars! If Top gives 2 stars to Bottom, how many does EACH have?',
          spokenPrompt: 'Top has 9 stars and Bottom has 5 stars. If Top gives 2 stars to Bottom, how many does each have?',
          hintText: '9 − 2 = 7 and 5 + 2 = 7!',
          answer: 7,
          choices: [6, 7, 8, 9],
          visual: { kind: 'compare-bar', a: 9, b: 5, labelA: 'Top (9)', labelB: 'Bottom (5)' },
        },
        questions,
      }
    }

    // ── UNIT 11: PICTURE & BLOCK GRAPHS ──────────────────────────────────
    case 'mb-u11-l1': {
      const cats = [
        { label: 'Cars', emoji: '🚗', count: 6 },
        { label: 'Drums', emoji: '🥁', count: 3 },
        { label: 'Boats', emoji: '⛵', count: 5 },
      ]
      const specs = [
        { q: 'How many Toy Boats are in the Toy Shop graph?', a: 5, hint: 'Count the sailboats in the Boats column!' },
        { q: 'How many MORE Cars than Drums?', a: 3, hint: '6 Cars minus 3 Drums = 3!' },
        { q: 'How many toys are there ALTOGETHER (Cars + Drums + Boats)?', a: 14, hint: '6 + 3 + 5 = 14!' },
        { q: 'Which toy has the FEWEST in the shop?', a: 'Drums', choices: ['Cars', 'Drums', 'Boats'], hint: 'Drums only has 3!' },
        { q: 'How many Cars and Boats combined?', a: 11, hint: '6 + 5 = 11!' },
        { q: 'How many FEWER Boats than Cars?', a: 1, hint: '6 − 5 = 1!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'graph-concrete',
        alwaysShowVisual: true,
        inputMode: sp.choices ? 'choice' : (i < 3 ? 'choice' : 'numpad'),
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices || generateSmartMathChoices(sp.a, { min: 1, max: 16 }),
        visual: { kind: 'picture-graph', mode: 'concrete', title: 'Toys at a Shop', categories: cats },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'graph-concrete',
          inputMode: 'choice',
          prompt: 'Look at "Toys at a Shop"! Which toy has the MOST?',
          spokenPrompt: 'Look at the Toy Shop picture graph! Which toy has the most?',
          hintText: 'Cars has the tallest row with 6!',
          answer: 'Cars',
          choices: ['Cars', 'Drums', 'Boats'],
          visual: { kind: 'picture-graph', mode: 'concrete', title: 'Toys at a Shop', categories: cats },
        },
        questions,
      }
    }

    case 'mb-u11-l2': {
      const birds = [
        { label: 'Owl', emoji: '●', count: 6 },
        { label: 'Parrot', emoji: '●', count: 4 },
        { label: 'Swan', emoji: '●', count: 5 },
        { label: 'Eagle', emoji: '●', count: 2 },
      ]
      const specs = [
        { q: 'Each ● stands for 1 sticker. How many Owl stickers?', a: 6, hint: 'Count the dots in the Owl row!' },
        { q: 'How many MORE Owl stickers than Parrot stickers?', a: 2, hint: '6 − 4 = 2!' },
        { q: 'Which bird has the SMALLEST number of stickers?', a: 'Eagle', choices: ['Owl', 'Parrot', 'Swan', 'Eagle'], hint: 'Eagle only has 2 dots!' },
        { q: 'How many Bird stickers ALTOGETHER?', a: 17, hint: 'Add 6 + 4 + 5 + 2 = 17!' },
        { q: '4 more kids picked Owl than ___?', a: 'Eagle', choices: ['Owl', 'Parrot', 'Swan', 'Eagle'], hint: '6 − 4 = 2—which bird has 2?' },
        { q: 'How many Parrot and Swan stickers combined?', a: 9, hint: '4 + 5 = 9!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'graph-legend',
        alwaysShowVisual: true,
        inputMode: sp.choices ? 'choice' : (i < 3 ? 'choice' : 'numpad'),
        prompt: sp.q,
        spokenPrompt: sp.q.replace('●', 'dot'),
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices || generateSmartMathChoices(sp.a, { min: 1, max: 18 }),
        visual: { kind: 'picture-graph', mode: 'legend', title: 'Bird Stickers (Each ● = 1)', categories: birds },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'graph-legend',
          inputMode: 'choice',
          prompt: 'Each ● stands for 1 sticker! How many Swan stickers are shown?',
          spokenPrompt: 'Each dot stands for 1 sticker. How many Swan stickers are shown?',
          hintText: 'Count the dots next to Swan!',
          answer: 5,
          choices: [3, 4, 5, 6],
          visual: { kind: 'picture-graph', mode: 'legend', title: 'Bird Stickers (Each ● = 1)', categories: birds },
        },
        questions,
      }
    }

    case 'mb-u11-l3': {
      const shopCats = [
        { label: 'Bears', emoji: '🧸', count: 4 },
        { label: 'Balls', emoji: '⚽', count: 5 },
        { label: 'Ducks', emoji: '🦆', count: 3 },
      ]
      const specs = [
        { q: 'In the Toy Shop graph, how many Balls were counted?', a: 5, hint: 'Count the Balls column!' },
        { q: 'How many FEWER Ducks than Balls?', a: 2, hint: '5 − 3 = 2!' },
        { q: 'How many Bears and Ducks together?', a: 7, hint: '4 + 3 = 7!' },
        { q: 'How many toys in the graph in ALL?', a: 12, hint: '4 + 5 + 3 = 12!' },
        { q: 'How many MORE Balls than Bears?', a: 1, hint: '5 − 4 = 1!' },
        { q: 'If 2 more Ducks arrive, how many Ducks will there be?', a: 5, hint: '3 + 2 = 5!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'graph-build',
        alwaysShowVisual: true,
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: generateSmartMathChoices(sp.a, { min: 1, max: 14 }),
        visual: { kind: 'picture-graph', mode: 'concrete', title: 'My Toy Graph', categories: shopCats },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'graph-build',
          inputMode: 'discover-graph',
          prompt: 'Build-a-Graph! Tap every toy in the Toy Shelf below to fly it into its graph column!',
          spokenPrompt: 'Tap each toy on the shelf so it flies into the picture graph!',
          hintText: 'Keep tapping toys until the shelf is empty!',
          visual: {
            kind: 'picture-graph',
            mode: 'discover-build',
            items: [
              { id: 't1', cat: 'Bears', emoji: '🧸' },
              { id: 't2', cat: 'Balls', emoji: '⚽' },
              { id: 't3', cat: 'Bears', emoji: '🧸' },
              { id: 't4', cat: 'Ducks', emoji: '🦆' },
              { id: 't5', cat: 'Balls', emoji: '⚽' },
              { id: 't6', cat: 'Balls', emoji: '⚽' },
            ],
          },
        },
        questions,
      }
    }

    case 'mb-u11-l4':
    default: {
      const pets = [
        { label: 'Dogs', emoji: '🐶', count: 8 },
        { label: 'Cats', emoji: '🐱', count: 6 },
        { label: 'Rabbits', emoji: '🐰', count: 5 },
        { label: 'Fish', emoji: '🐠', count: 3 },
      ]
      const specs = [
        { q: 'How many kids like Dogs, Cats, and Fish combined?', a: 17, hint: '8 + 6 + 3 = 17!' },
        { q: 'There are 20 kids in class: 5 like Stamps, 8 Stickers, 4 Coins, and the REST like Shells. How many like Shells?', a: 3, hint: '5 + 8 + 4 = 17. Then 20 − 17 = 3!' },
        { q: 'How many kids altogether voted in the Pet Graph?', a: 22, hint: '8 + 6 + 5 + 3 = 22!' },
        { q: 'There are 18 kids: 6 chose Apples, 7 chose Grapes, and the REST chose Pears. How many chose Pears?', a: 5, hint: '6 + 7 = 13. Then 18 − 13 = 5!' },
        { q: 'Five more kids like Dogs than ___?', a: 'Fish', choices: ['Dogs', 'Cats', 'Rabbits', 'Fish'], hint: '8 − 5 = 3—which pet has 3?' },
        { q: 'How many more kids like Dogs and Cats combined than Rabbits?', a: 9, hint: '(8 + 6) − 5 = 14 − 5 = 9!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'graph-find-rest',
        alwaysShowVisual: true,
        inputMode: sp.choices ? 'choice' : (i < 3 ? 'choice' : 'numpad'),
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices || generateSmartMathChoices(sp.a, { min: 1, max: 24 }),
        visual: { kind: 'picture-graph', mode: 'concrete', title: 'Favorite Pets', categories: pets },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'graph-find-rest',
          inputMode: 'choice',
          prompt: 'Find the Rest! 10 kids total: 4 like Dogs, 3 like Cats, and the REST like Rabbits. How many like Rabbits?',
          spokenPrompt: '10 kids in total! 4 like Dogs, 3 like Cats, and the rest like Rabbits. How many like Rabbits?',
          hintText: '4 + 3 = 7. How many more to reach 10?',
          answer: 3,
          choices: [2, 3, 4, 5],
          visual: { kind: 'picture-graph', mode: 'concrete', title: '10 Kids Total', categories: [{ label: 'Dogs', emoji: '🐶', count: 4 }, { label: 'Cats', emoji: '🐱', count: 3 }, { label: 'Rabbits?', emoji: '❓', count: 3 }] },
        },
        questions,
      }
    }
  }
}
