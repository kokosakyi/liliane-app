export const STORY_BOOKS = [
  {
    id: 'bk-meadow',
    title: 'Barnaby’s Rainbow Kite',
    tier: 1,
    cover: '/assets/nano/world-tier1-meadow.png',
    pages: [
      'Barnaby Bunny ran out into the sunny meadow with a bright rainbow kite.',
      'A gentle breeze lifted the kite higher and higher past the yellow daisies.',
      'Suddenly, the kite tangled softly in a leafy willow branch — oh no!',
      'Professor Hoot swooped down to untangle the ribbon, and they cheered together!',
    ],
    quiz: {
      q: 'Who helped Barnaby untangle the kite?',
      choices: ['Professor Hoot', 'A sleeping turtle', 'A penguin'],
      a: 'Professor Hoot',
    },
  },
  {
    id: 'bk-dino',
    title: 'The Little Dino Who Shared',
    tier: 2,
    cover: '/assets/nano/scene-dino.png',
    pages: [
      'Tiny Triceratops discovered a secret patch of glowing golden ferns.',
      'Her friend Stegosaurus looked hungry after a long hike up the volcano trail.',
      'She smiled and pushed half the crunchy ferns right over to her friend.',
      'Sharing turned a tiny snack into the happiest dinosaur picnic in the valley!',
    ],
    quiz: {
      q: 'What did Tiny Triceratops find?',
      choices: ['Golden ferns', 'Snowballs', 'A skateboard'],
      a: 'Golden ferns',
    },
  },
  {
    id: 'bk-ocean',
    title: 'The Pearl Compass',
    tier: 3,
    cover: '/assets/nano/scene-ocean.png',
    pages: [
      'Diver Mia spotted a shimmering pearl compass resting beside a coral arch.',
      'Instead of pointing north, the compass spun toward a friendly baby dolphin!',
      'The dolphin led Mia safely back to the sunlit lagoon where her boat waited.',
      'Mia kept the pearl compass as a reminder to always stay curious and kind.',
    ],
    quiz: {
      q: 'Where did the pearl compass lead Diver Mia?',
      choices: ['To a friendly baby dolphin', 'Into a desert', 'To a mountain peak'],
      a: 'To a friendly baby dolphin',
    },
  },
  {
    id: 'bk-space',
    title: 'Starlight Express',
    tier: 4,
    cover: '/assets/nano/scene-space.png',
    pages: [
      'Every Friday at dusk, the Starlight Express glides across Saturn’s icy rings.',
      'Young astronauts check their telescopes and collect sparkling stardust notes.',
      'When a tiny satellite lost its way, the crew beamed a bright lantern signal.',
      'With teamwork and clever math, every ship sailed home safely beneath the Moon.',
    ],
    quiz: {
      q: 'How did the crew guide the lost satellite?',
      choices: ['A bright lantern signal', 'Throwing rocks', 'Turning off the lights'],
      a: 'A bright lantern signal',
    },
  },
]

export const STORY_BUILD_OPTIONS = {
  hero: ['Barnaby Bunny', 'Princess Nova', 'Sir Bouncy the Knight', 'Captain Mia'],
  buddy: ['a wise owl', 'a giggling dolphin', 'a tiny dragon', 'a clever fox'],
  place: ['an enchanted treehouse', 'a coral castle', 'a sparkling space station', 'a dino meadow'],
  treasure: ['a golden compass', 'a rainbow paintbrush', 'a singing shell', 'a starlight lantern'],
}
