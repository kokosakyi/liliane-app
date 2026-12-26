import { AgeLevel, WordEntry } from '../types/game';

export interface AgeLevelMeta {
  level: AgeLevel;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  color: string;
  gameShowSeconds: number;
  aiAccuracy: number;
}

export const AGE_LEVEL_META: AgeLevelMeta[] = [
  {
    level: 1,
    label: 'Age 4–5 • Little Sprouts',
    shortLabel: 'Age 4–5',
    emoji: '🌱',
    description: 'CVC & cozy first words like cat, sun, bee, and star!',
    color: '#10b981',
    gameShowSeconds: 48,
    aiAccuracy: 0.72,
  },
  {
    level: 2,
    label: 'Age 6 • Early Readers',
    shortLabel: 'Age 6',
    emoji: '🌼',
    description: 'Blends & happy everyday words like frog, smile, and cloud.',
    color: '#38bdf8',
    gameShowSeconds: 42,
    aiAccuracy: 0.76,
  },
  {
    level: 3,
    label: 'Age 7 • Word Explorers',
    shortLabel: 'Age 7',
    emoji: '🧭',
    description: 'Long vowels & adventure words like planet, kitten, and rainbow.',
    color: '#a78bfa',
    gameShowSeconds: 36,
    aiAccuracy: 0.8,
  },
  {
    level: 4,
    label: 'Age 8 • Rising Spellers',
    shortLabel: 'Age 8',
    emoji: '🚀',
    description: 'Compound & tricky sounds like dolphin, bicycle, and treasure.',
    color: '#f59e0b',
    gameShowSeconds: 32,
    aiAccuracy: 0.82,
  },
  {
    level: 5,
    label: 'Age 9 • Bee Contenders',
    shortLabel: 'Age 9',
    emoji: '🐝',
    description: 'Multi-syllable school bee words like adventure, galaxy, and volcano.',
    color: '#f472b6',
    gameShowSeconds: 28,
    aiAccuracy: 0.84,
  },
  {
    level: 6,
    label: 'Age 10 • Junior Champions',
    shortLabel: 'Age 10',
    emoji: '🏆',
    description: 'Tournament classics like chameleon, constellation, and symphony.',
    color: '#fb7185',
    gameShowSeconds: 25,
    aiAccuracy: 0.86,
  },
];

export const AGE_LEVEL_MAP: Record<AgeLevel, AgeLevelMeta> = AGE_LEVEL_META.reduce(
  (acc, item) => {
    acc[item.level] = item;
    return acc;
  },
  {} as Record<AgeLevel, AgeLevelMeta>
);

type WordTuple = [
  word: string,
  emoji: string,
  category: string,
  phonics: string,
  kidDefinition: string,
  sentence: string,
  origin: string,
  decoys: [string, string, string]
];

function hydrate(level: AgeLevel, rows: WordTuple[]): WordEntry[] {
  return rows.map(([word, emoji, category, phonics, kidDefinition, sentence, origin, trickyDecoys]) => ({
    word,
    ageLevel: level,
    emoji,
    category,
    phonics,
    kidDefinition,
    sentence,
    origin,
    trickyDecoys,
  }));
}

const LEVEL_1: WordTuple[] = [
  ['cat', '🐱', 'Animal', 'c-a-t', 'A furry pet that says meow and loves to purr.', 'The sleepy cat curled up on the soft rug.', 'Old English', ['kat', 'cet', 'caat']],
  ['dog', '🐶', 'Animal', 'd-o-g', 'A friendly furry pet that wags its tail and barks.', 'Our happy dog chased the red ball.', 'Old English', ['dug', 'dawg', 'dogg']],
  ['sun', '☀️', 'Nature', 's-u-n', 'The bright golden star that shines in the daytime sky.', 'The warm sun made the flowers bloom.', 'Old English', ['son', 'sune', 'san']],
  ['hat', '🎩', 'Clothes', 'h-a-t', 'Something fun you wear on top of your head.', 'Maya wore a silly yellow hat to the party.', 'Old English', ['het', 'haat', 'hatt']],
  ['bee', '🐝', 'Animal', 'b-ee', 'A fuzzy yellow bug that buzzes and makes sweet honey.', 'A busy bee landed on the pink daisy.', 'Old English', ['bea', 'be', 'bie']],
  ['cup', '🥤', 'Home', 'c-u-p', 'A little holder you drink juice, milk, or water from.', 'I poured cold milk into my blue cup.', 'Latin', ['kup', 'cap', 'cupe']],
  ['bus', '🚌', 'Travel', 'b-u-s', 'A big long vehicle that drives lots of kids to school.', 'The yellow bus stopped right at our corner.', 'Latin', ['buss', 'bos', 'buse']],
  ['pig', '🐷', 'Animal', 'p-i-g', 'A cute pink farm animal with a curly tail that oinks.', 'The little pig rolled around in the mud.', 'Middle English', ['peg', 'pigg', 'pyg']],
  ['bug', '🐞', 'Animal', 'b-u-g', 'A tiny crawling or flying insect you spot in the grass.', 'A shiny red bug walked along the green leaf.', 'Middle English', ['bog', 'bugg', 'bag']],
  ['red', '🔴', 'Color', 'r-e-d', 'The bright color of strawberries, fire trucks, and hearts.', 'She painted a bright red apple on the paper.', 'Old English', ['rid', 'redd', 'rad']],
  ['bed', '🛏️', 'Home', 'b-e-d', 'The cozy spot with pillows where you sleep at night.', 'Time to hop into bed for a bedtime story!', 'Old English', ['bad', 'bedd', 'bid']],
  ['run', '🏃', 'Action', 'r-u-n', 'To move super fast using your legs.', 'The kids love to run across the sunny park.', 'Old English', ['ran', 'runn', 'ron']],
  ['hop', '🐰', 'Action', 'h-o-p', 'To jump up and down like a bunny rabbit.', 'Can you hop across the stepping stones?', 'Old English', ['hup', 'hopp', 'hap']],
  ['box', '📦', 'Home', 'b-o-x', 'A square container that holds toys, books, or gifts.', 'There was a surprise puppy inside the box!', 'Greek', ['boks', 'bax', 'boxx']],
  ['fox', '🦊', 'Animal', 'f-o-x', 'A clever orange forest animal with a fluffy tail.', 'The quick fox peeked behind the big oak tree.', 'Old English', ['foks', 'fax', 'foxx']],
  ['jam', '🍓', 'Food', 'j-a-m', 'Sweet, squishy fruit spread for toast or biscuits.', 'I love berry jam on my morning toast.', 'English', ['gem', 'jamm', 'jem']],
  ['map', '🗺️', 'Travel', 'm-a-p', 'A drawing that shows you where to go and find treasure.', 'We followed the map to find the hidden slide.', 'Latin', ['mep', 'mapp', 'mop']],
  ['net', '🥅', 'Play', 'n-e-t', 'Woven string used to catch butterflies or score goals.', 'The soccer ball zoomed right into the net!', 'Old English', ['nit', 'nett', 'nat']],
  ['pan', '🍳', 'Food', 'p-a-n', 'A flat metal pot used to cook yummy pancakes.', 'Dad flipped a round pancake in the pan.', 'Old English', ['pen', 'pann', 'pon']],
  ['hen', '🐔', 'Animal', 'h-e-n', 'A mommy chicken that lays eggs on the farm.', 'The brown hen clucked softly in the barn.', 'Old English', ['han', 'henn', 'hin']],
  ['ant', '🐜', 'Animal', 'a-n-t', 'A tiny strong bug that works together with friends.', 'A tiny ant carried a crumb bigger than itself.', 'Old English', ['ent', 'antt', 'ont']],
  ['bag', '🎒', 'Clothes', 'b-a-g', 'A sack or backpack you carry snacks and books in.', 'Pack your favorite crayons in the bag.', 'Old Norse', ['beg', 'bagg', 'bog']],
  ['cow', '🐄', 'Animal', 'c-ow', 'A gentle spotted farm animal that gives us milk.', 'The cow chewed sweet green clover all day.', 'Old English', ['kow', 'cou', 'cowe']],
  ['egg', '🥚', 'Food', 'e-gg', 'A smooth oval shell that baby birds hatch from.', 'We found a blue robin egg in the nest.', 'Old Norse', ['eg', 'agg', 'ege']],
  ['fan', '🪭', 'Home', 'f-a-n', 'Something that spins or waves to blow cool air.', 'The little fan kept our treehouse breezy.', 'Latin', ['fen', 'fann', 'fin']],
  ['hug', '🤗', 'Action', 'h-u-g', 'Wrapping your arms tight around someone you love.', 'Give your teddy bear a great big hug!', 'Old Norse', ['hugg', 'hog', 'hag']],
  ['jet', '✈️', 'Travel', 'j-e-t', 'A super fast airplane that zooms through the clouds.', 'The silver jet painted a white trail in the sky.', 'French', ['jit', 'jett', 'get']],
  ['key', '🔑', 'Home', 'k-ey', 'A shiny metal tool that unlocks a door or treasure chest.', 'We found the golden key to the secret garden.', 'Old English', ['kee', 'kea', 'ky']],
  ['leg', '🦵', 'Body', 'l-e-g', 'The strong part of your body you walk and kick with.', 'The grasshopper has bouncy back leg muscles.', 'Old Norse', ['lag', 'legg', 'lig']],
  ['log', '🪵', 'Nature', 'l-o-g', 'A thick round piece of wood from a tree.', 'A green turtle sunbathed on the mossy log.', 'Middle English', ['lawg', 'logg', 'lug']],
  ['mop', '🧹', 'Home', 'm-o-p', 'A fuzzy stick used to wipe up spills on the floor.', 'We used the mop after spilling orange juice.', 'French', ['mopp', 'mup', 'map']],
  ['nap', '😴', 'Action', 'n-a-p', 'A short cozy rest in the middle of the day.', 'The kitten took a sunny nap on the porch.', 'Old English', ['nep', 'napp', 'nop']],
  ['owl', '🦉', 'Animal', 'ow-l', 'A wise night bird with big round eyes that hoots.', 'The snowy owl blinked its giant golden eyes.', 'Old English', ['oul', 'owle', 'awl']],
  ['pen', '🖊️', 'School', 'p-e-n', 'A tool filled with ink that you draw or write with.', 'She drew a tiny star using her purple pen.', 'Latin', ['pan', 'penn', 'pin']],
  ['pie', '🥧', 'Food', 'p-ie', 'A sweet baked treat filled with apples or berries.', 'Grandma baked a warm apple pie for us.', 'Middle English', ['pi', 'pye', 'pei']],
  ['rug', '🧶', 'Home', 'r-u-g', 'A soft woven mat that makes the floor cozy.', 'We built our tall block tower on the rug.', 'Scandinavian', ['rogg', 'rugg', 'rag']],
  ['sad', '😢', 'Feeling', 's-a-d', 'Feeling a little blue or tearful when something goes wrong.', 'A friendly hug turned her sad frown into a smile.', 'Old English', ['sed', 'sadd', 'sod']],
  ['six', '6️⃣', 'Number', 's-i-x', 'The happy number that comes right after five.', 'There are six shiny candles on the birthday cake.', 'Old English', ['siks', 'syx', 'seks']],
  ['sky', '🌌', 'Nature', 's-k-y', 'The huge open space above us filled with clouds and stars.', 'Look up at the bright blue sky today!', 'Old Norse', ['ski', 'skie', 'skye']],
  ['toy', '🧸', 'Play', 't-oy', 'Something fun you play and pretend with.', 'My favorite toy is the wooden rocket ship.', 'English', ['toi', 'toye', 'tou']],
  ['van', '🚐', 'Travel', 'v-a-n', 'A roomy family car with extra space inside.', 'We packed our tents into the big camper van.', 'English', ['ven', 'vann', 'fan']],
  ['web', '🕸️', 'Nature', 'w-e-b', 'A sparkly sticky net spun by a spider.', 'Morning dew sparkled on the spider web.', 'Old English', ['wab', 'webb', 'wib']],
  ['zip', '🤐', 'Action', 'z-i-p', 'To pull a jacket fastener up fast.', 'Please zip up your coat before going outside.', 'English', ['zep', 'zipp', 'sip']],
  ['star', '⭐', 'Space', 'st-ar', 'A twinkling point of light shining in the night sky.', 'Make a wish upon the very first star!', 'Old English', ['starr', 'ster', 'stare']],
  ['moon', '🌙', 'Space', 'm-oo-n', 'The glowing silver circle that lights up the night.', 'The round moon smiled down on our neighborhood.', 'Old English', ['mune', 'moun', 'mon']],
];

