// Phase 5 Lesson Generators: Units 17–18 (Numbers to 100 & 2-Digit Mental Math, U.S. Money & Play-Store)
import { generateSmartMathChoices, shuffle } from '../randomEngine.js'

export function generatePhase5Lesson(lessonId) {
  switch (lessonId) {
    // ── UNIT 17: NUMBERS TO 100 & MENTAL 2-DIGIT ARITHMETIC ──────────────
    case 'mb-u17-l1': {
      const specs = [
        { q: '8 tens and 7 ones = ?', a: 87, t: 8, o: 7, hint: '8 tens is 80, plus 7 ones = 87!' },
        { q: 'Which numeral matches "seventy-four"?', a: 74, t: 7, o: 4, hint: 'Seventy is 7 tens, four is 4 ones!' },
        { q: '10 tens = ?', a: 100, t: 10, o: 0, hint: '10 tens make one hundred (100)!' },
        { q: 'Order from GREATEST to LEAST: 93, 68, 86. Which comes FIRST?', a: 93, t: 9, o: 3, choices: [93, 86, 68, 79], hint: '9 tens is biggest!' },
        { q: '6 tens + 15 ones = ? (Regroup 10 ones!)', a: 75, t: 7, o: 5, hint: '15 ones = 1 ten + 5 ones, so 6 + 1 = 7 tens and 5 ones = 75!' },
        { q: 'What is 10 LESS than 92?', a: 82, t: 9, o: 2, hint: 'Take 1 from the tens place: 92 − 10 = 82!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'u100-place-value',
        alwaysShowVisual: i < 2,
        inputMode: sp.choices ? 'choice' : (i < 3 ? 'choice' : 'numpad'),
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices || generateSmartMathChoices(sp.a, { min: 40, max: 100 }),
        visual: { kind: 'base10-chart', mode: 'display', tens: sp.t, ones: sp.o },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u100-place-value',
          inputMode: 'discover-base10',
          prompt: 'Build 64 on the chart! Add 6 Ten-Rods and 4 Ones.',
          spokenPrompt: 'Build 64 using 6 tens and 4 ones!',
          hintText: 'Tap +1 Ten six times and +1 One four times!',
          visual: { kind: 'base10-chart', mode: 'discover-build', targetTens: 6, targetOnes: 4 },
        },
        questions,
      }
    }

    case 'mb-u17-l2': {
      const specs = [
        { q: 'On the 100-chart, start at 45 and hop DOWN 1 row (+10). Where do you land?', a: 55, start: 45, hint: 'Hopping down 1 row adds +10: 45 + 10 = 55!' },
        { q: 'Start at 39 and hop DOWN 3 rows (+30). Where do you land?', a: 69, start: 39, hint: '39 → 49 → 59 → 69!' },
        { q: 'Start at 95 and hop UP 2 rows (−20). Where do you land?', a: 75, start: 95, hint: 'Hopping up subtracts 10 each row: 95 → 85 → 75!' },
        { q: 'Checkpoint Path:  59 + 10 − 1 − 10 = ?', a: 58, start: 59, hint: '59 → 69 → 68 → 58!' },
        { q: 'What is 20 LESS than 98?', a: 78, start: 98, hint: 'Jump UP 2 rows on the 100-chart: 98 − 20 = 78!' },
        { q: 'What is 30 MORE than 62?', a: 92, start: 62, hint: 'Jump DOWN 3 rows: 62 + 30 = 92!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'u100-chart-hops',
        alwaysShowVisual: i < 3,
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: generateSmartMathChoices(sp.a, { min: 20, max: 100 }),
        visual: { kind: 'hundred-chart', mode: 'display', startNum: sp.start },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u100-chart-hops',
          inputMode: 'discover-hundred',
          prompt: '100-Chart Hopper! Start at 43 and tap "↓ +10" twice then "→ +1" once to land on 64!',
          spokenPrompt: 'Hop on the 100-chart from 43 to 64! Tap down plus 10 twice and right plus 1 once!',
          hintText: '43 → 53 → 63 → 64!',
          visual: { kind: 'hundred-chart', mode: 'discover-hop', startNum: 43, targetNum: 64 },
        },
        questions,
      }
    }

    case 'mb-u17-l3': {
      const pairs = [
        [25, 14], [44, 20], [67, 5], [48, 16], [37, 38], [65, 29],
      ]
      const questions = pairs.map(([a, b], i) => {
        const sum = a + b
        const bTens = Math.floor(b / 10) * 10
        const bOnes = b % 10
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'u100-add-2d',
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `Add tens first, then ones:  ${a} + ${b} = ?`,
          spokenPrompt: `Solve ${a} plus ${b} mentally by adding tens first, then ones!`,
          hintText: bTens > 0
            ? `${a} + ${bTens} = ${a + bTens}, then + ${bOnes} = ${sum}!`
            : `Look at ones: ${a % 10} + ${b} = ${(a % 10) + b}, so ${a} + ${b} = ${sum}!`,
          answer: sum,
          choices: generateSmartMathChoices(sum, { min: 30, max: 100, a, b }),
          visual: { kind: 'base10-chart', mode: 'mental-split', a, b, op: '+' },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u100-add-2d',
          inputMode: 'choice',
          prompt: 'Left-to-Right Mental Math! For 48 + 16: first do 48 + 10 = 58. Now add 6: 58 + 6 = ?',
          spokenPrompt: 'For 48 plus 16, jump plus 10 to 58, then add 6! What is 58 plus 6?',
          hintText: '58 + 2 = 60, plus 4 more = 64!',
          answer: 64,
          choices: [54, 62, 64, 74],
          visual: { kind: 'base10-chart', mode: 'mental-split', a: 48, b: 16, op: '+' },
        },
        questions,
      }
    }

    case 'mb-u17-l4': {
      const pairs = [
        [36, 13], [57, 30], [46, 8], [43, 17], [60, 28], [73, 47],
      ]
      const questions = pairs.map(([a, b], i) => {
        const diff = a - b
        const bTens = Math.floor(b / 10) * 10
        const bOnes = b % 10
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'u100-sub-2d',
          inputMode: i < 3 ? 'choice' : 'numpad',
          prompt: `Subtract tens first, then ones:  ${a} − ${b} = ?`,
          spokenPrompt: `Solve ${a} minus ${b} mentally by subtracting tens first, then ones!`,
          hintText: bTens > 0
            ? `${a} − ${bTens} = ${a - bTens}, then − ${bOnes} = ${diff}!`
            : `Think: 16 − 8 = 8, so ${a} − ${b} = ${diff}!`,
          answer: diff,
          choices: generateSmartMathChoices(diff, { min: 10, max: 70, a, b }),
          visual: { kind: 'base10-chart', mode: 'mental-split', a, b, op: '−' },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u100-sub-2d',
          inputMode: 'choice',
          prompt: 'Left-to-Right Subtraction! For 73 − 47: first do 73 − 40 = 33. Now subtract 7: 33 − 7 = ?',
          spokenPrompt: 'For 73 minus 47, subtract 40 first to get 33, then subtract 7!',
          hintText: '33 − 3 = 30, minus 4 more = 26!',
          answer: 26,
          choices: [24, 26, 36, 16],
          visual: { kind: 'base10-chart', mode: 'mental-split', a: 73, b: 47, op: '−' },
        },
        questions,
      }
    }

    case 'mb-u17-l5': {
      const stories = [
        { q: 'I have 25 chocolates. Monica has 17 MORE than me. How many chocolates do we have ALTOGETHER?', a: 67, hint: 'Step 1: Monica has 25 + 17 = 42. Step 2: Together = 25 + 42 = 67!', barA: 42, barB: 25 },
        { q: 'Leo collected 34 shells. Mia collected 12 FEWER than Leo. How many did they collect in ALL?', a: 56, hint: 'Step 1: Mia has 34 − 12 = 22. Step 2: 34 + 22 = 56!', barA: 34, barB: 22 },
        { q: 'A baker made 50 buns. She sold 18 in the morning and 15 in the afternoon. How many left?', a: 17, hint: '50 − 18 = 32, then 32 − 15 = 17!', barA: 50, barB: 33 },
        { q: '28 boys and 34 girls are on a bus. 12 kids get off. How many kids are still on the bus?', a: 50, hint: '28 + 34 = 62 kids total. Then 62 − 12 = 50!', barA: 62, barB: 12 },
        { q: 'Emma has 19 stickers. Sam has 15 MORE than Emma. How many stickers altogether?', a: 53, hint: 'Sam has 19 + 15 = 34. Together: 19 + 34 = 53!', barA: 34, barB: 19 },
        { q: 'A book has 80 pages. Zoe read 26 on Monday and 24 on Tuesday. How many pages left to read?', a: 30, hint: '26 + 24 = 50 read! 80 − 50 = 30 pages left!', barA: 80, barB: 50 },
      ]
      const questions = stories.map((st, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'u100-2step-stories',
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: st.q,
        spokenPrompt: st.q,
        hintText: st.hint,
        answer: st.a,
        choices: generateSmartMathChoices(st.a, { min: 15, max: 95 }),
        visual: { kind: 'compare-bar', a: st.barA, b: st.barB, labelA: `Part 1 (${st.barA})`, labelB: `Part 2 (${st.barB})` },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'u100-2step-stories',
          inputMode: 'choice',
          prompt: '2-Step Story: Max has 20 cards. Maya has 15 MORE than Max. First find Maya’s cards (20+15=35). How many ALTOGETHER?',
          spokenPrompt: 'Max has 20 cards and Maya has 15 more than Max, which is 35. How many cards altogether?',
          hintText: '20 + 35 = 55!',
          answer: 55,
          choices: [35, 45, 55, 65],
          visual: { kind: 'compare-bar', a: 35, b: 20, labelA: 'Maya (35)', labelB: 'Max (20)' },
        },
        questions,
      }
    }

    // ── UNIT 18: U.S. MONEY & PLAY-STORE ─────────────────────────────────
    case 'mb-u18-l1': {
      const sets = [
        { coins: { 50: 1, 10: 3 }, a: 80, hint: 'Start with the biggest coin: 50¢ + 10¢ + 10¢ + 10¢ = 80¢!' },
        { coins: { 25: 3, 10: 2 }, a: 95, hint: '25, 50, 75 + 10 = 85 + 10 = 95¢!' },
        { coins: { 50: 1, 25: 1, 10: 1, 1: 2 }, a: 87, hint: '50 + 25 = 75, + 10 = 85, + 2 = 87¢!' },
        { coins: { 25: 2, 5: 3 }, a: 65, hint: '25 + 25 = 50, plus three nickels (5, 10, 15) = 65¢!' },
        { coins: { 10: 4, 5: 2, 1: 4 }, a: 54, hint: '4 dimes = 40¢, 2 nickels = 10¢, 4 pennies = 4¢ → 54¢!' },
        { coins: { 25: 4 }, a: 100, hint: 'Four quarters make 100¢ = $1!' },
      ]
      const questions = sets.map((s, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'money-coins',
        alwaysShowVisual: true,
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: 'Count the coins (in cents ¢):',
        spokenPrompt: 'Count the coins starting with the biggest value first! How many cents?',
        hintText: s.hint,
        answer: s.a,
        choices: generateSmartMathChoices(s.a, { min: 25, max: 100 }),
        visual: { kind: 'money-register', mode: 'display-coins', coins: s.coins },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'money-coins',
          inputMode: 'discover-money',
          prompt: 'Play-Store Coins! Tap coins to put EXACTLY 65¢ onto the checkout tray!',
          spokenPrompt: 'Tap the coins to pay exactly 65 cents on the checkout tray!',
          hintText: 'Try two quarters (50¢) + one dime (10¢) + one nickel (5¢)!',
          visual: { kind: 'money-register', mode: 'discover-pay', unit: 'cents', target: 65 },
        },
        questions,
      }
    }

    case 'mb-u18-l2': {
      const sets = [
        { bills: { 10: 2, 5: 1, 1: 3 }, a: 28, hint: '$10 + $10 + $5 = $25, plus three $1s = $28!' },
        { bills: { 20: 1, 10: 1, 1: 4 }, a: 34, hint: '$20 + $10 + $4 = $34!' },
        { bills: { 10: 5, 1: 2 }, a: 52, hint: 'Five $10 bills = $50, plus $2 = $52!' },
        { bills: { 5: 3, 1: 4 }, a: 19, hint: '5, 10, 15 + 4 = $19!' },
        { bills: { 20: 2, 5: 1, 1: 1 }, a: 46, hint: '$20 + $20 + $5 + $1 = $46!' },
        { bills: { 10: 3, 5: 2, 1: 5 }, a: 45, hint: '$30 + $10 + $5 = $45!' },
      ]
      const questions = sets.map((s, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'money-bills',
        alwaysShowVisual: true,
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: 'Count the dollar bills ($):',
        spokenPrompt: 'Count the dollar bills! How many dollars?',
        hintText: s.hint,
        answer: s.a,
        choices: generateSmartMathChoices(s.a, { min: 10, max: 65 }),
        visual: { kind: 'money-register', mode: 'display-bills', bills: s.bills },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'money-bills',
          inputMode: 'discover-money',
          prompt: 'Buy the Badminton Racket for $17! Tap dollar bills to load EXACTLY $17!',
          spokenPrompt: 'Tap the dollar bills to pay exactly 17 dollars for the badminton racket!',
          hintText: 'Try $10 + $5 + $1 + $1 = $17!',
          visual: { kind: 'money-register', mode: 'discover-pay', unit: 'dollars', target: 17 },
        },
        questions,
      }
    }

    case 'mb-u18-l3': {
      const specs = [
        { q: 'Juice costs 75¢. You have 1 quarter, 2 dimes, and 2 pennies (47¢). Is that ENOUGH?', a: 'No', choices: ['Yes', 'No'], coins: { 25: 1, 10: 2, 1: 2 }, hint: '47¢ is less than 75¢—not enough!' },
        { q: 'A Train Set costs $27. You have $10 + three $5s + four $1s ($29). Is that ENOUGH?', a: 'Yes', choices: ['Yes', 'No'], bills: { 10: 1, 5: 3, 1: 4 }, hint: '$29 is more than $27—yes, enough!' },
        { q: 'Toothbrush costs 90¢. You have 3 quarters, 1 dime, and 2 nickels (95¢). Is that ENOUGH?', a: 'Yes', choices: ['Yes', 'No'], coins: { 25: 3, 10: 1, 5: 2 }, hint: '75 + 10 + 10 = 95¢, which is enough for 90¢!' },
        { q: 'Peter has 3 nickels (15¢), John has 2 dimes (20¢), David has 1 quarter (25¢). Who has the MOST?', a: 'David', choices: ['Peter', 'John', 'David'], coins: { 25: 1 }, hint: '15¢ < 20¢ < 25¢—David has the most!' },
        { q: 'Purse A has $10 + three $1s ($13). Purse B has two $10s + $5 ($25). Which has MORE?', a: 'Purse B', choices: ['Purse A', 'Purse B'], bills: { 10: 2, 5: 1 }, hint: '$25 > $13!' },
        { q: 'A toy costs 80¢. You have 50¢ + 10¢ + 5¢ (65¢). How many MORE cents do you need?', a: 15, coins: { 50: 1, 10: 1, 5: 1 }, hint: '80¢ − 65¢ = 15¢ more!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'money-afford',
        alwaysShowVisual: true,
        inputMode: sp.choices ? 'choice' : 'numpad',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices,
        visual: sp.bills
          ? { kind: 'money-register', mode: 'display-bills', bills: sp.bills }
          : { kind: 'money-register', mode: 'display-coins', coins: sp.coins },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'money-afford',
          inputMode: 'choice',
          prompt: 'You have 1 quarter (25¢) and 2 dimes (20¢). Can you buy a 50¢ sticker?',
          spokenPrompt: 'You have 1 quarter and 2 dimes. Can you afford a 50 cent sticker?',
          hintText: '25¢ + 20¢ = 45¢, which is less than 50¢!',
          answer: 'No (Only 45¢)',
          choices: ['Yes', 'No (Only 45¢)'],
          visual: { kind: 'money-register', mode: 'display-coins', coins: { 25: 1, 10: 2 } },
        },
        questions,
      }
    }

    case 'mb-u18-l4':
    default: {
      const specs = [
        { q: 'You pay with a $20 bill for a $13 book. How much CHANGE do you get back?', a: 7, hint: '$20 − $13 = $7 change!', bills: { 20: 1 } },
        { q: 'You pay $1 (100¢) for an 85¢ ball. How many cents change?', a: 15, hint: '100¢ − 85¢ = 15¢!', coins: { 50: 1, 25: 1, 10: 1 } },
        { q: 'Brian spent EXACTLY $1 (100¢). Menu: Ice Cream 65¢, Apple 45¢, Cake 35¢. Which pair did he buy?', a: 'Ice Cream & Cake', choices: ['Ice Cream & Cake', 'Ice Cream & Apple', 'Apple & Cake'], hint: '65¢ + 35¢ = 100¢ = $1!', coins: { 50: 1, 25: 1, 25: 2 } },
        { q: 'Two pears cost 40¢ EACH. How much for both pears?', a: 80, hint: '40¢ + 40¢ = 80¢!', coins: { 25: 2, 10: 3 } },
        { q: 'Nathan pays $5 for 1 toy and gets $3 change. What did the toy cost?', a: 2, hint: '$5 − $3 = $2!', bills: { 5: 1 } },
        { q: 'Sam paid four $5 bills ($20) and had $14 left in his wallet. How much did he have AT FIRST?', a: 34, hint: 'Work backwards! $20 spent + $14 left = $34 at first!', bills: { 5: 4 } },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'money-change',
        inputMode: sp.choices ? 'choice' : (i < 3 ? 'choice' : 'numpad'),
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices || generateSmartMathChoices(sp.a, { min: 1, max: 90 }),
        visual: sp.bills
          ? { kind: 'money-register', mode: 'display-bills', bills: sp.bills }
          : { kind: 'money-register', mode: 'display-coins', coins: sp.coins },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'money-change',
          inputMode: 'choice',
          prompt: 'Making Change: You have $10 and spend $6 on a puzzle. How much change do you get?',
          spokenPrompt: 'You pay with 10 dollars for a 6 dollar puzzle. How much change do you get back?',
          hintText: '$10 − $6 = $4!',
          answer: 4,
          choices: [3, 4, 5, 6],
          visual: { kind: 'money-register', mode: 'display-bills', bills: { 10: 1 } },
        },
        questions,
      }
    }
  }
}
