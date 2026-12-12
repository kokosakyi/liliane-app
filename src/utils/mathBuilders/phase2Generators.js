// Phase 2 Lesson Generators: Units 5–7 (2D/3D Shapes, Ordinals & Position, Length & Balance Weight)
import { generateSmartMathChoices, randomInt, shuffle } from '../randomEngine.js'

const SHAPE_BANK = [
  { name: 'Circle', sides: 0, corners: 0, key: 'circle' },
  { name: 'Triangle', sides: 3, corners: 3, key: 'triangle' },
  { name: 'Square', sides: 4, corners: 4, key: 'square' },
  { name: 'Rectangle', sides: 4, corners: 4, key: 'rectangle' },
]

const SOLID_BANK = [
  { name: 'Sphere', key: 'sphere', canRoll: true, canSlide: false, canStack: false },
  { name: 'Cube', key: 'cube', canRoll: false, canSlide: true, canStack: true },
  { name: 'Cylinder', key: 'cylinder', canRoll: true, canSlide: true, canStack: true },
  { name: 'Cone', key: 'cone', canRoll: true, canSlide: true, canStack: false },
  { name: 'Pyramid', key: 'pyramid', canRoll: false, canSlide: true, canStack: false },
  { name: 'Rectangular Prism', key: 'prism', canRoll: false, canSlide: true, canStack: true },
]

const ORDINAL_WORDS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th']
const QUEUE_CRITTERS = ['🐰', '🦊', '🐼', '🐸', '🦁', '🐯', '🐥', '🐢', '🦄', '🐨']