const LEVEL_2: WordTuple[] = [
  ['frog', '🐸', 'Animal', 'fr-o-g', 'A green jumpy amphibian that says ribbit near ponds.', 'The tiny frog leaped onto a big lily pad.', 'Old English', ['frug', 'frawg', 'frogg']],
  ['duck', '🦆', 'Animal', 'd-u-ck', 'A swimming bird with webbed feet that says quack.', 'The yellow duck splashed happily in the puddle.', 'Old English', ['duk', 'doc', 'duc']],
  ['fish', '🐟', 'Animal', 'f-i-sh', 'A scaly swimmer with fins that lives in the water.', 'A bright orange fish swam past the coral.', 'Old English', ['fich', 'fysh', 'fis']],
  ['bear', '🐻', 'Animal', 'b-ear', 'A big fuzzy forest animal that loves berries and naps.', 'The sleepy bear curled up inside its cozy cave.', 'Old English', ['beer', 'bare', 'ber']],
  ['bird', '🐦', 'Animal', 'b-ir-d', 'A feathered friend with wings that sings and flies.', 'A tiny blue bird sang outside my window.', 'Old English', ['burd', 'berd', 'byrd']],
  ['tree', '🌳', 'Nature', 'tr-ee', 'A tall woody plant with branches and leafy green shade.', 'Our clubhouse sits high inside a strong oak tree.', 'Old English', ['trea', 'tri', 'tre']],
  ['rain', '🌧️', 'Weather', 'r-ai-n', 'Drops of water falling softly from gray clouds.', 'We put on shiny boots to splash in the rain.', 'Old English', ['rane', 'rayn', 'rein']],
  ['snow', '❄️', 'Weather', 'sn-ow', 'Soft cold white flakes that float down in winter.', 'Let us roll a giant snowman in the fresh snow!', 'Old English', ['snoe', 'snou', 'sno']],
  ['cake', '🎂', 'Food', 'c-a-ke', 'A sweet fluffy dessert covered in yummy frosting.', 'We sang happy birthday before cutting the cake.', 'Old Norse', ['cak', 'caek', 'kake']],
  ['book', '📖', 'School', 'b-oo-k', 'Pages full of stories and pictures bound together.', 'Pick your favorite picture book for bedtime!', 'Old English', ['bouk', 'buk', 'boke']],
  ['blue', '🔵', 'Color', 'bl-ue', 'The peaceful color of the ocean and a sunny sky.', 'The painter mixed white with bright blue paint.', 'French', ['bloo', 'blew', 'blu']],
  ['pink', '🩷', 'Color', 'p-i-nk', 'The cheerful color of flamingos and cotton candy.', 'A fluffy pink cloud floated above the hill.', 'English', ['pinc', 'penk', 'pynk']],
  ['gold', '🪙', 'Color', 'g-o-ld', 'A shiny warm yellow metal fit for crowns and stars.', 'You earned a sparkling gold star today!', 'Old English', ['gould', 'golde', 'guld']],
  ['rose', '🌹', 'Nature', 'r-o-se', 'A sweet-smelling flower with soft layered petals.', 'A bright red rose bloomed right beside the gate.', 'Latin', ['roze', 'roes', 'ros']],
  ['play', '🎮', 'Action', 'pl-ay', 'To have fun with games, toys, or friends.', 'Come outside and play tag with us!', 'Old English', ['plai', 'pley', 'plae']],
  ['jump', '🦘', 'Action', 'j-u-mp', 'To push off the ground and soar into the air.', 'Watch how high the kangaroo can jump!', 'English', ['jomp', 'jemp', 'jumpp']],
  ['swim', '🏊', 'Action', 'sw-i-m', 'To move through water using your arms and legs.', 'Dolphins swim faster than almost any fish.', 'Old English', ['swym', 'swem', 'swimm']],
  ['ship', '🚢', 'Travel', 'sh-i-p', 'A giant boat that sails across the big blue sea.', 'The pirate ship raised its bright white sails.', 'Old English', ['chip', 'shyp', 'shep']],
  ['lamp', '💡', 'Home', 'l-a-mp', 'A cozy light that helps you read in the dark.', 'Turn on the desk lamp so you can see the map.', 'Greek', ['lemp', 'lampp', 'lomp']],
  ['milk', '🥛', 'Food', 'm-i-lk', 'A creamy white drink that helps your bones grow strong.', 'Santa loved the cookies and cold milk we left.', 'Old English', ['melk', 'mylk', 'milc']],
  ['drum', '🥁', 'Music', 'dr-u-m', 'A round instrument you tap to keep the beat.', 'Mateo marched while tapping a steady drum.', 'Dutch', ['drom', 'drumm', 'dram']],
  ['bell', '🔔', 'Music', 'b-e-ll', 'A hollow shiny cup that rings with a clear chime.', 'The school bell rang for afternoon recess!', 'Old English', ['bel', 'ball', 'bele']],
  ['ring', '💍', 'Object', 'r-i-ng', 'A shiny circle you wear on your finger, or a sound.', 'She wore a glittering star ring to the show.', 'Old English', ['ryng', 'reng', 'ringe']],
  ['kite', '🪁', 'Play', 'k-i-te', 'A colorful flyer that dances high in the wind.', 'Our dragon kite soared high over the meadow.', 'Old English', ['kyte', 'kit', 'keite']],
  ['boat', '⛵', 'Travel', 'b-oa-t', 'A vessel that floats and glides smoothly on water.', 'The tiny paper boat sailed down the stream.', 'Old English', ['bote', 'boet', 'bowt']],
  ['goat', '🐐', 'Animal', 'g-oa-t', 'A nimble farm animal with horns that loves climbing.', 'The funny goat hopped right onto the wooden bench.', 'Old English', ['gote', 'goet', 'gowt']],
  ['coat', '🧥', 'Clothes', 'c-oa-t', 'A warm outer jacket that keeps you snug in winter.', 'Button up your warm red coat before we go.', 'French', ['cote', 'koat', 'coet']],
  ['leaf', '🍃', 'Nature', 'l-ea-f', 'The flat green part growing on a branch or stem.', 'A golden autumn leaf floated onto the grass.', 'Old English', ['leef', 'lief', 'lef']],
  ['seed', '🌱', 'Nature', 's-ee-d', 'A tiny plant baby tucked inside soil until it sprouts.', 'Water the sunflower seed every sunny morning.', 'Old English', ['sead', 'sied', 'sed']],
  ['wind', '💨', 'Weather', 'w-i-nd', 'Moving air that rustles trees and flies your kite.', 'The playful wind blew our hats down the path.', 'Old English', ['wynd', 'wend', 'winde']],
  ['sand', '🏖️', 'Nature', 's-a-nd', 'Tiny golden grains that cover a sunny beach.', 'We built a giant castle out of wet sand.', 'Old English', ['send', 'sandd', 'sond']],
  ['nest', '🪺', 'Nature', 'n-e-st', 'A cozy woven home that birds build out of twigs.', 'Two tiny chicks peeped from the high tree nest.', 'Old English', ['nist', 'nast', 'nestt']],
  ['gift', '🎁', 'Party', 'g-i-ft', 'A special present wrapped with a bright ribbon bow.', 'Thank you for the awesome birthday gift!', 'Old Norse', ['gyft', 'geft', 'gif']],
  ['king', '👑', 'Story', 'k-i-ng', 'A royal ruler who wears a sparkling golden crown.', 'The kind king threw a festival for the village.', 'Old English', ['kyng', 'keng', 'kinge']],
  ['ball', '⚽', 'Play', 'b-a-ll', 'A bouncy round toy you can kick, catch, or roll.', 'Kick the soccer ball across the sunny grass!', 'Old Norse', ['bal', 'bawl', 'boll']],
  ['wolf', '🐺', 'Animal', 'w-o-lf', 'A wild fluffy cousin of dogs that howls at the moon.', 'The silver wolf howled under the starry sky.', 'Old English', ['wulf', 'woolf', 'wulfe']],
  ['lion', '🦁', 'Animal', 'l-i-on', 'A grand big cat with a fluffy golden mane.', 'The brave lion let out a giant booming roar.', 'Latin', ['lyon', 'lien', 'liun']],
  ['pear', '🍐', 'Food', 'p-ear', 'A sweet juicy green fruit shaped like a tiny bell.', 'I packed a crunchy green pear for my snack.', 'Latin', ['pair', 'peer', 'pare']],
  ['corn', '🌽', 'Food', 'c-or-n', 'Sweet yellow kernels that pop into fluffy popcorn.', 'We roasted golden sweet corn at the picnic.', 'Old English', ['korn', 'corne', 'carn']],
  ['soap', '🧼', 'Home', 's-oa-p', 'Bubbly bar or liquid that washes hands squeaky clean.', 'Scrub with lots of bubbly strawberry soap!', 'Old English', ['sope', 'soep', 'sowp']],
  ['hand', '✋', 'Body', 'h-a-nd', 'The part at the end of your arm with five fingers.', 'Raise your hand when you know the fun answer!', 'Old English', ['hend', 'hond', 'handd']],
  ['clap', '👏', 'Action', 'cl-a-p', 'To tap your hands together to cheer for a friend.', 'Give a huge clap for our spelling superstar!', 'Old English', ['klap', 'clep', 'clapp']],
  ['grin', '😁', 'Feeling', 'gr-i-n', 'A great big joyful smile showing your teeth.', 'A giant grin lit up her face when she won.', 'Old English', ['gren', 'gryn', 'grinn']],
  ['smile', '😊', 'Feeling', 'sm-i-le', 'A happy upward curve on your face when you feel glad.', 'Your bright smile makes the whole stage glow!', 'Old Norse', ['smyle', 'smil', 'smele']],
  ['cloud', '☁️', 'Weather', 'cl-ou-d', 'A fluffy white puff floating slowly across the sky.', 'That giant cloud looks just like a sleepy puppy.', 'Old English', ['clowd', 'clode', 'kloud']],
];

