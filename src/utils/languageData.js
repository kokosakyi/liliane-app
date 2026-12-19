export const LANGUAGES = [
  { id: 'fr', label: 'Français (French)', flag: '🇫🇷', ttsLang: 'fr-FR' },
  { id: 'es', label: 'Español (Spanish)', flag: '🇪🇸', ttsLang: 'es-ES' },
]

export const VOCAB_CATEGORIES = [
  {
    id: 'greetings',
    label: 'Greetings',
    items: [
      { emoji: '👋', en: 'Hello', fr: 'Bonjour', frPh: 'bohn-ZHOOR', es: 'Hola', esPh: 'OH-lah' },
      { emoji: '🙏', en: 'Please', fr: "S'il vous plaît", frPh: 'seel voo PLEH', es: 'Por favor', esPh: 'por fah-VOR' },
      { emoji: '💛', en: 'Thank you', fr: 'Merci', frPh: 'mehr-SEE', es: 'Gracias', esPh: 'GRAH-syahs' },
      { emoji: '🌙', en: 'Good night', fr: 'Bonne nuit', frPh: 'bun NWEE', es: 'Buenas noches', esPh: 'BWEH-nahs NOH-chehs' },
    ],
  },
  {
    id: 'animals',
    label: 'Animals',
    items: [
      { emoji: '🐱', en: 'Cat', fr: 'Le chat', frPh: 'luh SHAH', es: 'El gato', esPh: 'ehl GAH-toh' },
      { emoji: '🐶', en: 'Dog', fr: 'Le chien', frPh: 'luh shyahn', es: 'El perro', esPh: 'ehl PEH-roh' },
      { emoji: '🐰', en: 'Rabbit', fr: 'Le lapin', frPh: 'luh lah-PAN', es: 'El conejo', esPh: 'ehl koh-NEH-hoh' },
      { emoji: '🦋', en: 'Butterfly', fr: 'Le papillon', frPh: 'luh pah-pee-YOHN', es: 'La mariposa', esPh: 'lah mah-ree-POH-sah' },
    ],
  },
  {
    id: 'colors',
    label: 'Colors',
    items: [
      { emoji: '🔴', en: 'Red', fr: 'Rouge', frPh: 'ROOZH', es: 'Rojo', esPh: 'ROH-hoh' },
      { emoji: '🔵', en: 'Blue', fr: 'Bleu', frPh: 'BLUH', es: 'Azul', esPh: 'ah-SOOL' },
      { emoji: '🟡', en: 'Yellow', fr: 'Jaune', frPh: 'ZHOHN', es: 'Amarillo', esPh: 'ah-mah-REE-yoh' },
      { emoji: '🟢', en: 'Green', fr: 'Vert', frPh: 'VEHR', es: 'Verde', esPh: 'BEHR-deh' },
    ],
  },
  {
    id: 'numbers',
    label: 'Numbers',
    items: [
      { emoji: '1️⃣', en: 'One', fr: 'Un', frPh: 'UHN', es: 'Uno', esPh: 'OO-noh' },
      { emoji: '2️⃣', en: 'Two', fr: 'Deux', frPh: 'DUH', es: 'Dos', esPh: 'DOHS' },
      { emoji: '3️⃣', en: 'Three', fr: 'Trois', frPh: 'TRWAH', es: 'Tres', esPh: 'TREHS' },
      { emoji: '4️⃣', en: 'Four', fr: 'Quatre', frPh: 'KAH-truh', es: 'Cuatro', esPh: 'KWAH-troh' },
      { emoji: '5️⃣', en: 'Five', fr: 'Cinq', frPh: 'SANK', es: 'Cinco', esPh: 'SEEN-koh' },
    ],
  },
  {
    id: 'food',
    label: 'Food',
    items: [
      { emoji: '🍎', en: 'Apple', fr: 'La pomme', frPh: 'lah POHM', es: 'La manzana', esPh: 'lah mahn-SAH-nah' },
      { emoji: '🥛', en: 'Milk', fr: 'Le lait', frPh: 'luh LEH', es: 'La leche', esPh: 'lah LEH-cheh' },
      { emoji: '🍞', en: 'Bread', fr: 'Le pain', frPh: 'luh PAN', es: 'El pan', esPh: 'ehl PAHN' },
      { emoji: '🍓', en: 'Strawberry', fr: 'La fraise', frPh: 'lah FREHZ', es: 'La fresa', esPh: 'lah FREH-sah' },
    ],
  },
]

export const BILINGUAL_STORIES = {
  fr: [
    {
      title: 'Le Petit Chat Rouge',
      lines: [
        { target: 'Bonjour! Je suis un petit chat.', en: 'Hello! I am a little cat.' },
        { target: 'J’aime manger une pomme rouge.', en: 'I like to eat a red apple.' },
        { target: 'Merci et bonne nuit!', en: 'Thank you and good night!' },
      ],
    },
  ],
  es: [
    {
      title: 'El Conejo Feliz',
      lines: [
        { target: '¡Hola! Soy un conejo verde.', en: 'Hello! I am a green bunny.' },
        { target: 'Veo tres fresas en el jardín.', en: 'I see three strawberries in the garden.' },
        { target: '¡Gracias, amigos!', en: 'Thank you, friends!' },
      ],
    },
  ],
}
