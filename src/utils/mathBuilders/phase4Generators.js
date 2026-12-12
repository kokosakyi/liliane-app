// Phase 4 Lesson Generators: Units 12–16 (Numbers to 40 w/ Regrouping, Multiplication, Division, Halves/Quarters, Analog Time)
import { generateSmartMathChoices, shuffle } from '../randomEngine.js'

export function generatePhase4Lesson(lessonId) {
  switch (lessonId) {
    // ── UNIT 12: NUMBERS TO 40 ───────────────────────────────────────────
    case 'mb-u12-l1': {
      const specs = [
        { q: '3 tens and 6 ones = ?', a: 36, t: 3, o: 6, hint: '3 tens is 30, plus 6 ones = 36!' },
        { q: 'Which number matches "twenty-nine"?', a: 29, t: 2, o: 9, hint: 'Twenty is 2 tens, nine is 9 ones!' },
        { q: 'What is 10 MORE than 23?', a: 33, t: 2, o: 3, hint: 'Add 1 ten-rod to 23: 2 tens become 3 tens → 33!' },
        { q: 'What is 10 LESS than 38?', a: 28, t: 3, o: 8, hint: 'Take away 1 ten-rod: 3 tens become 2 tens → 28!' },
        { q: 'What is 1 MORE than 39?', a: 40, t: 3, o: 9, hint: '39 + 1 makes 4 tens = 40!' },
        { q: 'Which number is the GREATEST: 38, 25, 40, 29?', a: 40, t: 4, o: 0, choices: [38, 25, 40, 29], hint: '4 tens is greater than 3 tens or 2 tens!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'u40-place-value',
        alwaysShowVisual: i < 2,
        inputMode: sp.choices ? 'choice' : (i < 3 ? 'choice' : 'numpad'),
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices || generateSmartMathChoices(sp.a, { min: 15, max: 40 }),
        visual: { kind: 'base10-chart', mode: 'display', tens: sp.t, ones: sp.o },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u40-place-value',
          inputMode: 'discover-base10',
          prompt: 'Build 34 on the Base-10 chart! Add 3 Ten-Rods and 4 Ones.',
          spokenPrompt: 'Build 34! Tap +1 Ten three times and +1 One four times.',
          hintText: '3 tens + 4 ones = 34!',
          visual: { kind: 'base10-chart', mode: 'discover-build', targetTens: 3, targetOnes: 4 },
        },
        questions,
      }
    }

    case 'mb-u12-l2': {
      const pairs = [
        [24, 3], [16, 7], [28, 4], [25, 8], [18, 8], [29, 5],
      ]
      const questions = pairs.map(([a, b], i) => {
        const sum = a + b
        const tens = Math.floor(a / 10)
        const ones = a % 10
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'u40-add-regroup',
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `Add by making a new 10:  ${a} + ${b} = ?`,
          spokenPrompt: `What is ${a} plus ${b}?`,
          hintText: ones + b >= 10
            ? `Look at the ones: ${ones} + ${b} = ${ones + b}! Bundle 10 into a new ten → ${sum}!`
            : `Keep ${tens * 10} and add ${ones} + ${b} = ${ones + b}!`,
          answer: sum,
          choices: generateSmartMathChoices(sum, { min: 18, max: 40 }),
          visual: { kind: 'base10-chart', mode: 'display', tens, ones, deltaOp: '+', delta: b },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u40-add-regroup',
          inputMode: 'discover-base10',
          prompt: 'For 16 + 5: you have 1 Ten and 11 Ones! Tap "Bundle 10 Ones → 1 Ten" to make 21!',
          spokenPrompt: 'You have 1 ten and 11 ones for 16 plus 5! Tap Bundle 10 Ones into a Ten-Rod to see 21!',
          hintText: 'Tap the Bundle 10 Ones button!',
          visual: { kind: 'base10-chart', mode: 'discover-bundle', startTens: 1, startOnes: 11 },
        },
        questions,
      }
    }

    case 'mb-u12-l3': {
      const pairs = [
        [30, 8], [22, 8], [40, 7], [34, 7], [21, 6], [38, 9],
      ]
      const questions = pairs.map(([a, b], i) => {
        const diff = a - b
        const tens = Math.floor(a / 10)
        const ones = a % 10
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'u40-sub-regroup',
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `Explode a 10 to subtract!  ${a} − ${b} = ?`,
          spokenPrompt: `What is ${a} minus ${b}?`,
          hintText: ones === 0
            ? `Unbundle 1 ten from ${a} into ${a - 10} and 10. Take ${b} from 10 (10 − ${b} = ${10 - b}), so ${diff}!`
            : `Split ${a} into ${(tens - 1) * 10} and ${10 + ones}. Subtract ${10 + ones} − ${b} = ${10 + ones - b} → ${diff}!`,
          answer: diff,
          choices: generateSmartMathChoices(diff, { min: 10, max: 39 }),
          visual: { kind: 'base10-chart', mode: 'display', tens, ones, deltaOp: '−', delta: b },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u40-sub-regroup',
          inputMode: 'discover-base10',
          prompt: 'For 30 − 8, you have 3 Tens and 0 Ones! Tap "Explode 1 Ten → 10 Ones" to take away 8!',
          spokenPrompt: 'For 30 minus 8, tap Explode 1 Ten into 10 ones so we can subtract 8!',
          hintText: 'Tap the Explode 1 Ten button!',
          visual: { kind: 'base10-chart', mode: 'discover-explode', startTens: 3, startOnes: 0 },
        },
        questions,
      }
    }

    case 'mb-u12-l4': {
      const specs = [
        { q: 'Spot a 10 first!  7 + 5 + 3 = ?', a: 15, hint: '7 + 3 = 10, plus 5 = 15!' },
        { q: 'Spot a 10 first!  8 + 6 + 2 = ?', a: 16, hint: '8 + 2 = 10, plus 6 = 16!' },
        { q: 'Follow the arrow chain:  39 − 1 − 2 + 3 = ?', a: 39, hint: '39 → 38 → 36 → 39!' },
        { q: 'Spot a 10 first!  7 + 28 + 3 = ?', a: 38, hint: '7 + 3 = 10! Then 28 + 10 = 38!' },
        { q: 'Follow the arrow chain:  25 + 10 − 3 + 2 = ?', a: 34, hint: '25 → 35 → 32 → 34!' },
        { q: 'In a 3-number row summing to 15:  2 + 7 + ? = 15', a: 6, hint: '2 + 7 = 9. What plus 9 makes 15?' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'u40-three-addends',
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: sp.q,
        spokenPrompt: sp.q.replace('?', 'what number'),
        hintText: sp.hint,
        answer: sp.a,
        choices: generateSmartMathChoices(sp.a, { min: 4, max: 40 }),
        visual: { kind: 'base10-chart', mode: 'display', tens: Math.floor(sp.a / 10), ones: sp.a % 10 },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u40-three-addends',
          inputMode: 'choice',
          prompt: 'Smart Shortcut! For 6 + 9 + 4, pair 6 and 4 to make 10 first. Then 10 + 9 = ?',
          spokenPrompt: 'For 6 plus 9 plus 4, pair 6 and 4 to make 10 first! What is 10 plus 9?',
          hintText: '10 + 9 = 19!',
          answer: 19,
          choices: [17, 18, 19, 20],
          visual: { kind: 'base10-chart', mode: 'display', tens: 1, ones: 9 },
        },
        questions,
      }
    }

    // ── UNIT 13: MULTIPLICATION CONCEPTS ─────────────────────────────────
    case 'mb-u13-l1': {
      const specs = [
        { g: 3, s: 2, e: '🍎' }, { g: 4, s: 3, e: '🍓' }, { g: 2, s: 6, e: '🧁' },
        { g: 4, s: 5, e: '⭐' }, { g: 5, s: 3, e: '🍪' }, { g: 3, s: 6, e: '🎈' },
      ]
      const questions = specs.map(({ g, s, e }, i) => {
        const tot = g * s
        const rep = Array(g).fill(s).join(' + ')
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'mult-equal-groups',
          alwaysShowVisual: i < 3,
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `${g} equal groups of ${s}:  ${rep} = ?`,
          spokenPrompt: `${g} equal groups of ${s}. What is ${rep}?`,
          hintText: `Count ${s} items on each of the ${g} plates!`,
          answer: tot,
          choices: generateSmartMathChoices(tot, { min: 4, max: 40, operation: 'multiplication', a: g, b: s }),
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: g, size: s, emoji: e },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mult-equal-groups',
          inputMode: 'discover-groups',
          prompt: 'Tap each empty plate to place 3 strawberries on every plate (4 groups of 3 = 12)!',
          spokenPrompt: 'Tap each plate to deal 3 strawberries onto all 4 plates and watch the repeated addition grow!',
          hintText: 'Tap all 4 plates!',
          visual: { kind: 'equal-groups', mode: 'discover-mult', groups: 4, size: 3, emoji: '🍓' },
        },
        questions,
      }
    }

    case 'mb-u13-l2': {
      const specs = [
        { g: 3, s: 5, q: '3 fives = ? (5, 10, 15)', a: 15, e: '🖐️' },
        { g: 4, s: 2, q: '4 twos = ? (2, 4, 6, 8)', a: 8, e: '🍒' },
        { g: 3, s: 10, q: '3 tens = ? (10, 20, 30)', a: 30, e: '🥕' },
        { g: 5, s: 4, q: '5 groups of 4 = ?', a: 20, e: '⭐' },
        { g: 6, s: 3, q: '6 threes = ?', a: 18, e: '🧁' },
        { g: 7, s: 5, q: '7 fives = ? (skip count by 5s!)', a: 35, e: '🖐️' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'mult-skip-language',
        alwaysShowVisual: i < 3,
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: sp.q,
        spokenPrompt: sp.q.replace('?', 'what number'),
        hintText: `Skip count by ${sp.s}s, ${sp.g} times!`,
        answer: sp.a,
        choices: generateSmartMathChoices(sp.a, { min: 4, max: 40, operation: 'multiplication', a: sp.g, b: sp.s }),
        visual: { kind: 'equal-groups', mode: 'mult-display', groups: sp.g, size: sp.s, emoji: sp.e },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mult-skip-language',
          inputMode: 'choice',
          prompt: '4 plates with 5 cookies each is called "4 fives". How many cookies in all?',
          spokenPrompt: '4 plates with 5 cookies each! Count by 5s four times: 5, 10, 15, ?',
          hintText: '5, 10, 15, 20!',
          answer: 20,
          choices: [15, 20, 25, 9],
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: 4, size: 5, emoji: '🍪' },
        },
        questions,
      }
    }

    case 'mb-u13-l3': {
      const specs = [
        { g: 4, s: 3, e: '🐠', askEq: true },
        { g: 3, s: 5, e: '🔑', askEq: true },
        { g: 5, s: 2, e: '🍊', askEq: false },
        { g: 6, s: 3, e: '🔮', askEq: false },
        { g: 4, s: 6, e: '⭐', askEq: false },
        { g: 4, s: 10, e: '🥕', askEq: false },
      ]
      const questions = specs.map(({ g, s, e, askEq }, i) => {
        if (askEq) {
          const ans = `${g} × ${s} = ${g * s}`
          return {
            id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
            stage: i < 3 ? 'practice' : 'master',
            skillTag: 'mult-symbol',
            alwaysShowVisual: true,
            inputMode: 'choice',
            prompt: `Which multiplication sentence matches ${g} groups of ${s}?`,
            spokenPrompt: `Which multiplication sentence matches ${g} groups of ${s}?`,
            hintText: `${g} groups of ${s} equals ${g * s}!`,
            answer: ans,
            choices: shuffle([ans, `${g} + ${s} = ${g + s}`, `${g + 1} × ${s} = ${(g + 1) * s}`, `${g} × ${s + 1} = ${g * (s + 1)}`]),
            visual: { kind: 'equal-groups', mode: 'mult-display', groups: g, size: s, emoji: e },
          }
        }
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'mult-symbol',
          alwaysShowVisual: i < 3,
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `Multiply:  ${g} × ${s} = ?`,
          spokenPrompt: `What is ${g} times ${s}?`,
          hintText: `${g} groups of ${s}—add ${s} together ${g} times!`,
          answer: g * s,
          choices: generateSmartMathChoices(g * s, { min: 4, max: 40, operation: 'multiplication', a: g, b: s }),
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: g, size: s, emoji: e },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mult-symbol',
          inputMode: 'choice',
          prompt: 'Meet × ("times")! 3 groups of 4 apples is written 3 × 4. What does 3 × 4 equal?',
          spokenPrompt: '3 groups of 4 apples is written 3 times 4! What does 3 times 4 equal?',
          hintText: '4 + 4 + 4 = 12!',
          answer: 12,
          choices: [7, 10, 12, 16],
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: 3, size: 4, emoji: '🍎' },
        },
        questions,
      }
    }

    case 'mb-u13-l4': {
      const stories = [
        { q: 'There are 4 fishbowls with 3 fish in each bowl. How many fish in all?', a: 12, g: 4, s: 3, e: '🐠', hint: '4 × 3 = 12 fish!' },
        { q: 'Kelson has 3 strings of 7 shells. Lynn has 2 strings of 7 shells. How many shells in ALL?', a: 35, g: 5, s: 7, e: '🐚', hint: '5 strings of 7 altogether: 7+7+7+7+7 = 35!' },
        { q: '5 birds sit on a wire. 2 more birds land. Every bird has 2 wings. How many WINGS?', a: 14, g: 7, s: 2, e: '🐦', hint: '5 + 2 = 7 birds! Each has 2 wings: 7 × 2 = 14!' },
        { q: 'There are 6 boxes with 4 crayons in each box. Total crayons?', a: 24, g: 6, s: 4, e: '🖍️', hint: '6 groups of 4 = 24!' },
        { q: '3 friends put both feet together (5 toes per foot = 6 feet). One friend hides 8 toes. How many toes show?', a: 22, g: 6, s: 5, e: '🦶', hint: '6 × 5 = 30 toes, then 30 − 8 = 22!' },
        { q: 'There are 4 nests with 5 eggs in each, plus 3 extra eggs. Total eggs?', a: 23, g: 4, s: 5, e: '🥚', hint: '4 × 5 = 20, plus 3 = 23!' },
      ]
      const questions = stories.map((st, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'mult-stories',
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: st.q,
        spokenPrompt: st.q,
        hintText: st.hint,
        answer: st.a,
        choices: generateSmartMathChoices(st.a, { min: 6, max: 40 }),
        visual: { kind: 'equal-groups', mode: 'mult-display', groups: st.g, size: st.s, emoji: st.e },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'mult-stories',
          inputMode: 'choice',
          prompt: '3 dogs walk into a park. Each dog has 4 legs. How many legs altogether?',
          spokenPrompt: '3 dogs each have 4 legs. How many legs in all?',
          hintText: '3 groups of 4 = 4 + 4 + 4 = 12!',
          answer: 12,
          choices: [7, 10, 12, 16],
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: 3, size: 4, emoji: '🐾' },
        },
        questions,
      }
    }

    // ── UNIT 14: DIVISION (SHARING & GROUPING) ───────────────────────────
    case 'mb-u14-l1': {
      const specs = [
        { tot: 12, g: 3, e: '🍌', q: '12 bananas are shared equally into 3 bunches. How many in EACH bunch?' },
        { tot: 8, g: 4, e: '🍐', q: 'Share 8 pears equally onto 4 plates. How many on EACH plate?' },
        { tot: 20, g: 2, e: '🥝', q: 'Share 20 kiwis equally into 2 baskets. How many in EACH basket?' },
        { tot: 15, g: 3, e: '🍪', q: 'Share 15 cookies equally among 3 friends. How many does EACH get?' },
        { tot: 18, g: 3, e: '🥚', q: 'Share 18 eggs equally into 3 nests. How many eggs in EACH nest?' },
        { tot: 16, g: 4, e: '🍓', q: 'Share 16 strawberries equally onto 4 cakes. How many on EACH cake?' },
      ]
      const questions = specs.map((sp, i) => {
        const per = sp.tot / sp.g
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'div-fair-sharing',
          alwaysShowVisual: i < 3,
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: sp.q,
          spokenPrompt: sp.q,
          hintText: `${sp.g} equal groups making ${sp.tot} means ${per} in each group!`,
          answer: per,
          choices: generateSmartMathChoices(per, { min: 1, max: 12, operation: 'division', b: sp.g }),
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: sp.g, size: per, emoji: sp.e },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'div-fair-sharing',
          inputMode: 'discover-groups',
          prompt: 'Fair Sharing! Tap the 2 nests in turn to deal 10 eggs equally—one for Nest 1, one for Nest 2!',
          spokenPrompt: 'Let’s share 10 eggs equally into 2 nests! Tap Nest 1 and Nest 2 back and forth until all 10 eggs are dealt!',
          hintText: 'Keep tapping either nest until all 10 eggs are shared (5 in each)!',
          visual: { kind: 'equal-groups', mode: 'discover-share', total: 10, groups: 2, emoji: '🥚' },
        },
        questions,
      }
    }

    case 'mb-u14-l2': {
      const specs = [
        { tot: 14, g: 2, e: '🍪', q: 'Put 14 cookies equally into 2 jars. How many in each jar?' },
        { tot: 12, g: 4, e: '✏️', q: 'Put 12 pencils equally into 4 cups. How many in each cup?' },
        { tot: 9, g: 3, e: '🥛', q: 'Put 9 glasses equally onto 3 trays. How many on each tray?' },
        { tot: 20, g: 4, e: '🧁', q: 'Put 20 cupcakes equally into 4 boxes. How many in each box?' },
        { tot: 16, g: 2, e: '🎈', q: 'Split 16 balloons equally between 2 kids. How many each?' },
        { tot: 24, g: 4, e: '🍎', q: 'Put 24 apples equally into 4 bags. How many in each bag?' },
      ]
      const questions = specs.map((sp, i) => {
        const per = sp.tot / sp.g
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'div-partition',
          alwaysShowVisual: i < 3,
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: sp.q,
          spokenPrompt: sp.q,
          hintText: `Split ${sp.tot} into ${sp.g} equal parts—each part gets ${per}!`,
          answer: per,
          choices: generateSmartMathChoices(per, { min: 1, max: 12, operation: 'division', b: sp.g }),
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: sp.g, size: per, emoji: sp.e },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'div-partition',
          inputMode: 'discover-groups',
          prompt: 'Deal 9 glasses equally onto 3 trays!',
          spokenPrompt: 'Tap the 3 trays to share 9 glasses equally!',
          hintText: 'Keep dealing until all 9 glasses are on trays (3 per tray)!',
          visual: { kind: 'equal-groups', mode: 'discover-share', total: 9, groups: 3, emoji: '🥛' },
        },
        questions,
      }
    }

    case 'mb-u14-l3': {
      const specs = [
        { tot: 10, size: 2, e: '🧒', q: '10 kids form teams of 2. How many teams?' },
        { tot: 18, size: 3, e: '⛵', q: '18 boats are tied in groups of 3. How many groups?' },
        { tot: 15, size: 3, e: '🥝', q: 'Kate puts 3 kiwis on each plate from 15 kiwis. How many plates?' },
        { tot: 20, size: 4, e: '🥯', q: 'A baker packs 20 buns, putting 4 buns in each box. How many boxes?' },
        { tot: 24, size: 4, e: '🍐', q: '24 pears packed 4 per bag. How many bags?' },
        { tot: 18, size: 6, e: '🌸', q: '18 flowers tied into bunches of 6. How many bunches?' },
      ]
      const questions = specs.map((sp, i) => {
        const g = sp.tot / sp.size
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'div-grouping',
          alwaysShowVisual: i < 3,
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: sp.q,
          spokenPrompt: sp.q,
          hintText: `Skip count by ${sp.size}s up to ${sp.tot} to count how many groups!`,
          answer: g,
          choices: generateSmartMathChoices(g, { min: 1, max: 10 }),
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: g, size: sp.size, emoji: sp.e },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'div-grouping',
          inputMode: 'discover-groups',
          prompt: 'Equal Grouping! Tap "Lasso Group of 3" to pack all 12 stars into bags of 3!',
          spokenPrompt: 'Tap Lasso Group of 3 to see how many bags of 3 you can make from 12 stars!',
          hintText: 'Keep tapping Lasso Group of 3 until all 12 stars are packed!',
          visual: { kind: 'equal-groups', mode: 'discover-lasso', total: 12, size: 3, emoji: '⭐' },
        },
        questions,
      }
    }

    case 'mb-u14-l4': {
      const stories = [
        { q: 'Mom baked 20 muffins. We ate 4, then shared the rest equally among 4 sisters. How many each?', a: 4, g: 4, s: 4, e: '🧁', hint: '20 − 4 = 16 left. Share 16 among 4 sisters → 4 each!' },
        { q: 'Mary has 6 lollipops, Lucy has 6, and Amy has 3. They share ALL equally among the 3 girls. How many each?', a: 5, g: 3, s: 5, e: '🍭', hint: '6 + 6 + 3 = 15 total! Share 15 among 3 girls → 5 each!' },
        { q: '18 spiders are on a web. 5 crawl away, 1 new arrives. Split the rest into 2 equal groups. How many per group?', a: 7, g: 2, s: 7, e: '🕷️', hint: '18 − 5 + 1 = 14 spiders. Half of 14 is 7!' },
        { q: '2 girls share 10 beads equally. How many beads does each girl get?', a: 5, g: 2, s: 5, e: '📿', hint: '10 split into 2 equal groups is 5!' },
        { q: 'Leo has 14 stickers, finds 4 more, and puts 3 on each card. How many cards?', a: 6, g: 6, s: 3, e: '🌟', hint: '14 + 4 = 18 stickers. Groups of 3 → 6 cards!' },
        { q: '12 crackers shared equally among 4 kids. How many crackers per kid?', a: 3, g: 4, s: 3, e: '🍘', hint: '3 + 3 + 3 + 3 = 12!' },
      ]
      const questions = stories.map((st, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'div-stories',
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: st.q,
        spokenPrompt: st.q,
        hintText: st.hint,
        answer: st.a,
        choices: generateSmartMathChoices(st.a, { min: 1, max: 10 }),
        visual: { kind: 'equal-groups', mode: 'mult-display', groups: st.g, size: st.s, emoji: st.e },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'div-stories',
          inputMode: 'choice',
          prompt: 'Sam had 15 berries, ate 3, and shared the rest equally onto 3 plates. How many on each plate?',
          spokenPrompt: 'Sam had 15 berries, ate 3, and shared the rest equally onto 3 plates. How many on each plate?',
          hintText: '15 − 3 = 12 berries left, shared on 3 plates = 4 each!',
          answer: 4,
          choices: [3, 4, 5, 6],
          visual: { kind: 'equal-groups', mode: 'mult-display', groups: 3, size: 4, emoji: '🫐' },
        },
        questions,
      }
    }

    // ── UNIT 15: HALVES & QUARTERS ───────────────────────────────────────
    case 'mb-u15-l1': {
      const specs = [
        { shape: 'circle', cut: 'half-equal', q: 'Is this circle cut into TRUE HALVES (2 equal parts)?', a: 'Yes', hint: 'Both sides are the exact same size!' },
        { shape: 'circle', cut: 'half-unequal', q: 'Is this pizza cut into TRUE HALVES?', a: 'No', hint: 'One slice is tiny and the other is huge—not equal!' },
        { shape: 'square', cut: 'quarter-equal', q: 'Is this square cut into TRUE QUARTERS (4 equal parts)?', a: 'Yes', hint: 'All 4 quarters are the exact same size!' },
        { shape: 'triangle', cut: 'half-unequal', q: 'Does this line split the triangle into TRUE HALVES?', a: 'No', hint: 'Compare the top tip and bottom piece—they are NOT equal!' },
        { shape: 'hexagon', cut: 'sixths', q: 'This hexagon has 6 slices with 1 shaded. Does it show a QUARTER?', a: 'No', hint: 'A quarter is 1 out of 4 equal parts, not 1 out of 6!' },
        { shape: 'rect', cut: 'quarter-equal', q: 'Does this rectangle show 4 equal QUARTERS?', a: 'Yes', hint: '4 equal strips make 4 quarters!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'frac-fair-cut',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: ['Yes', 'No'],
        visual: { kind: 'shape-lab', mode: 'fraction-check', shape: sp.shape, cut: sp.cut },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'frac-fair-cut',
          inputMode: 'choice',
          prompt: 'Fair Cut Check! To be a true HALF, both pieces must be...',
          spokenPrompt: 'To be a true half, must both pieces be the exact same size, or can one be bigger?',
          hintText: 'Halves and quarters always have EQUAL-size parts!',
          answer: 'Exact same size',
          choices: ['Exact same size', 'Different sizes'],
          visual: { kind: 'shape-lab', mode: 'fraction-check', shape: 'circle', cut: 'half-equal' },
        },
        questions,
      }
    }

    case 'mb-u15-l2': {
      const specs = [
        { q: 'How many equal parts make ONE WHOLE when cut into HALVES?', a: 2, choices: [2, 3, 4, 6], shape: 'circle', cut: 'half-equal', shaded: [0] },
        { q: 'How many equal parts make ONE WHOLE when cut into QUARTERS?', a: 4, choices: [2, 3, 4, 8], shape: 'square', cut: 'quarter-equal', shaded: [0] },
        { q: '1 out of 2 equal parts is shaded. Is this a HALF or a QUARTER?', a: 'A Half', choices: ['A Half', 'A Quarter'], shape: 'rect', cut: 'half-equal', shaded: [0] },
        { q: '1 out of 4 equal parts is shaded. Is this a HALF or a QUARTER?', a: 'A Quarter', choices: ['A Half', 'A Quarter'], shape: 'circle', cut: 'quarter-equal', shaded: [1] },
        { q: '2 out of 4 equal quarters are shaded. Together, 2 quarters make...', a: 'A Half', choices: ['A Half', 'A Quarter', 'One Whole'], shape: 'square', cut: 'quarter-equal', shaded: [0, 1] },
        { q: 'How many quarters make ONE WHOLE pizza?', a: 4, choices: [2, 3, 4, 5], shape: 'circle', cut: 'quarter-equal', shaded: [0, 1, 2, 3] },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'frac-paint',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: 'Count the total equal slices and how many slices are shaded!',
        answer: sp.a,
        choices: sp.choices,
        visual: { kind: 'shape-lab', mode: 'fraction-display', shape: sp.shape, cut: sp.cut, shaded: sp.shaded },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'frac-paint',
          inputMode: 'discover-shape-lab',
          prompt: 'Tap 1 slice of the 4-part square to paint ONE QUARTER!',
          spokenPrompt: 'Tap any 1 of the 4 equal slices to paint one quarter!',
          hintText: 'Tap just 1 slice to shade a quarter!',
          visual: { kind: 'shape-lab', mode: 'discover-fraction-paint', parts: 4, targetShaded: 1 },
        },
        questions,
      }
    }

    case 'mb-u15-l3': {
      const specs = [
        { q: 'Halves alternate: Left, Right, Left, Right, Left, ... Which side is shaded NEXT?', a: 'Right', choices: ['Left', 'Right', 'Top'], seq: [0, 1, 0, 1, 0], parts: 2 },
        { q: 'Quarters spin clockwise: Top-Left → Top-Right → Bottom-Right → Bottom-Left → Top-Left → ?', a: 'Top-Right', choices: ['Top-Left', 'Top-Right', 'Bottom-Left', 'Bottom-Right'], seq: [0, 1, 3, 2, 0], parts: 4 },
        { q: 'Halves turn: Top, Bottom, Top, Bottom, Top → ?', a: 'Bottom', choices: ['Top', 'Bottom', 'Left'], seq: [0, 1, 0, 1, 0], parts: 2, vertical: true },
        { q: 'Quarters bounce: Top-Left, Bottom-Right, Top-Left, Bottom-Right, Top-Left → ?', a: 'Bottom-Right', choices: ['Top-Left', 'Top-Right', 'Bottom-Left', 'Bottom-Right'], seq: [0, 3, 0, 3, 0], parts: 4 },
        { q: 'Quarters spin counter-clockwise: Top-Right → Top-Left → Bottom-Left → Bottom-Right → Top-Right → ?', a: 'Top-Left', choices: ['Top-Left', 'Top-Right', 'Bottom-Left', 'Bottom-Right'], seq: [1, 0, 2, 3, 1], parts: 4 },
        { q: 'If a square has 4 quarters and 3 are shaded, how many MORE quarters fill the whole?', a: 1, choices: [1, 2, 3, 4], seq: [0, 1, 2], parts: 4 },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'frac-patterns',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: 'Follow the turning pattern step by step!',
        answer: sp.a,
        choices: sp.choices,
        visual: { kind: 'shape-lab', mode: 'fraction-pattern', parts: sp.parts, seq: sp.seq, vertical: Boolean(sp.vertical) },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'frac-patterns',
          inputMode: 'choice',
          prompt: 'Watch the shaded quarter spin clockwise: Top-Left → Top-Right → Bottom-Right → ?',
          spokenPrompt: 'Top-left, top-right, bottom-right—where does the shaded quarter spin next?',
          hintText: 'The last corner left at the bottom is Bottom-Left!',
          answer: 'Bottom-Left',
          choices: ['Top-Left', 'Bottom-Left', 'Top-Right'],
          visual: { kind: 'shape-lab', mode: 'fraction-pattern', parts: 4, seq: [0, 1, 3] },
        },
        questions,
      }
    }

    // ── UNIT 16: ANALOG TIME ─────────────────────────────────────────────
    case 'mb-u16-l1': {
      const hours = [3, 7, 10, 5, 8, 12]
      const questions = hours.map((hr, i) => {
        const ans = `${hr} o'clock`
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'time-oclock',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: 'What time does the clock show?',
          spokenPrompt: 'Look at the short red hour hand and the long blue minute hand on 12. What time is it?',
          hintText: `The long hand is on 12 (o'clock), and the short red hand points to ${hr}!`,
          answer: ans,
          choices: shuffle([ans, `${(hr % 12) + 1} o'clock`, `${hr === 1 ? 12 : hr - 1} o'clock`, `Half past ${hr}`]),
          visual: { kind: 'geared-clock', mode: 'display', hour: hr, minute: 0 },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'time-oclock',
          inputMode: 'discover-clock',
          prompt: 'Wind the Geared Clock forward by "+1 hr" until it shows 4 o’clock!',
          spokenPrompt: 'Start at 2 o’clock and tap plus 1 hour until the clock shows 4 o’clock!',
          hintText: 'Tap +1 hr twice to reach 4 o’clock!',
          visual: { kind: 'geared-clock', mode: 'discover-set', startHour: 2, startMinute: 0, targetHour: 4, targetMinute: 0 },
        },
        questions,
      }
    }

    case 'mb-u16-l2': {
      const hours = [2, 6, 9, 1, 11, 4]
      const questions = hours.map((hr, i) => {
        const ans = `Half past ${hr}`
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'time-half-past',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: 'What time does the clock show?',
          spokenPrompt: 'Look at the long minute hand on 6! What time does this clock show?',
          hintText: `The minute hand is on 6 (half past), and the short hour hand is halfway past ${hr}!`,
          answer: ans,
          choices: shuffle([ans, `Half past ${(hr % 12) + 1}`, `${hr} o'clock`, `${(hr % 12) + 1} o'clock`]),
          visual: { kind: 'geared-clock', mode: 'display', hour: hr, minute: 30 },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'time-half-past',
          inputMode: 'discover-clock',
          prompt: 'Tap "+30 min" from 7 o’clock to watch the short hour hand glide halfway between 7 and 8 (Half past 7)!',
          spokenPrompt: 'Tap plus 30 minutes to see half past 7!',
          hintText: 'Tap +30 min once!',
          visual: { kind: 'geared-clock', mode: 'discover-set', startHour: 7, startMinute: 0, targetHour: 7, targetMinute: 30 },
        },
        questions,
      }
    }

    case 'mb-u16-l3': {
      const routines = [
        { q: 'Sam wakes up for school at...', hr: 7, min: 0, a: "7 o'clock", routine: '🌅 Wake Up' },
        { q: 'Sam eats lunch at...', hr: 12, min: 30, a: 'Half past 12', routine: '🥪 Lunch' },
        { q: 'Sam plays soccer at...', hr: 4, min: 0, a: "4 o'clock", routine: '⚽ Soccer' },
        { q: 'Sam eats dinner at...', hr: 6, min: 30, a: 'Half past 6', routine: '🍝 Dinner' },
        { q: 'Sam reads a bedtime book at...', hr: 8, min: 0, a: "8 o'clock", routine: '📖 Story' },
        { q: 'Sam goes to sleep at...', hr: 8, min: 30, a: 'Half past 8', routine: '🌙 Bedtime' },
      ]
      const questions = routines.map((rt, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'time-routines',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: `${rt.routine}: ${rt.q}`,
        spokenPrompt: `${rt.q} Look at the clock!`,
        hintText: rt.min === 30 ? `Minute hand on 6 means half past ${rt.hr}!` : `Minute hand on 12 means ${rt.hr} o'clock!`,
        answer: rt.a,
        choices: shuffle([rt.a, rt.min === 30 ? `${rt.hr} o'clock` : `Half past ${rt.hr}`, `${(rt.hr % 12) + 1} o'clock`, `Half past ${(rt.hr % 12) + 1}`]),
        visual: { kind: 'geared-clock', mode: 'display', hour: rt.hr, minute: rt.min, badge: rt.routine },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'time-routines',
          inputMode: 'discover-clock',
          prompt: 'Set the clock for Bedtime (Half past 8)!',
          spokenPrompt: 'Set the clock to half past 8 for bedtime!',
          hintText: 'Use +1 hr and +30 min until you reach 8:30!',
          visual: { kind: 'geared-clock', mode: 'discover-set', startHour: 7, startMinute: 0, targetHour: 8, targetMinute: 30 },
        },
        questions,
      }
    }

    case 'mb-u16-l4':
    default: {
      const specs = [
        { q: 'Jump +2 hours each step:  1:00 → 3:00 → 5:00 → ?', a: "7 o'clock", hr: 5, min: 0, choices: ["6 o'clock", "7 o'clock", "8 o'clock", 'Half past 6'] },
        { q: 'Jump BACK 30 min:  12:30 → 12:00 → 11:30 → ?', a: "11 o'clock", hr: 11, min: 30, choices: ["11 o'clock", "10 o'clock", 'Half past 10', 'Half past 11'] },
        { q: 'Jump +3 hours across 12!  7:00 → 10:00 → 1:00 → ?', a: "4 o'clock", hr: 1, min: 0, choices: ["3 o'clock", "4 o'clock", "5 o'clock", "12 o'clock"] },
        { q: 'Jump BACK 1 hour 30 min:  3:00 → 1:30 → 12:00 → ?', a: 'Half past 10', hr: 12, min: 0, choices: ['Half past 10', "10 o'clock", 'Half past 11', "11 o'clock"] },
        { q: 'What time is 1 hour AFTER Half past 11?', a: 'Half past 12', hr: 11, min: 30, choices: ['Half past 12', "12 o'clock", 'Half past 10', "1 o'clock"] },
        { q: 'What time is 30 minutes AFTER Half past 4?', a: "5 o'clock", hr: 4, min: 30, choices: ["5 o'clock", 'Half past 5', "4 o'clock", 'Half past 4'] },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'time-jumps',
        alwaysShowVisual: i < 3,
        inputMode: 'choice',
        prompt: sp.q,
        spokenPrompt: sp.q.replace('?', 'what time'),
        hintText: 'Follow the jump on the clock face—after 12 comes 1!',
        answer: sp.a,
        choices: shuffle(sp.choices),
        visual: { kind: 'geared-clock', mode: 'display', hour: sp.hr, minute: sp.min },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'time-jumps',
          inputMode: 'discover-clock',
          prompt: 'Jump across 12! Start at 10 o’clock and tap "+1 hr" 3 times to see what 10 + 3 hours equals!',
          spokenPrompt: 'Start at 10 o’clock and jump forward 3 hours across 12!',
          hintText: '11, 12, then 1 o’clock!',
          visual: { kind: 'geared-clock', mode: 'discover-set', startHour: 10, startMinute: 0, targetHour: 1, targetMinute: 0 },
        },
        questions,
      }
    }
  }
}