const LEVEL_3: WordTuple[] = [
  ['apple', '🍎', 'Food', 'ap-ple', 'A crisp round red or green fruit that grows on trees.', 'The shiny apple crunched when I took a bite.', 'Old English', ['apel', 'appl', 'aple']],
  ['happy', '😄', 'Feeling', 'hap-py', 'Feeling full of joy, sunshine, and giggles.', 'Everyone felt happy after spelling the bonus word!', 'Old Norse', ['hapy', 'happe', 'happi']],
  ['sunny', '🌞', 'Weather', 'sun-ny', 'Bright and cheerful with lots of warm sunshine.', 'It is a perfect sunny afternoon for a picnic.', 'Old English', ['suny', 'sunne', 'suni']],
  ['puppy', '🐶', 'Animal', 'pup-py', 'A playful little baby dog with floppy ears.', 'The tiny puppy tripped over its own paws.', 'French', ['pupy', 'puppi', 'puppe']],
  ['bunny', '🐰', 'Animal', 'bun-ny', 'A cute soft rabbit that loves hopping and carrots.', 'The fluffy white bunny wiggled its pink nose.', 'English', ['buny', 'bunni', 'bunne']],
  ['kitty', '🐱', 'Animal', 'kit-ty', 'A tiny sweet baby cat that loves chasing yarn.', 'Our sleepy kitty purred right in my lap.', 'Old English', ['kity', 'kitti', 'citty']],
  ['magic', '🪄', 'Story', 'mag-ic', 'Wonder-filled tricks and sparkles like in fairy tales.', 'The wizard waved his wand and made bright magic!', 'Greek', ['majic', 'magik', 'magick']],
  ['music', '🎵', 'Art', 'mu-sic', 'Pretty sounds and rhythms woven together into songs.', 'We clapped and danced to the bouncy music.', 'Greek', ['muzik', 'musick', 'myusic']],
  ['candy', '🍬', 'Food', 'can-dy', 'A sweet colorful treat saved for special days.', 'She shared a lemon drop candy with her brother.', 'Arabic', ['kandy', 'candi', 'candie']],
  ['dance', '💃', 'Action', 'dan-ce', 'To twirl, sway, and groove along to a fun beat.', 'The whole stage began to dance in celebration!', 'French', ['danse', 'dans', 'danc']],
  ['river', '🏞️', 'Nature', 'riv-er', 'A wide flowing ribbon of water heading to the sea.', 'Smooth pebbles sparkled inside the clear river.', 'Latin', ['rivar', 'riverre', 'rivur']],
  ['tiger', '🐅', 'Animal', 'ti-ger', 'A powerful orange big cat wearing bold black stripes.', 'The tiger padded silently through the tall jungle grass.', 'Greek', ['tigar', 'tyger', 'tiggur']],
  ['zebra', '🦓', 'Animal', 'ze-bra', 'A striped black-and-white horse relative from Africa.', 'Each zebra wears its own one-of-a-kind stripes.', 'Portuguese', ['zeebra', 'zibra', 'zebrah']],
  ['whale', '🐋', 'Animal', 'wh-a-le', 'A gigantic gentle mammal that sings beneath the ocean.', 'The huge blue whale sent a fountain up in the air.', 'Old English', ['wale', 'whail', 'whael']],
  ['shark', '🦈', 'Animal', 'sh-ar-k', 'A sleek fast swimmer with sharp teeth in the sea.', 'The friendly reef shark glided past the coral.', 'English', ['sharc', 'chark', 'shork']],
  ['plane', '✈️', 'Travel', 'pl-a-ne', 'A winged flying machine that carries travelers through clouds.', 'Our shiny plane zoomed smoothly above the clouds.', 'French', ['plain', 'plaine', 'plan']],
  ['train', '🚂', 'Travel', 'tr-ai-n', 'A line of rail cars pulled along shiny metal tracks.', 'The red toy train chugged around the wooden bridge.', 'French', ['trane', 'trayn', 'trein']],
  ['truck', '🚚', 'Travel', 'tr-u-ck', 'A strong big vehicle built for hauling heavy things.', 'The dump truck carried shiny golden sand.', 'English', ['truk', 'truc', 'trok']],
  ['bread', '🍞', 'Food', 'br-ea-d', 'Soft warm baked food made from flour and water.', 'Warm fresh bread smelled amazing in the kitchen.', 'Old English', ['bred', 'breed', 'braed']],
  ['juice', '🧃', 'Food', 'jui-ce', 'A yummy sweet drink squeezed from fresh fruit.', 'Would you like cold orange juice with breakfast?', 'French', ['juce', 'juis', 'jooce']],
  ['water', '💧', 'Nature', 'wa-ter', 'The clear liquid all living things need to drink.', 'Cool splashing water glistened in the fountain.', 'Old English', ['watter', 'wotter', 'watur']],
  ['earth', '🌍', 'Space', 'ear-th', 'The beautiful blue-and-green planet we call home.', 'We all share this wonderful planet called Earth.', 'Old English', ['erth', 'urth', 'eerth']],
  ['green', '🟢', 'Color', 'gr-ee-n', 'The fresh lively color of grass, leaves, and frogs.', 'Bright green moss covered the forest stones.', 'Old English', ['grean', 'grene', 'grin']],
  ['white', '⚪', 'Color', 'wh-i-te', 'The bright pure color of snow, pearls, and clouds.', 'Soft white snowflakes landed gently on her nose.', 'Old English', ['wite', 'whyte', 'whight']],
  ['black', '⚫', 'Color', 'bl-a-ck', 'The deep dark color of the midnight sky and penguins.', 'The penguin wore a shiny black tuxedo coat.', 'Old English', ['blak', 'blac', 'bleck']],
  ['brown', '🟤', 'Color', 'br-ow-n', 'The cozy earthy color of tree bark and chocolate.', 'A fluffy brown squirrel climbed up the pine tree.', 'Old English', ['broun', 'browne', 'brawn']],
  ['story', '📚', 'School', 'sto-ry', 'A tale full of fun characters and exciting events.', 'Tell me a funny story about a flying turtle!', 'Latin', ['storie', 'stori', 'storee']],
  ['flower', '🌸', 'Nature', 'flow-er', 'A colorful blooming plant with soft pretty petals.', 'Buzzby zoomed straight toward the sweet yellow flower.', 'Latin', ['flour', 'flowr', 'flowur']],
  ['garden', '🌻', 'Nature', 'gar-den', 'A sunny yard where flowers and veggies grow happily.', 'We picked red strawberries from the backyard garden.', 'French', ['gardn', 'gardin', 'gardenne']],
  ['planet', '🪐', 'Space', 'plan-et', 'A huge round world that orbits around a bright star.', 'Saturn is a famous planet wearing sparkly icy rings.', 'Greek', ['plannit', 'planit', 'plannet']],
  ['rocket', '🚀', 'Space', 'rock-et', 'A soaring spacecraft that blasts off into outer space.', 'Three, two, one — the shiny rocket zoomed upward!', 'Italian', ['roket', 'rockit', 'roccet']],
  ['pencil', '✏️', 'School', 'pen-cil', 'A wooden writing tool with a soft pink eraser on top.', 'Sharpen your yellow pencil before we start drawing.', 'Latin', ['pensil', 'pencel', 'pencill']],
  ['kitten', '🐈', 'Animal', 'kit-ten', 'A tiny curious baby cat with soft velvet paws.', 'The spotted kitten chased a floating soap bubble.', 'French', ['kiten', 'kittin', 'citten']],
  ['turtle', '🐢', 'Animal', 'tur-tle', 'A calm reptile that carries a strong shell home on its back.', 'The painted turtle paddled peacefully past the reeds.', 'French', ['turtl', 'tirtle', 'turtil']],
  ['cookie', '🍪', 'Food', 'cook-ie', 'A sweet crisp baked treat studded with chocolate chips.', 'We split the giant chocolate chip cookie in half.', 'Dutch', ['coki', 'cooky', 'kookie']],
  ['window', '🪟', 'Home', 'win-dow', 'A clear glass opening that lets warm sunshine indoors.', 'Morning light streamed through the bedroom window.', 'Old Norse', ['windo', 'windoe', 'windouw']],
  ['castle', '🏰', 'Story', 'cas-tle', 'A grand stone palace with tall towers and fluttering flags.', 'A friendly dragon guarded the cloudtop castle.', 'Latin', ['casle', 'castel', 'kassle']],
  ['bridge', '🌉', 'Travel', 'bri-dge', 'A strong pathway built so you can cross over water.', 'We waved to the boats passing beneath the bridge.', 'Old English', ['brij', 'brigde', 'brige']],
  ['forest', '🌲', 'Nature', 'for-est', 'A sprawling magical woodland packed with tall trees.', 'Golden fireflies twinkled throughout the quiet forest.', 'Latin', ['forrest', 'forist', 'foreste']],
  ['orange', '🍊', 'Food', 'or-ange', 'A juicy citrus fruit and a warm bright sunset color.', 'She peeled a sweet tangy orange for lunch.', 'Arabic', ['orenge', 'ornge', 'oranj']],
  ['purple', '🟣', 'Color', 'pur-ple', 'The royal jewel color made by blending red and blue.', 'A shiny purple butterfly landed on the lavender.', 'Greek', ['perple', 'purpul', 'purpel']],
  ['yellow', '🟡', 'Color', 'yel-low', 'The cheerful bright color of sunshine, lemons, and bees.', 'Buzzby wears bold yellow and espresso stripes!', 'Old English', ['yelo', 'yelow', 'yelloe']],
  ['silver', '🥈', 'Color', 'sil-ver', 'A gleaming cool gray metal shiny as moonlight.', 'A silver rocket glided across the starry backdrop.', 'Old English', ['silvur', 'sylver', 'silvar']],
  ['summer', '☀️', 'Season', 'sum-mer', 'The warm sunny season of swimming and ice cream.', 'We spent summer days splashing in the bright lake.', 'Old English', ['sumer', 'summur', 'sumar']],
  ['winter', '⛄', 'Season', 'win-ter', 'The chilly snowy season of cocoa and cozy mittens.', 'We built three smiling snowmen in the winter.', 'Old English', ['wintur', 'wintar', 'wintre']],
];