export function generatePhase2Lesson(lessonId) {
  switch (lessonId) {
    // ── UNIT 5: SHAPES & PATTERNS ────────────────────────────────────────
    case 'mb-u5-l1': {
      const shapes = shuffle(SHAPE_BANK)
      const qList = [
        ...shapes.slice(0, 3).map((sh, i) => ({
          id: `${lessonId}-practice-${i}`,
          stage: 'practice',
          skillTag: 'shapes-2d-sides',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: `Which plane shape is shown here${i === 1 ? ' (even though it is tilted!)' : ''}?`,
          spokenPrompt: `Look at the shape! Which shape is it?`,
          hintText: `${sh.name} has ${sh.sides} sides and ${sh.corners} corners!`,
          answer: sh.name,
          choices: shuffle(SHAPE_BANK.map((s) => s.name)),
          visual: { kind: 'shape-lab', mode: 'plane-2d', shape: sh.key, rotated: i === 1 },
        })),
        ...['triangle', 'square', 'circle'].map((k, i) => {
          const sh = SHAPE_BANK.find((s) => s.key === k)
          const askCorners = i === 1
          const val = askCorners ? sh.corners : sh.sides
          return {
            id: `${lessonId}-master-${i}`,
            stage: 'master',
            skillTag: 'shapes-2d-sides',
            alwaysShowVisual: true,
            inputMode: 'numpad',
            prompt: `How many ${askCorners ? 'corners' : 'sides'} does this ${sh.name.toLowerCase()} have?`,
            spokenPrompt: `Count carefully! How many ${askCorners ? 'corners' : 'sides'} does this ${sh.name.toLowerCase()} have?`,
            hintText: `Touch each straight edge or corner of the ${sh.name.toLowerCase()} as you count.`,
            answer: val,
            visual: { kind: 'shape-lab', mode: 'plane-2d', shape: sh.key, rotated: i === 0 },
          }
        }),
      ]
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'shapes-2d-sides',
          inputMode: 'discover-shape-lab',
          prompt: 'Tap any 2D shape below to inspect its sides and corners—even when tilted!',
          spokenPrompt: 'Tap each 2D shape to see its sides and corners! Notice how a tilted square is still a square.',
          hintText: 'Tap 2 different shapes to unlock Practice!',
          visual: { kind: 'shape-lab', mode: 'discover-2d' },
        },
        questions: qList,
      }
    }

    case 'mb-u5-l2': {
      const scenes = [
        { name: 'Sailboat', parts: { triangle: 3, rectangle: 2, square: 2, circle: 1 } },
        { name: 'Toy Truck', parts: { triangle: 1, rectangle: 2, square: 1, circle: 2 } },
        { name: 'Rocket', parts: { triangle: 3, rectangle: 1, square: 2, circle: 2 } },
      ]
      const askTargets = ['triangle', 'circle', 'square']
      const practice = scenes.map((sc, i) => {
        const targetKey = askTargets[i]
        const ans = sc.parts[targetKey]
        return {
          id: `${lessonId}-practice-${i}`,
          stage: 'practice',
          skillTag: 'shapes-sort-compose',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: `Look at the ${sc.name}! How many ${targetKey}s were used to build it?`,
          spokenPrompt: `Look at the ${sc.name}! Count how many ${targetKey}s you see inside it.`,
          hintText: `Point to each ${targetKey} in the ${sc.name} picture!`,
          answer: ans,
          choices: generateSmartMathChoices(ans, { min: 0, max: 6 }),
          visual: { kind: 'shape-lab', mode: 'composite', scene: sc.name.toLowerCase(), parts: sc.parts },
        }
      })
      const master = [
        {
          id: `${lessonId}-master-0`,
          stage: 'master',
          skillTag: 'shapes-sort-compose',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: 'If you fold a square straight down the middle, what two identical shapes do you get?',
          spokenPrompt: 'If you fold a square straight down the middle, what two identical shapes do you make?',
          hintText: 'Each half is taller than it is wide—with 4 square corners!',
          answer: '2 Rectangles',
          choices: shuffle(['2 Rectangles', '2 Circles', '2 Triangles', '4 Circles']),
          visual: { kind: 'shape-lab', mode: 'fold-square' },
        },
        {
          id: `${lessonId}-master-1`,
          stage: 'master',
          skillTag: 'shapes-sort-compose',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: 'How are these shapes sorted: Group 1 = {big circle, big square} vs Group 2 = {small circle, small square}?',
          spokenPrompt: 'Look at the two groups! Were they sorted by shape, by size, or by color?',
          hintText: 'Both groups have circles AND squares, so look at how big they are!',
          answer: 'By Size',
          choices: shuffle(['By Size', 'By Shape', 'By Color']),
          visual: { kind: 'shape-lab', mode: 'sort-size' },
        },
        {
          id: `${lessonId}-master-2`,
          stage: 'master',
          skillTag: 'shapes-sort-compose',
          alwaysShowVisual: true,
          inputMode: 'numpad',
          prompt: 'Count ALL shapes (triangles + rectangles + squares + circles) in this Rocket!',
          spokenPrompt: 'Count every single shape used to build this Rocket!',
          hintText: 'Add 3 + 1 + 2 + 2!',
          answer: 8,
          visual: { kind: 'shape-lab', mode: 'composite', scene: 'rocket', parts: scenes[2].parts },
        },
      ]
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'shapes-sort-compose',
          inputMode: 'discover-shape-lab',
          prompt: 'Tap the shapes to build a Toy Rocket and see how plane shapes fit together!',
          spokenPrompt: 'Tap the shapes to assemble the Toy Rocket!',
          hintText: 'Tap each missing part to place it onto the rocket!',
          visual: { kind: 'shape-lab', mode: 'discover-compose' },
        },
        questions: [...practice, ...master],
      }
    }

    case 'mb-u5-l3': {
      const picks = shuffle(SOLID_BANK)
      const practice = picks.slice(0, 3).map((sol, i) => ({
        id: `${lessonId}-practice-${i}`,
        stage: 'practice',
        skillTag: 'solids-3d-physics',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: `What 3D solid shape is this?`,
        spokenPrompt: `Look at this 3D solid! What is it called?`,
        hintText: sol.canRoll ? 'Notice its curved face—it can roll!' : 'Notice its flat faces and sharp corners!',
        answer: sol.name,
        choices: shuffle([sol.name, ...SOLID_BANK.filter((s) => s.name !== sol.name).slice(0, 3).map((s) => s.name)]),
        visual: { kind: 'shape-lab', mode: 'solid-3d', solid: sol.key },
      }))
      const master = [
        {
          id: `${lessonId}-master-0`,
          stage: 'master',
          skillTag: 'solids-3d-physics',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: 'Which 3D solid can ONLY roll (it cannot stack or slide flat)?',
          spokenPrompt: 'Which 3D solid can roll easily, but cannot stack or slide flat?',
          hintText: 'Think of a round ball!',
          answer: 'Sphere',
          choices: shuffle(['Sphere', 'Cube', 'Rectangular Prism', 'Pyramid']),
          visual: { kind: 'shape-lab', mode: 'solid-3d', solid: 'sphere' },
        },
        {
          id: `${lessonId}-master-1`,
          stage: 'master',
          skillTag: 'solids-3d-physics',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: 'Which 3D solid can BOTH roll on its side AND stack upright like a soup can?',
          spokenPrompt: 'Which solid can both roll like a wheel and stack like a soup can?',
          hintText: 'It has two flat circle ends and one curved side!',
          answer: 'Cylinder',
          choices: shuffle(['Cylinder', 'Sphere', 'Pyramid', 'Cone']),
          visual: { kind: 'shape-lab', mode: 'solid-3d', solid: 'cylinder' },
        },
        {
          id: `${lessonId}-master-2`,
          stage: 'master',
          skillTag: 'solids-3d-physics',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: 'A Cube has flat square faces. Can a Cube roll down a ramp, or does it slide & stack?',
          spokenPrompt: 'Can a cube roll, or does it slide and stack?',
          hintText: 'Flat faces slide and stack—only curved faces roll!',
          answer: 'Slide & Stack',
          choices: ['Slide & Stack', 'Roll Only', 'Neither'],
          visual: { kind: 'shape-lab', mode: 'solid-3d', solid: 'cube' },
        },
      ]
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'solids-3d-physics',
          inputMode: 'discover-shape-lab',
          prompt: '3D Physics Toybox! Tap Roll, Slide, and Stack on the ramp to test different 3D solids!',
          spokenPrompt: 'Welcome to the 3D Physics Toybox! Tap a solid and test whether it rolls, slides, or stacks!',
          hintText: 'Try testing at least 2 solids on the ramp!',
          visual: { kind: 'shape-lab', mode: 'discover-3d-ramp' },
        },
        questions: [...practice, ...master],
      }
    }

    case 'mb-u5-l4': {
      const patterns = [
        { seq: ['circle', 'triangle', 'circle', 'triangle', 'circle'], next: 'Triangle', label: 'Circle, Triangle, Circle, Triangle, Circle, ?' },
        { seq: ['square', 'square', 'circle', 'square', 'square'], next: 'Circle', label: 'Square, Square, Circle, Square, Square, ?' },
        { seq: ['triangle', 'square', 'circle', 'triangle', 'square'], next: 'Circle', label: 'Triangle, Square, Circle, Triangle, Square, ?' },
        { seq: ['circle', 'rectangle', 'circle', 'rectangle', 'circle'], next: 'Rectangle', label: 'Circle, Rectangle, Circle, Rectangle, Circle, ?' },
        { seq: ['triangle', 'triangle', 'square', 'triangle', 'triangle'], next: 'Square', label: 'Triangle, Triangle, Square, Triangle, Triangle, ?' },
        { seq: ['square', 'circle', 'triangle', 'square', 'circle'], next: 'Triangle', label: 'Square, Circle, Triangle, Square, Circle, ?' },
      ]
      const questions = patterns.map((pat, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'shape-patterns',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: `What shape comes NEXT in this pattern?`,
        spokenPrompt: `Say the pattern out loud: ${pat.label}. What comes next?`,
        hintText: 'Find the repeating group of 2 or 3 shapes at the start!',
        answer: pat.next,
        choices: shuffle(['Circle', 'Triangle', 'Square', 'Rectangle']),
        visual: { kind: 'shape-lab', mode: 'pattern', sequence: pat.seq },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'shape-patterns',
          inputMode: 'discover-shape-lab',
          prompt: 'Tap the missing tile to complete the repeating AB / AAB shape pattern!',
          spokenPrompt: 'Tap the glowing shape that finishes the repeating pattern!',
          hintText: 'Look at the pattern rhythm: Circle, Triangle, Circle, Triangle!',
          visual: { kind: 'shape-lab', mode: 'discover-pattern' },
        },
        questions,
      }
    }

    // ── UNIT 6: ORDINALS & POSITION ──────────────────────────────────────
    case 'mb-u6-l1': {
      const critters = shuffle(QUEUE_CRITTERS).slice(0, 7)
      const items = [0, 1, 2, 3, 4, 5].map((i) => {
        const fromRight = i % 2 === 1
        const pos = randomInt(2, 6)
        const targetIdx = fromRight ? critters.length - pos : pos - 1
        return { fromRight, pos, targetEmoji: critters[targetIdx] }
      })
      const questions = items.map((it, i) => {
        const dirWord = it.fromRight ? 'right' : 'left'
        const ord = ORDINAL_WORDS[it.pos - 1]
        return {
          id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
          stage: i < 3 ? 'practice' : 'master',
          skillTag: 'ordinals-left-right',
          alwaysShowVisual: true,
          inputMode: 'choice',
          prompt: `Which friend is ${ord} from the ${dirWord.toUpperCase()}?`,
          spokenPrompt: `Look for the 1st flag! Which friend is ${ord} from the ${dirWord}?`,
          hintText: `Start counting "1st, 2nd..." from the ${dirWord} end where the 1st flag is!`,
          answer: it.targetEmoji,
          choices: shuffle([
            it.targetEmoji,
            ...critters.filter((c) => c !== it.targetEmoji).slice(0, 3),
          ]),
          visual: { kind: 'queue-stage', mode: 'parade', critters, anchor: dirWord },
        }
      })
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'ordinals-left-right',
          inputMode: 'discover-queue',
          prompt: 'Flip the 1st Flag between Left and Right, then tap the 4th friend from the RIGHT!',
          spokenPrompt: 'Try flipping the 1st flag from left to right! Then tap the 4th friend from the right!',
          hintText: 'Set the 1st flag to Right, then count 1st, 2nd, 3rd, 4th from the right!',
          visual: { kind: 'queue-stage', mode: 'discover-parade', critters: critters.slice(0, 6), targetPos: 4, anchor: 'right' },
        },
        questions,
      }
    }

    case 'mb-u6-l2': {
      const lineup = ['🐰', '🦊', '🐼', '🐸', '🦁']
      const names = ['Bunny', 'Fox', 'Panda', 'Frog', 'Lion']
      const prompts = [
        { q: 'Everyone is walking toward the pool on the RIGHT. Who is right BEFORE Panda?', a: 'Frog', hint: 'Walking right means Frog is ahead of Panda!' },
        { q: 'Who is BETWEEN Fox and Frog?', a: 'Panda', hint: 'Look right in the middle of Fox and Frog!' },
        { q: 'Who is right AFTER Bunny in line (walking right)?', a: 'Fox', hint: 'Bunny is at the back; Fox is right in front? Wait—who is behind Fox?' },
        { q: 'Who is 1st in line reaching the pool on the RIGHT?', a: 'Lion', hint: 'The line faces the pool on the right!' },
        { q: 'Who is BETWEEN Bunny and Panda?', a: 'Fox', hint: 'Find Bunny and Panda—who stands between them?' },
        { q: 'Who is 3rd from the pool (counting back from Lion)?', a: 'Panda', hint: 'Lion is 1st, Frog is 2nd, Panda is 3rd!' },
      ]
      // Make prompt 2 crystal clear:
      prompts[2] = {
        q: 'If Lion is 1st at the pool on the RIGHT, who is right AFTER Lion (2nd in line)?',
        a: 'Frog',
        hint: 'Look directly behind Lion!',
      }
      const questions = prompts.map((p, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'ordinals-queue',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: p.q,
        spokenPrompt: p.q,
        hintText: p.hint,
        answer: p.a,
        choices: shuffle([p.a, ...names.filter((n) => n !== p.a).slice(0, 3)]),
        visual: { kind: 'queue-stage', mode: 'labeled-line', critters: lineup, labels: names, facing: 'right' },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'ordinals-queue',
          inputMode: 'discover-queue',
          prompt: 'Tap the friend who is BETWEEN Fox and Frog!',
          spokenPrompt: 'Tap the animal standing right between Fox and Frog!',
          hintText: 'Look in the middle between Fox and Frog!',
          visual: { kind: 'queue-stage', mode: 'discover-between', critters: lineup, labels: names, targetIdx: 2 },
        },
        questions,
      }
    }

    case 'mb-u6-l3': {
      // 2D Bookshelf Grid: Top (Above Clock), Middle (Clock), Bottom (Under Clock) + Left/Right (Next to)
      const qSpecs = [
        { q: 'Which toy is ABOVE the Clock?', a: '🚀 Rocket', choices: ['🚀 Rocket', '🧸 Bear', '⚽ Ball', '📚 Books'], hint: 'Look straight UP from the Clock!' },
        { q: 'Which toy is BELOW (under) the Clock?', a: '⚽ Ball', choices: ['⚽ Ball', '🚀 Rocket', '🎨 Paint', '🧸 Bear'], hint: 'Look straight DOWN below the Clock!' },
        { q: 'Which toy is NEXT TO the Clock on the LEFT?', a: '🧸 Bear', choices: ['🧸 Bear', '📚 Books', '🚀 Rocket', '⚽ Ball'], hint: 'Check the left side of the middle shelf!' },
        { q: 'Which toy is NEXT TO the Clock on the RIGHT?', a: '📚 Books', choices: ['📚 Books', '🧸 Bear', '🎨 Paint', '⚽ Ball'], hint: 'Check the right side of the middle shelf!' },
        { q: 'Which toy is ABOVE the Bear on the top-left shelf?', a: '🎨 Paint', choices: ['🎨 Paint', '🚀 Rocket', '🚗 Car', '⚽ Ball'], hint: 'Find Bear first, then look one shelf UP!' },
        { q: 'Which toy is BELOW the Books on the bottom-right shelf?', a: '🚗 Car', choices: ['🚗 Car', '⚽ Ball', '🧸 Bear', '🎨 Paint'], hint: 'Find Books first, then look one shelf DOWN!' },
      ]
      const questions = qSpecs.map((item, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'position-words-2d',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: item.q,
        spokenPrompt: item.q,
        hintText: item.hint,
        answer: item.a,
        choices: shuffle(item.choices),
        visual: { kind: 'queue-stage', mode: 'bookshelf' },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'position-words-2d',
          inputMode: 'discover-queue',
          prompt: 'Tap the toy hiding ABOVE the Clock on the bookshelf!',
          spokenPrompt: 'Play hide-and-seek! Tap the toy sitting above the clock!',
          hintText: 'Find the Clock in the middle, then tap the shelf directly above it!',
          visual: { kind: 'queue-stage', mode: 'discover-bookshelf', targetId: 'rocket' },
        },
        questions,
      }
    }

    case 'mb-u6-l4': {
      const specs = [
        { q: 'Carl climbs UP 3 steps and lands on the 8th step. Which step was Carl on BEFORE?', a: 5, hint: 'Count back 3 from 8: 7, 6, 5!', start: 5, target: 8 },
        { q: 'Dolly walks DOWN 2 steps and lands on the 4th step. Which step was she on BEFORE?', a: 6, hint: 'She walked down to 4, so before she was higher: 4 + 2 = 6!', start: 6, target: 4 },
        { q: 'Mark is 4th in line, and 5 kids stand behind him. How many kids in ALL?', a: 9, hint: '4 kids up to Mark + 5 behind him = 9!', start: 4, target: 9 },
        { q: 'Mia climbs UP 4 steps to reach the 10th step. Which step did she start on?', a: 6, hint: '10 − 4 = 6th step!', start: 6, target: 10 },
        { q: 'Leo is 5th in line, and 6 kids stand after him. How many kids altogether?', a: 11, hint: '5 + 6 = 11 kids!', start: 5, target: 11 },
        { q: 'Sam walks DOWN 3 steps to land on the 7th step. Which step did he start on?', a: 10, hint: '7 + 3 = 10th step!', start: 10, target: 7 },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'ordinal-shifts',
        alwaysShowVisual: i < 3,
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: generateSmartMathChoices(sp.a, { min: 1, max: 12 }),
        visual: { kind: 'queue-stage', mode: 'stairs', highlight: sp.target },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'ordinal-shifts',
          inputMode: 'discover-queue',
          prompt: 'Help Carl climb UP 4 steps from the 3rd step! Tap step 7 to see where he lands.',
          spokenPrompt: 'Carl is on the 3rd step and climbs up 4 steps! Tap the 7th step!',
          hintText: '3 + 4 = 7! Tap the 7th step on the staircase.',
          visual: { kind: 'queue-stage', mode: 'discover-stairs', startStep: 3, targetStep: 7 },
        },
        questions,
      }
    }

    // ── UNIT 7: LENGTH & WEIGHT ──────────────────────────────────────────
    case 'mb-u7-l1': {
      const specs = [
        { q: 'Giraffe is taller than Zebra. Zebra is taller than Rabbit. Who is the TALLEST?', a: 'Giraffe', choices: ['Giraffe', 'Zebra', 'Rabbit'], hint: 'If A is taller than B and B is taller than C, A is tallest!' },
        { q: 'Mr. Snake is longer than Caterpillar. Caterpillar is longer than Worm. Who is the SHORTEST?', a: 'Worm', choices: ['Mr. Snake', 'Caterpillar', 'Worm'], hint: 'Worm is shorter than Caterpillar, which is shorter than Snake!' },
        { q: 'Red Ribbon is 7 blocks long. Blue Ribbon is 4 blocks long. Which ribbon is LONGER?', a: 'Red Ribbon', choices: ['Red Ribbon', 'Blue Ribbon', 'Same'], hint: '7 blocks is longer than 4 blocks!' },
        { q: 'Lad is taller than Biff. Biff is taller than Rolo. Is Lad taller than Rolo?', a: 'Yes', choices: ['Yes', 'No'], hint: 'Lad > Biff > Rolo, so Lad is definitely taller than Rolo!' },
        { q: 'Path A has 9 stones, Path B has 5 stones, Path C has 8 stones. Which path is SHORTEST?', a: 'Path B', choices: ['Path A', 'Path B', 'Path C'], hint: '5 stones is the smallest number!' },
        { q: 'Ella is taller than Rosa, and Ling is shorter than Rosa. Who is in the MIDDLE height?', a: 'Rosa', choices: ['Ella', 'Rosa', 'Ling'], hint: 'Order from tallest to shortest: Ella, Rosa, Ling!' },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'length-transitive',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices,
        visual: { kind: 'measure-lab', mode: 'bars', items: i === 2 ? [{ label: 'Red', len: 7, color: '#fb7185' }, { label: 'Blue', len: 4, color: '#60a5fa' }] : [{ label: 'A', len: 8, color: '#fbbf24' }, { label: 'B', len: 5, color: '#4ade80' }, { label: 'C', len: 3, color: '#a78bfa' }] },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'length-transitive',
          inputMode: 'choice',
          prompt: 'Look at the 3 animals lined up! Which animal is the TALLEST?',
          spokenPrompt: 'Look at Giraffe, Zebra, and Rabbit! Who is the tallest?',
          hintText: 'Giraffe reaches highest!',
          answer: 'Giraffe',
          choices: ['Giraffe', 'Zebra', 'Rabbit'],
          visual: { kind: 'measure-lab', mode: 'bars', items: [{ label: 'Giraffe', len: 9, color: '#facc15' }, { label: 'Zebra', len: 6, color: '#93c5fd' }, { label: 'Rabbit', len: 3, color: '#f9a8d4' }] },
        },
        questions,
      }
    }

    case 'mb-u7-l2': {
      const sets = [
        { items: [{ label: 'A', start: 2, len: 4 }, { label: 'B', start: 0, len: 5 }, { label: 'C', start: 3, len: 3 }], ask: 'LONGEST', ans: 'Ribbon B' },
        { items: [{ label: 'A', start: 1, len: 6 }, { label: 'B', start: 3, len: 2 }, { label: 'C', start: 0, len: 4 }], ask: 'SHORTEST', ans: 'Ribbon B' },
        { items: [{ label: 'A', start: 0, len: 3 }, { label: 'B', start: 2, len: 6 }, { label: 'C', start: 1, len: 5 }], ask: 'LONGEST', ans: 'Ribbon B' },
        { items: [{ label: 'A', start: 2, len: 3 }, { label: 'B', start: 0, len: 6 }, { label: 'C', start: 3, len: 2 }], ask: 'SHORTEST', ans: 'Ribbon C' },
        { items: [{ label: 'A', start: 0, len: 7 }, { label: 'B', start: 2, len: 5 }, { label: 'C', start: 4, len: 4 }], ask: 'LONGEST', ans: 'Ribbon A' },
        { items: [{ label: 'A', start: 3, len: 4 }, { label: 'B', start: 0, len: 3 }, { label: 'C', start: 1, len: 6 }], ask: 'SHORTEST', ans: 'Ribbon B' },
      ]
      const questions = sets.map((s, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'length-start-line',
        alwaysShowVisual: true,
        inputMode: 'choice',
        prompt: `Careful—they don't start in the same spot! Count the grid units to find the ${s.ask} ribbon.`,
        spokenPrompt: `Don't get tricked! Count the squares along each ribbon to find which is ${s.ask}!`,
        hintText: 'Count how many grid boxes each ribbon covers from start to end!',
        answer: s.ans,
        choices: ['Ribbon A', 'Ribbon B', 'Ribbon C'],
        visual: { kind: 'measure-lab', mode: 'staggered-grid', items: s.items },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'length-start-line',
          inputMode: 'discover-measure',
          prompt: 'Tap "Snap to Start Line!" to line up the wiggly caterpillars fairly!',
          spokenPrompt: 'These caterpillars are scattered! Tap Snap to Start Line so we can compare them fairly!',
          hintText: 'Tap the Snap to Start Line button!',
          visual: { kind: 'measure-lab', mode: 'discover-start-line' },
        },
        questions,
      }
    }

    case 'mb-u7-l3': {
      const items = [
        { obj: '🥄 Spoon', units: 4, unitIcon: '📎' },
        { obj: '✏️ Pencil', units: 6, unitIcon: '📎' },
        { obj: '📘 Book', units: 5, unitIcon: '🟦' },
        { obj: '🏏 Bat', units: 9, unitIcon: '🟦' },
        { obj: '🪥 Brush', units: 7, unitIcon: '📎' },
        { obj: '🥖 Baguette', units: 8, unitIcon: '🟦' },
      ]
      const questions = items.map((it, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'length-units',
        alwaysShowVisual: true,
        inputMode: i < 3 ? 'choice' : 'numpad',
        prompt: `About how many units long is this ${it.obj}?`,
        spokenPrompt: `Count the units end to end! How many units long is the ${it.obj}?`,
        hintText: `Count each unit (${it.unitIcon}) lined up from start to tip!`,
        answer: it.units,
        choices: generateSmartMathChoices(it.units, { min: 2, max: 11 }),
        visual: { kind: 'measure-lab', mode: 'unit-ruler', obj: it.obj, units: it.units, unitIcon: it.unitIcon },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'length-units',
          inputMode: 'discover-measure',
          prompt: 'Tap "+ Add Clip" until the paper clips reach the tip of the Spoon (5 units)!',
          spokenPrompt: 'Measure the spoon! Tap Add Clip 5 times with zero gaps!',
          hintText: 'Keep tapping Add Clip until you reach 5 units!',
          visual: { kind: 'measure-lab', mode: 'discover-unit-ruler', obj: '🥄 Spoon', targetUnits: 5 },
        },
        questions,
      }
    }

    case 'mb-u7-l4':
    default: {
      const specs = [
        { q: 'On the seesaw, Watermelon goes DOWN and Apple goes UP. Which is HEAVIER?', a: '🍉 Watermelon', choices: ['🍉 Watermelon', '🍎 Apple', 'Same Weight'], hint: 'The heavier side pushes the seesaw DOWN!', mode: 'seesaw', left: '🍉', right: '🍎', tilt: 'left' },
        { q: 'The seesaw is completely LEVEL between Mango and Ball. What does that mean?', a: 'Same Weight', choices: ['Same Weight', 'Mango is Heavier', 'Ball is Heavier'], hint: 'A level seesaw means both sides weigh the exact same!', mode: 'seesaw', left: '🥭', right: '⚽', tilt: 'level' },
        { q: 'How many marbles balance the toy block?', a: 6, choices: [4, 5, 6, 8], hint: 'Count every marble on the right pan!', mode: 'marbles', left: '🧱', marbles: 6 },
        { q: 'Box A = 8 units, Box B = 5 units, Box C = 9 units. Which box is the HEAVIEST?', a: 'Box C', choices: ['Box A', 'Box B', 'Box C'], hint: '9 units is the biggest weight!', mode: 'boxes' },
        { q: 'A scissor weighs 7 marbles or 4 clothespins. Why are the numbers different?', a: 'Units have different weights', choices: ['Units have different weights', 'The scissor grew heavier', 'The scale broke'], hint: 'A clothespin is heavier than 1 marble, so you need fewer clothespins!', mode: 'marbles', left: '✂️', marbles: 7 },
        { q: 'How many marbles balance the Toy Duck?', a: 8, choices: [6, 7, 8, 9], hint: 'Count the marbles on the right side of the balanced scale!', mode: 'marbles', left: '🦆', marbles: 8 },
      ]
      const questions = specs.map((sp, i) => ({
        id: `${lessonId}-${i < 3 ? 'practice' : 'master'}-${i % 3}`,
        stage: i < 3 ? 'practice' : 'master',
        skillTag: 'weight-balance',
        alwaysShowVisual: true,
        inputMode: i === 5 ? 'numpad' : 'choice',
        prompt: sp.q,
        spokenPrompt: sp.q,
        hintText: sp.hint,
        answer: sp.a,
        choices: sp.choices,
        visual: { kind: 'balance-scale', mode: sp.mode, left: sp.left, right: sp.right, tilt: sp.tilt, marbles: sp.marbles },
      }))
      return {
        lessonId,
        discoverStep: {
          id: `${lessonId}-discover`,
          stage: 'discover',
          skillTag: 'weight-balance',
          inputMode: 'discover-scale',
          prompt: 'The Toy Block weighs 4 marbles! Tap "+ Add Marble" until the seesaw balances flat!',
          spokenPrompt: 'Tap Add Marble until the balance scale is completely level!',
          hintText: 'Add 4 marbles to match the block!',
          visual: { kind: 'balance-scale', mode: 'discover-balance', left: '🧱', targetMarbles: 4 },
        },
        questions,
      }
    }
  }
}
