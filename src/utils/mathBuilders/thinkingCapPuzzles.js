// Phase 1–5 Thinking Cap Lab Puzzles (41 Curated Logic & Olympiad Puzzles)
// Drawn from our Grade 1A/1B Foundations & Enrichment Curriculum, voice-ready for a 5-year-old.

import { THINKING_CAP_PHASE_2_TO_5 } from './thinkingCapPhase2to5.js'

const THINKING_CAP_PHASE_1 = [
  // ── UNIT 1 ────────────────────────────────────────────────────────────────
  {
    id: 'tc-u1-eggs',
    unitId: 'mb-u1',
    unitNumber: 1,
    tier: 'gentle',
    title: "Mother Hen's Eggs",
    icon: '🥚',
    type: 'multi-select',
    prompt:
      'Mother Hen’s eggs have numbers GREATER than 2 and LESS than 8. Tap all the eggs that belong to Mother Hen!',
    spokenPrompt:
      'Mother Hen’s eggs have numbers greater than 2 and less than 8. Tap every egg that belongs to Mother Hen!',
    hints: [
      'Check each egg: is it bigger than 2? If it is 0 or 2, leave it out!',
      'Is it also smaller than 8? Leave out 8, 9, and 10. That leaves 3 special eggs!',
    ],
    items: [4, 8, 2, 6, 7, 9, 0, 10],
    targetSet: [4, 6, 7],
    successText: 'Cluck-cluck hooray! 4, 6, and 7 are all greater than 2 and less than 8!',
  },
  {
    id: 'tc-u1-triangles',
    unitId: 'mb-u1',
    unitNumber: 1,
    tier: 'gentle',
    title: 'Growing Triangle Pattern',
    icon: '🔺',
    type: 'pattern-choice',
    prompt:
      'Look at how the triangles grow: 1, then 3, then 5. How many triangles belong in the next group?',
    spokenPrompt:
      'Look at the growing triangles: 1 triangle, then 3 triangles, then 5 triangles. How many triangles come next?',
    hints: [
      'Count how many new triangles get added each step: 1 to 3 is +2!',
      'Add 2 more to 5! What is 5 + 2?',
    ],
    groups: [1, 3, 5],
    choices: [6, 7, 8, 9],
    answer: 7,
    successText: 'Sharp eyes! Adding 2 triangles each time gives 1, 3, 5, 7!',
  },

  // ── UNIT 2 ────────────────────────────────────────────────────────────────
  {
    id: 'tc-u2-bag',
    unitId: 'mb-u2',
    unitNumber: 2,
    tier: 'gentle',
    title: 'Pick 3 from the Bag',
    icon: '🎒',
    type: 'bond-bag',
    prompt:
      'Pick 3 numbers from the bag that make a real Number Bond (two smaller numbers add up to the third)!',
    spokenPrompt:
      'Pick 3 numbers from the bag that form a number bond, where two numbers add up to the biggest one!',
    hints: [
      'Try picking two smaller numbers, add them together, and see if their sum is also in the bag!',
      'For Bag 1, check 3 + 4 or 3 + 5! For Bag 2, check pairs that make 10 or 9!',
    ],
    rounds: [
      { label: 'Bag 1', numbers: [3, 4, 5, 7, 8] },
      { label: 'Bag 2', numbers: [10, 2, 9, 1, 8] },
    ],
    successText: 'Awesome number-bond hunting! You spotted the hidden trios!',
  },
  {
    id: 'tc-u2-pyramid',
    unitId: 'mb-u2',
    unitNumber: 2,
    tier: 'stretch',
    title: 'Number-Bond Pyramid',
    icon: '🤡',
    type: 'pyramid-tiles',
    prompt:
      'Place 5 DIFFERENT numbers into the empty circles so every top circle equals the sum of the two circles right below it!',
    spokenPrompt:
      'Fill the pyramid with 5 different numbers so every circle equals the two circles below it added together!',
    hints: [
      'Look at the top: two middle numbers must add up to 10 (like 4 and 6, or 3 and 7)!',
      'The middle-bottom circle gets shared by BOTH sides! Try putting 1 or 2 in the bottom center.',
    ],
    challenges: [
      { id: 'pyr-10', label: 'Top = 10', top: 10, bank: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
      { id: 'pyr-9', label: 'Top = 9', top: 9, bank: [1, 2, 3, 4, 5, 6, 7, 8] },
    ],
    successText: 'Whoa, master architect! Every pyramid bond adds up perfectly!',
  },

  // ── UNIT 3 ────────────────────────────────────────────────────────────────
  {
    id: 'tc-u3-prizes',
    unitId: 'mb-u3',
    unitNumber: 3,
    tier: 'gentle',
    title: "Ivy & Reena's 10 Prizes",
    icon: '🎁',
    type: 'split-constraint',
    prompt:
      'Ivy and Reena share 10 prizes in all, and they do NOT have the same number. Find a way to split 10 prizes!',
    spokenPrompt:
      'Ivy and Reena have 10 prizes altogether, and they do not have the same number! Tap the buttons to split the 10 prizes fairly differently!',
    hints: [
      'Half of 10 is 5 and 5—that is the SAME number, so avoid 5 and 5!',
      'Try 6 for Ivy and 4 for Reena, or 7 and 3—there are lots of right answers!',
    ],
    total: 10,
    leftName: 'Ivy',
    rightName: 'Reena',
    successText: 'Super! There are 10 different unequal ways to split 10 prizes!',
  },
  {
    id: 'tc-u3-candles',
    unitId: 'mb-u3',
    unitNumber: 3,
    tier: 'stretch',
    title: 'Birthday Candle Detective',
    icon: '🕯️',
    type: 'step-eliminate',
    prompt:
      'Follow the 3 clues to cross out candles until only the mystery birthday candle remains!',
    spokenPrompt:
      'Let’s solve the birthday candle mystery! Follow each clue and tap the candles to cross out.',
    hints: [
      'Clue 1 asks for two numbers adding to 5 (look at 2 and 3).',
      'Clue 2 asks for two numbers adding to 10 (look at 4 and 6). Clue 3 removes the smaller of the last two!',
    ],
    candles: [2, 4, 6, 3, 5, 7],
    steps: [
      {
        clue: 'Clue 1: Cross out TWO candles that add up to 5.',
        type: 'pair-sum',
        targetSum: 5,
        count: 2,
      },
      {
        clue: 'Clue 2: Cross out TWO remaining candles that add up to 10.',
        type: 'pair-sum',
        targetSum: 10,
        count: 2,
      },
      {
        clue: 'Clue 3: Cross out the SMALLER candle that is left!',
        type: 'smaller-of-remaining',
        count: 1,
      },
    ],
    finalAnswer: 7,
    successText: 'Mystery solved! Candle #7 is the last candle standing!',
  },

  // ── UNIT 4 ────────────────────────────────────────────────────────────────
  {
    id: 'tc-u4-flags',
    unitId: 'mb-u4',
    unitNumber: 4,
    tier: 'gentle',
    title: 'Bug Flag Fact Family',
    icon: '🐞',
    type: 'flag-trio',
    prompt:
      'One sneaky bug holds 4 flags, but only 3 flags belong to the same Fact Family! Tap the 3 matching flags.',
    spokenPrompt:
      'Pick the 3 flags that belong together in one Fact Family, where two small numbers add up to the big number!',
    hints: [
      'The largest flag is always the whole! Find two smaller flags that add up to it.',
      'In Round 1, check 2 + 5 = 7. In Round 2, check 2 + 7 = 9!',
    ],
    rounds: [
      { label: 'Ladybug 1', flags: [5, 2, 7, 4], validTrio: [2, 5, 7] },
      { label: 'Beetle 2', flags: [6, 2, 9, 7], validTrio: [2, 7, 9] },
    ],
    successText: 'Bravo! Those 3 flags make a complete 4-equation Fact Family!',
  },
  {
    id: 'tc-u4-riddle',
    unitId: 'mb-u4',
    unitNumber: 4,
    tier: 'stretch',
    title: 'Mystery Pair Riddle',
    icon: '🔎',
    type: 'pair-meters',
    prompt:
      'Pick TWO numbers whose SUM is 8, and when you SUBTRACT them, the difference is LESS than 6!',
    spokenPrompt:
      'Pick two mystery numbers! When you add them, the answer must be 8. When you subtract them, the answer must be less than 6!',
    hints: [
      'Pairs that add to 8 are: 0+8, 1+7, 2+6, 3+5, and 4+4.',
      'Check 1 and 7: 7 − 1 = 6 (not less than 6!). Try numbers closer together like 3 & 5, 2 & 6, or 4 & 4!',
    ],
    targetSum: 8,
    maxDiffExclusive: 6,
    successText: 'Brilliant deduction! Both the Sum meter AND Difference meter lit up green!',
  },
]

export const THINKING_CAP_PUZZLES = [
  ...THINKING_CAP_PHASE_1,
  ...THINKING_CAP_PHASE_2_TO_5,
]

export function getThinkingCapPuzzlesForUnit(unitId) {
  return THINKING_CAP_PUZZLES.filter((p) => p.unitId === unitId)
}