const LEVEL_4: WordTuple[] = [
  ['rainbow', '🌈', 'Nature', 'rain-bow', 'A dazzling arc of colors shining in the sky after rain.', 'A double rainbow stretched across the green valley!', 'Old English', ['ranebow', 'rainboe', 'raenbow']],
  ['dolphin', '🐬', 'Animal', 'dol-phin', 'A smart joyful sea mammal known for leaping waves.', 'The playful dolphin jumped cleanly through the hoop.', 'Greek', ['dolfin', 'dolfen', 'dolphen']],
  ['penguin', '🐧', 'Animal', 'pen-guin', 'A tuxedo-wearing bird that slides on ice and swims fast.', 'The adorable penguin waddled down to the chilly sea.', 'Welsh', ['pengwin', 'pinguin', 'pengun']],
  ['giraffe', '🦒', 'Animal', 'gi-raffe', 'The tallest land animal with an amazingly long neck.', 'The gentle giraffe nibbled leaves at the very treetop.', 'Arabic', ['girafe', 'geraffe', 'jiraffe']],
  ['chicken', '🐔', 'Animal', 'chick-en', 'A feathered farm bird that clucks and lays eggs.', 'The speckled chicken pecked seeds in the sunny yard.', 'Old English', ['chiken', 'chickin', 'chicking']],
  ['elephant', '🐘', 'Animal', 'el-e-phant', 'A gigantic gentle animal with big ears and a long trunk.', 'The baby elephant sprayed cool water with its trunk.', 'Greek', ['elefant', 'eliphant', 'elephent']],
  ['balloon', '🎈', 'Party', 'bal-loon', 'A light colorful bag filled with air that loves to float.', 'A bright red balloon drifted up into the rafters.', 'Italian', ['baloon', 'ballon', 'baloun']],
  ['cupcake', '🧁', 'Food', 'cup-cake', 'A tiny sweet cake topped with swirled frosting and sprinkles.', 'We decorated each fluffy cupcake with rainbow stars.', 'English', ['cupcak', 'kupcake', 'cupcaek']],
  ['popcorn', '🍿', 'Food', 'pop-corn', 'Fluffy puffed corn kernels enjoyed during movie night.', 'Warm buttery popcorn filled the whole cozy room.', 'English', ['popkorn', 'popcorne', 'popcarn']],
  ['pumpkin', '🎃', 'Nature', 'pump-kin', 'A plump round orange squash that grows on leafy vines.', 'We carved a silly smiling grin into our pumpkin.', 'Greek', ['pumkin', 'pumpken', 'pumken']],
  ['lantern', '🏮', 'Object', 'lan-tern', 'A glowing portable light carried on evening adventures.', 'Golden paper lanterns flickered above the stage.', 'Greek', ['lanturn', 'lantren', 'lantarn']],
  ['bicycle', '🚲', 'Travel', 'bi-cy-cle', 'A speedy two-wheeled ride powered by your pedals.', 'Leo rang the silver bell on his blue bicycle.', 'Greek', ['bisicle', 'bycicle', 'bicycel']],
  ['compass', '🧭', 'Travel', 'com-pass', 'A clever tool with a spinning needle pointing north.', 'The explorer checked her shiny brass compass.', 'Latin', ['compas', 'cumpass', 'compess']],
  ['feather', '🪶', 'Nature', 'fea-ther', 'A super light soft plume that covers a bird’s wings.', 'A speckled blue feather drifted gently to the deck.', 'Old English', ['fether', 'feathur', 'faether']],
  ['sunbeam', '🌤️', 'Nature', 'sun-beam', 'A bright warm ray of sunlight shining through leaves.', 'Dust motes danced inside a golden morning sunbeam.', 'Old English', ['sunbeem', 'sunbeme', 'sunbiem']],
  ['captain', '🏴‍☠️', 'Story', 'cap-tain', 'The brave leader in charge of a ship or starship crew.', 'Captain Zara steered past the glittering coral reef.', 'Latin', ['capten', 'captin', 'kaptain']],
  ['library', '🏛️', 'School', 'li-brar-y', 'A cozy treasure house overflowing with wonderful books.', 'We borrowed five adventure tales from the library.', 'Latin', ['libary', 'librery', 'lybrary']],
  ['crystal', '💎', 'Nature', 'crys-tal', 'A clear sparkling mineral shaped with shiny flat sides.', 'The cave glowed softly with bright purple crystal.', 'Greek', ['cristal', 'crystel', 'krystal']],
  ['diamond', '💠', 'Shape', 'di-a-mond', 'A sparkling precious gem and a four-sided kite shape.', 'The morning dew shone like a tiny diamond.', 'Greek', ['dimond', 'diamund', 'dyamond']],
  ['thunder', '⛈️', 'Weather', 'thun-der', 'The booming drum sound that rolls across storm clouds.', 'Faraway thunder rumbled like a sleepy giant.', 'Old English', ['thundur', 'thundar', 'thundr']],
  ['volcano', '🌋', 'Nature', 'vol-ca-no', 'A dramatic mountain that can send glowing lava skyward.', 'We built a fizzing baking-soda volcano for science.', 'Italian', ['volkano', 'vulcano', 'volcanow']],
  ['whisper', '🤫', 'Action', 'whis-per', 'To speak in a super soft quiet breathy voice.', 'She leaned in to whisper the secret clubhouse code.', 'Old English', ['wisper', 'whispur', 'whispar']],
  ['kitchen', '🍳', 'Home', 'kitch-en', 'The yummy room where families cook meals and bake treats.', 'Sweet cinnamon smells floated out of the kitchen.', 'Old English', ['kichen', 'kitchin', 'kitcheng']],
  ['blanket', '🛌', 'Home', 'blan-ket', 'A thick snuggly cover that keeps you warm and cozy.', 'We built a giant fort using every fluffy blanket.', 'French', ['blankit', 'blankett', 'blenket']],
  ['journey', '🧳', 'Travel', 'jour-ney', 'An exciting trip traveling to a new and wondrous place.', 'Our spelling adventure is a joyful magical journey!', 'French', ['jurney', 'journy', 'jerney']],
  ['picture', '🖼️', 'Art', 'pic-ture', 'A painted scene, drawing, or photo that captures a moment.', 'Hana framed her colorful picture of a flying whale.', 'Latin', ['pikture', 'picter', 'pictur']],
  ['harmony', '🎶', 'Music', 'har-mo-ny', 'Musical notes blending sweetly together in agreement.', 'The choir sang together in shimmering bright harmony.', 'Greek', ['harmany', 'harmonee', 'hormony']],
  ['mystery', '🔍', 'Story', 'mys-ter-y', 'A clever puzzle or secret waiting to be solved.', 'The missing golden key was a fun mystery!', 'Greek', ['mistery', 'mystry', 'mystary']],
  ['pancake', '🥞', 'Food', 'pan-cake', 'A fluffy round griddle treat drizzled with sweet syrup.', 'We stacked three golden pancake towers on Sunday.', 'English', ['pankake', 'pancaek', 'pancak']],
  ['sparkle', '✨', 'Action', 'spar-kle', 'To twinkle and glitter with tiny flashes of light.', 'The starlight stage lights shimmer and sparkle!', 'English', ['sparkel', 'sparkul', 'sperkle']],
  ['morning', '🌅', 'Time', 'morn-ing', 'The fresh bright part of the day when the sun wakes up.', 'The roosters crowed cheerfully every sunny morning.', 'Old English', ['mornin', 'mourning', 'morneng']],
  ['evening', '🌆', 'Time', 'eve-ning', 'The calm glowing time when sunset fades into stars.', 'Fireflies appeared softly in the warm evening air.', 'Old English', ['evning', 'evenin', 'eveneng']],
  ['meadow', '🌾', 'Nature', 'mead-ow', 'A wide sunny grassy field dotted with wildflowers.', 'Butterflies fluttered joyfully over the green meadow.', 'Old English', ['medow', 'meadoe', 'medowe']],
  ['squirrel', '🐿️', 'Animal', 'squir-rel', 'A nimble bushy-tailed climber that hides acorns.', 'A clever squirrel tucked two nuts under the oak.', 'Greek', ['squirel', 'squrrel', 'skwirrel']],
  ['octopus', '🐙', 'Animal', 'oc-to-pus', 'A super smart sea creature with eight wiggly arms.', 'The curious octopus opened a tiny jar underwater.', 'Greek', ['octupus', 'octopuss', 'oktopus']],
  ['unicorn', '🦄', 'Story', 'u-ni-corn', 'A dreamy mythical horse with a gleaming spiral horn.', 'The rainbow unicorn trotted across the misty clouds.', 'Latin', ['unacorn', 'younicorn', 'unicorne']],
  ['pyramid', '🔺', 'History', 'pyr-a-mid', 'An ancient towering triangle-sided monument in Egypt.', 'The golden pyramid stood tall against the desert sky.', 'Greek', ['piramid', 'pyramed', 'pyrymid']],
  ['mermaid', '🧜‍♀️', 'Story', 'mer-maid', 'A magical sea storyteller with a shimmering fish tail.', 'The singing mermaid swam beside bright sea turtles.', 'Old English', ['murmaid', 'mermade', 'mermayd']],
  ['treasure', '🏴‍☠️', 'Story', 'trea-sure', 'A glowing chest of gems, coins, and prized keepsakes.', 'The pirates buried shiny treasure beside the palm.', 'Greek', ['tresure', 'treashure', 'treaser']],
  ['friendly', '🤝', 'Feeling', 'friend-ly', 'Warm, welcoming, and kind to everyone you meet.', 'The friendly host waved to all three contestants.', 'Old English', ['frendly', 'freindly', 'friendlee']],
  ['calendar', '📅', 'School', 'cal-en-dar', 'A chart showing months, weeks, and special holidays.', 'We circled the spelling bee date on our calendar.', 'Latin', ['calender', 'calandar', 'calendor']],
  ['mountain', '⛰️', 'Nature', 'moun-tain', 'A huge towering landform reaching high into the clouds.', 'Snow crowned the peak of the mighty blue mountain.', 'Latin', ['mounten', 'mountin', 'mowntain']],
  ['butterfly', '🦋', 'Animal', 'but-ter-fly', 'A delicate winged insect painted in bright patterns.', 'A monarch butterfly rested gently on Maya’s hand.', 'Old English', ['buterfly', 'butterfli', 'butterflie']],
  ['chocolate', '🍫', 'Food', 'choc-o-late', 'A rich sweet treat made from roasted cacao beans.', 'We sipped warm foamy chocolate after sledding.', 'Nahuatl', ['choclate', 'chocolit', 'chocalate']],
  ['dinosaur', '🦕', 'Animal', 'di-no-saur', 'An awesome giant reptile that roamed Earth long ago.', 'Finn knows the name of every single dinosaur!', 'Greek', ['dinosore', 'dinosar', 'dynosaur']],
];

const LEVEL_5: WordTuple[] = [
  ['adventure', '🗺️', 'Story', 'ad-ven-ture', 'An exciting bold journey filled with surprises.', 'Every new book opens the door to an adventure!', 'Latin', ['adventur', 'adventcher', 'advanture']],
  ['astronaut', '🧑‍🚀', 'Space', 'as-tro-naut', 'A brave explorer trained to fly into outer space.', 'The astronaut waved happily from the space station.', 'Greek', ['astronot', 'astronaught', 'astranaut']],
  ['celebrate', '🎉', 'Party', 'cel-e-brate', 'To cheer, dance, and mark a joyful happy moment.', 'Let us celebrate with confetti and golden stars!', 'Latin', ['selabrate', 'celebrat', 'celibrate']],
  ['curiosity', '🔭', 'Feeling', 'cu-ri-os-i-ty', 'An eager spark to explore, ask why, and learn more.', 'Her curiosity helped her discover a brand-new star.', 'Latin', ['curiosety', 'curiositty', 'curiousity']],
  ['dazzling', '✨', 'Style', 'daz-zling', 'So wonderfully bright and sparkling it makes you smile.', 'The spotlight cast a dazzling rainbow across the stage.', 'English', ['dazling', 'dazzeling', 'dazzleng']],
  ['discovery', '🧪', 'Science', 'dis-cov-er-y', 'Finding or learning something awesome for the first time.', 'The microscope revealed a tiny amazing discovery!', 'French', ['discovry', 'discoverey', 'discuvory']],
  ['enormous', '🐋', 'Size', 'e-nor-mous', 'Truly gigantic — way bigger than ordinary things!', 'An enormous whale swam silently beneath our boat.', 'Latin', ['enormus', 'enormos', 'inormous']],
  ['fantastic', '🌟', 'Feeling', 'fan-tas-tic', 'So wonderfully great and exciting it feels magical.', 'You did a fantastic job spelling that tricky word!', 'Greek', ['fantastik', 'fentastic', 'fantastick']],
  ['galaxy', '🌌', 'Space', 'gal-ax-y', 'A giant swirling swirl of billions of glowing stars.', 'Our Earth orbits inside the spiral Milky Way galaxy.', 'Greek', ['galexy', 'galaxey', 'galaxi']],
  ['glittering', '💫', 'Style', 'glit-ter-ing', 'Shining brightly with dozens of sparkling tiny flashes.', 'The glittering trophy spun proudly on the velvet stand.', 'Old Norse', ['glitering', 'glitterin', 'glitterng']],
  ['hurricane', '🌀', 'Weather', 'hur-ri-cane', 'A powerful swirling ocean storm with howling winds.', 'Ships steered safely away from the big hurricane.', 'Taino', ['huricane', 'hurricain', 'hurracane']],
  ['imagination', '🎨', 'Mind', 'i-mag-i-na-tion', 'Your brain’s superpower to picture magical new worlds.', 'Use your imagination to paint a floating island!', 'Latin', ['imaginashun', 'imagenation', 'imajination']],
  ['invisible', '👻', 'Science', 'in-vis-i-ble', 'Completely impossible to see with your eyes.', 'Gentle breezes are invisible, yet you feel them blow.', 'Latin', ['invisable', 'invisble', 'envizable']],
  ['labyrinth', '🧩', 'Story', 'lab-y-rinth', 'A giant winding maze full of twisting paths.', 'They solved the garden labyrinth before sunset.', 'Greek', ['labirinth', 'labrynth', 'laberinth']],
  ['magnifying', '🔎', 'Science', 'mag-ni-fy-ing', 'Making tiny things appear much bigger and clearer.', 'She spotted beetle stripes with a magnifying glass.', 'Latin', ['magnifing', 'magnyfying', 'magnifyng']],
  ['melody', '🎼', 'Music', 'mel-o-dy', 'A sweet catchy tune that you love to hum along with.', 'The wooden flute played a gentle soaring melody.', 'Greek', ['melodee', 'mellody', 'melady']],
  ['microphone', '🎤', 'Stage', 'mi-cro-phone', 'A stage tool that carries your voice loud and clear.', 'Barnaby held the shiny chrome microphone up high.', 'Greek', ['microfone', 'mikrophone', 'micraphone']],
  ['necessary', '✅', 'School', 'nec-es-sar-y', 'Really needed and important to get the job done.', 'A warm scarf is necessary on a frosty snow day.', 'Latin', ['necesary', 'neccessary', 'necessery']],
  ['orchestra', '🎻', 'Music', 'or-ches-tra', 'A large musical group playing violins, brass, and drums.', 'The orchestra lifted the room with soaring notes.', 'Greek', ['orkestra', 'orchestre', 'orchistra']],
  ['parachute', '🪂', 'Travel', 'par-a-chute', 'A wide fabric canopy that drifts gently down from the sky.', 'The colorful parachute glided gracefully to the field.', 'French', ['parashute', 'parachut', 'parichute']],
  ['pavilion', '🏛️', 'Place', 'pa-vil-ion', 'A fancy open-sided stage or tent built for gatherings.', 'The spelling bee festival opened at the sunny pavilion.', 'French', ['pavillion', 'pavilien', 'pavilionn']],
  ['photography', '📸', 'Art', 'pho-tog-ra-phy', 'The creative art of capturing light and smiles with a camera.', 'She learned wildlife photography during summer camp.', 'Greek', ['fotography', 'photografy', 'photogrophy']],
  ['pineapple', '🍍', 'Food', 'pine-ap-ple', 'A spiky tropical fruit bursting with sweet golden juice.', 'Fresh pineapple rings taste great after swimming.', 'English', ['pineapel', 'pineaple', 'pyneapple']],
  ['question', '❓', 'School', 'ques-tion', 'Something curious you ask when you want an answer.', 'That is a super thoughtful question for our host!', 'Latin', ['queschun', 'queston', 'qestion']],
  ['rectangle', '▭', 'Shape', 'rec-tan-gle', 'A neat four-sided shape with square corners and paired sides.', 'The giant glowing Jumbotron is a wide rectangle.', 'Latin', ['rectangel', 'rektangle', 'rectangul']],
  ['restaurant', '🍽️', 'Place', 'res-tau-rant', 'A cozy place where chefs prepare tasty meals for guests.', 'We celebrated our trophy win at the pizza restaurant.', 'French', ['restorant', 'resteraunt', 'resturant']],
  ['satellite', '🛰️', 'Space', 'sat-el-lite', 'A bright machine or moon orbiting gracefully around a planet.', 'The weather satellite sends photos from high above.', 'Latin', ['sattelite', 'satelite', 'satellight']],
  ['sculpture', '🗿', 'Art', 'sculp-ture', 'Three-dimensional art carved or shaped from clay or stone.', 'They unveiled a gleaming bronze bee sculpture.', 'Latin', ['sculpter', 'sculptur', 'scultpure']],
  ['silhouette', '👤', 'Art', 'sil-hou-ette', 'A dark outline shape standing out against bright light.', 'We spotted the owl’s silhouette against the moon.', 'French', ['silouette', 'silhouet', 'sillhouette']],
  ['spaceman', '🚀', 'Space', 'space-man', 'A classic storybook explorer voyaging among stars.', 'The toy spaceman perched beside our wooden blocks.', 'English', ['spacemen', 'spacman', 'spaseman']],
  ['spaghetti', '🍝', 'Food', 'spa-ghet-ti', 'Long twirly Italian pasta noodles served with tasty sauce.', 'Mateo twirled yummy spaghetti around his fork.', 'Italian', ['spagetti', 'spaghettie', 'spagheti']],
  ['spotlight', '🔦', 'Stage', 'spot-light', 'A focused glowing beam highlighting the star on stage.', 'The golden spotlight beamed right onto Zara!', 'English', ['spotlite', 'spotlyght', 'spotligh']],
  ['strawberry', '🍓', 'Food', 'straw-ber-ry', 'A juicy sweet red berry flecked with tiny golden seeds.', 'Every strawberry tasted like pure summer sunshine.', 'Old English', ['strawbery', 'strawberrie', 'strobbery']],
  ['submarine', '🚢', 'Travel', 'sub-ma-rine', 'An underwater vessel that glides silently down deep.', 'The yellow submarine peeked at glowing jellyfish.', 'Latin', ['submarene', 'submerine', 'submarin']],
  ['sunflower', '🌻', 'Nature', 'sun-flow-er', 'A towering sunny bloom that turns toward morning light.', 'Our giant sunflower grew taller than the fence!', 'English', ['sunflour', 'sunflowr', 'sunflowar']],
  ['telescope', '🔭', 'Space', 'tel-e-scope', 'A tube of lenses that brings distant stars up close.', 'Through the telescope we counted four moons of Jupiter!', 'Greek', ['telascope', 'teleskop', 'telescop']],
  ['tournament', '🏆', 'Sport', 'tour-na-ment', 'A lively multi-round contest to crown a grand champion.', 'Good luck in the championship spelling tournament!', 'French', ['tornament', 'tournamant', 'turnament']],
  ['umbrella', '☂️', 'Weather', 'um-brel-la', 'A handy folding canopy that shields you from rain.', 'Pop open your bright polka-dot umbrella outside!', 'Italian', ['umbrela', 'umbrilla', 'umbrellah']],
  ['vacation', '🏝️', 'Travel', 'va-ca-tion', 'A relaxing fun holiday away from regular routines.', 'Our beach vacation was packed with seashells.', 'Latin', ['vacasion', 'vacashun', 'vacaton']],
  ['vegetable', '🥕', 'Food', 'veg-e-ta-ble', 'A wholesome crunchy plant food like carrots or peas.', 'Broccoli is a super-green crunchy vegetable.', 'Latin', ['vegtable', 'vegitable', 'vegetabel']],
  ['xylophone', '🎹', 'Music', 'xy-lo-phone', 'A bright musical instrument with wooden or metal bars.', 'She tapped a sparkling tune on the rainbow xylophone.', 'Greek', ['zylophone', 'xylofone', 'xylaphone']],
  ['yesterday', '🕰️', 'Time', 'yes-ter-day', 'The day that came right before today.', 'Yesterday we practiced twenty new tricky words!', 'Old English', ['yesturday', 'yesterdai', 'yestarday']],
  ['brilliant', '💡', 'Mind', 'bril-liant', 'Sparklingly bright or wonderfully clever and smart.', 'What a brilliant way to remember that spelling!', 'French', ['briliant', 'brillent', 'brillyant']],
  ['carousel', '🎠', 'Fun', 'car-ou-sel', 'A cheerful spinning merry-go-round painted with horses.', 'The sparkling carousel chimed joyful carnival tunes.', 'Italian', ['carosel', 'carousell', 'karousel']],
  ['champion', '🥇', 'Sport', 'cham-pi-on', 'The triumphant winner who finishes right at the top.', 'The cheering crowd clapped for the spelling champion!', 'Latin', ['champian', 'champoin', 'champuon']],
];

const LEVEL_6: WordTuple[] = [
  ['accommodate', '🏨', 'Verb', 'ac-com-mo-date', 'To happily make room or adjust so everyone fits.', 'Our big stage can accommodate all the cheering families.', 'Latin', ['acommodate', 'accomodate', 'acomodate']],
  ['archaeology', '🏺', 'Science', 'ar-chae-ol-o-gy', 'Studying ancient treasures and stories buried in earth.', 'She dreams of studying archaeology in sunny Egypt.', 'Greek', ['archeology', 'archaelogy', 'arkaeology']],
  ['atmosphere', '🌍', 'Space', 'at-mos-phere', 'The blanket of air wrapped snugly around a planet.', 'Meteors sparkle brightly as they enter the atmosphere.', 'Greek', ['atmosfere', 'atmusphere', 'atmoshere']],
  ['bioluminescence', '🪼', 'Science', 'bi-o-lu-mi-nes-cence', 'Living creatures making their own magical glowing light.', 'Deep-sea jellyfish sparkle thanks to bioluminescence.', 'Greek/Latin', ['bioluminesence', 'bioluminscence', 'biolumenescence']],
  ['camouflage', '🦎', 'Nature', 'cam-ou-flage', 'Colors and patterns that help creatures blend right in.', 'The leafy bug uses clever camouflage to stay hidden.', 'French', ['camoflage', 'camouflauge', 'camouflag']],
  ['catastrophe', '🌪️', 'Story', 'ca-tas-tro-phe', 'A sudden big disaster or giant turn of trouble.', 'Quick teamwork prevented a cupcake catastrophe!', 'Greek', ['catastrofe', 'catastrophee', 'catastrophy']],
  ['chameleon', '🦎', 'Animal', 'cha-me-le-on', 'A color-changing lizard with curling tail and swiveling eyes.', 'The shy chameleon turned emerald green on the leaf.', 'Greek', ['cameleon', 'chamelion', 'chamelon']],
  ['chronology', '⏳', 'History', 'chro-nol-o-gy', 'Arranging exciting events neatly in order of time.', 'Our timeline shows the chronology of space flights.', 'Greek', ['cronology', 'chronolgy', 'chronologee']],
  ['constellation', '✨', 'Space', 'con-stel-la-tion', 'A starry picture pattern connecting bright night stars.', 'Orion is a famous constellation shining every winter.', 'Latin', ['constelation', 'constallation', 'constellashun']],
  ['encyclopedia', '📚', 'School', 'en-cy-clo-pe-di-a', 'A giant reference collection packed with amazing facts.', 'I read about penguins in the illustrated encyclopedia.', 'Greek', ['ensyclopedia', 'encyclopedea', 'encyclopidia']],
  ['entrepreneur', '💼', 'Career', 'en-tre-pre-neur', 'A creative inventor who builds a brand-new business.', 'The young entrepreneur opened a sunny lemonade stand.', 'French', ['entreprenuer', 'entrapreneur', 'entreprener']],
  ['exaggerate', '😮', 'Verb', 'ex-ag-ger-ate', 'To stretch a story to sound way bigger than it really is.', 'Do not exaggerate the size of the fish you caught!', 'Latin', ['exagerate', 'exaggerat', 'exagerrate']],
  ['extraordinary', '🌠', 'Style', 'ex-tra-or-di-nar-y', 'Wonderfully special and far beyond the everyday.', 'Every speller on this stage is truly extraordinary!', 'Latin', ['extrordinary', 'extraordinery', 'extraordanary']],
  ['fluorescent', '💡', 'Science', 'flu-o-res-cent', 'Glowing super brightly with crisp luminous color.', 'Neon fluorescent stars lit up the studio archway.', 'Latin', ['flourescent', 'fluoresent', 'florescent']],
  ['geometry', '📐', 'Math', 'ge-om-e-try', 'The fun branch of math exploring shapes, lines, and angles.', 'Engineers use geometry to build sparkling domes.', 'Greek', ['geomitry', 'geometery', 'geomtry']],
  ['hemisphere', '🌐', 'Geography', 'hem-i-sphere', 'One exact half of a globe or giant round planet.', 'Summer in the northern hemisphere feels bright and long.', 'Greek', ['hemisfere', 'hemesphere', 'hemisphir']],
  ['hieroglyphic', '𓂀', 'History', 'hi-er-o-glyph-ic', 'Ancient picture-symbol writing carved on temple walls.', 'The explorer decoded a golden hieroglyphic scroll.', 'Greek', ['hiroglyphic', 'hieroglyfic', 'heieroglyphic']],
  ['hypothesis', '🔬', 'Science', 'hy-poth-e-sis', 'A smart educated guess you test with an experiment.', 'First write your hypothesis before mixing the potions.', 'Greek', ['hypotheisis', 'hypothesis', 'hipothesis']],
  ['independent', '🦅', 'Style', 'in-de-pen-dent', 'Able to shine, think, and manage things on your own.', 'Becoming an independent reader feels super proud!', 'Latin', ['independant', 'indepedent', 'indipendent']],
  ['kaleidoscope', '🔮', 'Art', 'ka-lei-do-scope', 'A mirror toy that twists beads into shifting starry art.', 'One turn of the kaleidoscope made sparkling diamonds.', 'Greek', ['kalidoscope', 'kaleidoskope', 'kaleidascope']],
  ['lightning', '⚡', 'Weather', 'light-ning', 'A bright zigzag flash of electricity leaping through clouds.', 'Bright lightning painted the horizon for one heartbeat.', 'Old English', ['lightening', 'litening', 'lightneng']],
  ['magnificent', '👑', 'Style', 'mag-nif-i-cent', 'Impressively grand, stunning, and breathtakingly fine.', 'The crimson velvet theater looked truly magnificent.', 'Latin', ['magnificient', 'magnifisent', 'magneficent']],
  ['metamorphosis', '🦋', 'Science', 'met-a-mor-pho-sis', 'A magical transformation, like caterpillar to butterfly.', 'Metamorphosis turns a tiny crawler into soaring wings.', 'Greek', ['metamorphasis', 'metamorphosis', 'metamorfosis']],
  ['mischievous', '😜', 'Style', 'mis-chie-vous', 'Playfully cheeky and always hatching harmless pranks.', 'The mischievous fox hid the shiny compass behind a log.', 'French', ['mischevious', 'mischievious', 'mischevous']],
  ['neighborhood', '🏘️', 'Place', 'neigh-bor-hood', 'The friendly community of homes right around yours.', 'Our sunny neighborhood hosted a giant chalk festival.', 'Old English', ['neiborhood', 'nieghborhood', 'neighborhod']],
  ['onomatopoeia', '💥', 'Language', 'on-o-mat-o-poe-ia', 'A sound-effect word that imitates the noise it names.', 'Buzz, splash, and kaboom are fun onomatopoeia words!', 'Greek', ['onomatopeia', 'onomatopoaia', 'onomatopeya']],
  ['paleontologist', '🦖', 'Science', 'pa-le-on-tol-o-gist', 'A scientist who studies ancient fossils and dinosaurs.', 'The paleontologist gently brushed dust from a fossil.', 'Greek', ['paleontolegist', 'paliantologist', 'paliontologist']],
  ['parliament', '🏛️', 'History', 'par-lia-ment', 'An official council where leaders debate and make laws.', 'The grand clock tower stands right beside parliament.', 'French', ['parlament', 'parliment', 'parliamant']],
  ['perseverance', '🧗', 'Mind', 'per-se-ver-ance', 'Brave steady effort that keeps going when things get tough.', 'Her cheerful perseverance won the golden spelling trophy!', 'Latin', ['perseverence', 'perserverance', 'persevearance']],
  ['phenomenon', '🌌', 'Science', 'phe-nom-e-non', 'An awesome rare event that amazes everyone who sees it.', 'The dancing green aurora is a dazzling sky phenomenon.', 'Greek', ['fenomenon', 'phenominon', 'phenomenan']],
  ['pneumonia', '🩺', 'Health', 'pneu-mo-ni-a', 'An illness of the lungs that starts with a silent P!', 'Watch out for that sneaky silent P in pneumonia.', 'Greek', ['numonia', 'pnuemonia', 'pneumona']],
  ['pronunciation', '🗣️', 'Language', 'pro-nun-ci-a-tion', 'The exact clear way a word is spoken out loud.', 'Tap Hear Word to check the crisp pronunciation.', 'Latin', ['pronounciation', 'pronunciashun', 'pronuncation']],
  ['questionnaire', '📝', 'School', 'ques-tion-naire', 'A neat printed sheet full of survey questions.', 'Everyone filled out the favorite-book questionnaire.', 'French', ['questionaire', 'questionairre', 'questionneire']],
  ['refrigerator', '🧊', 'Home', 're-frig-er-a-tor', 'A chilly kitchen appliance keeping snacks fresh and crisp.', 'The tall refrigerator hummed quietly all afternoon.', 'Latin', ['refridgerator', 'refrigarator', 'refregirator']],
  ['renaissance', '🎨', 'History', 'ren-ais-sance', 'A joyful golden rebirth of art, music, and discovery.', 'Leonardo painted wonders during the bright Renaissance.', 'French', ['renaisance', 'rennaissance', 'renessance']],
  ['rhythm', '🥁', 'Music', 'rhy-thm', 'A steady repeating pattern of beats in music or poetry.', 'Clap along to the funky marimba rhythm!', 'Greek', ['rythm', 'rhythum', 'rithm']],
  ['souvenir', '🎁', 'Travel', 'sou-ve-nir', 'A charming keepsake reminding you of a great trip.', 'We bought a miniature Eiffel Tower souvenir.', 'French', ['suvenir', 'souvenier', 'souveneer']],
  ['spectacular', '🎆', 'Style', 'spec-tac-u-lar', 'Thrillingly grand and breathtaking to behold.', 'Fireworks lit up the night in a spectacular finale!', 'Latin', ['spectaculer', 'spektacular', 'spectackular']],
  ['symphony', '🎻', 'Music', 'sym-pho-ny', 'A grand soaring musical piece written for an orchestra.', 'The final brass note of the symphony made us cheer.', 'Greek', ['simphony', 'symfony', 'symphonee']],
  ['thermometer', '🌡️', 'Science', 'ther-mom-e-ter', 'A measuring tool that tells you how warm or cold it is.', 'The outdoor thermometer climbed toward sunny eighty.', 'Greek', ['thermometor', 'thermomiter', 'thurmometer']],
  ['trampoline', '🤸', 'Play', 'tram-po-line', 'A bouncy springy mat that lets you soar safely upward.', 'She giggled doing tuck jumps on the trampoline.', 'Italian', ['trampolin', 'trampaleen', 'trampolean']],
  ['ventriloquist', '🪆', 'Stage', 'ven-tril-o-quist', 'A performer who makes a puppet seem to talk all alone.', 'The silly ventriloquist fooled the laughing crowd.', 'Latin', ['ventriloquest', 'ventriliquist', 'ventrilocwist']],
  ['vocabulary', '📖', 'Language', 'vo-cab-u-lar-y', 'All the wonderful words you know, speak, and spell.', 'Every game builds your sparkling new vocabulary!', 'Latin', ['vocabulery', 'vocabularry', 'vocabullary']],
  ['yacht', '⛵', 'Travel', 'yacht', 'A sleek gleaming sailboat used for ocean voyages.', 'The snowy white yacht glided across the sunny bay.', 'Dutch', ['yot', 'yat', 'yaught']],
  ['zucchini', '🥒', 'Food', 'zuc-chi-ni', 'A tender green garden squash delicious baked in bread.', 'Fresh garden zucchini grew huge by late July.', 'Italian', ['zuchini', 'zuccini', 'zoukini']],
];

export const ALL_WORDS: WordEntry[] = [
  ...hydrate(1, LEVEL_1),
  ...hydrate(2, LEVEL_2),
  ...hydrate(3, LEVEL_3),
  ...hydrate(4, LEVEL_4),
  ...hydrate(5, LEVEL_5),
  ...hydrate(6, LEVEL_6),
];

export function getWordsForLevel(
  level: AgeLevel,
  customWords: WordEntry[] = [],
  mode: 'age' | 'tricky' | 'custom' = 'age',
  trickyList: string[] = []
): WordEntry[] {
  if (mode === 'custom' && customWords.length > 0) {
    return [...customWords];
  }
  if (mode === 'tricky' && trickyList.length > 0) {
    const trickySet = new Set(trickyList.map((w) => w.toLowerCase()));
    const combined = [...ALL_WORDS, ...customWords];
    const hits = combined.filter((entry) => trickySet.has(entry.word.toLowerCase()));
    if (hits.length > 0) return hits;
  }
  const exact = ALL_WORDS.filter((w) => w.ageLevel === level);
  const matchingCustom = customWords.filter((w) => w.ageLevel === level);
  return [...matchingCustom, ...exact];
}

export function shuffleWords<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function maskWordInSentence(sentence: string, word: string): string {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}(s|es|ed|ing)?\\b`, 'gi');
  return sentence.replace(regex, '_____');
}
