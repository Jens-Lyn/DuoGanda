import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding DuoGanda database...')

  // Initialize singleton streak record
  await prisma.streak.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      currentStreak: 0,
      longestStreak: 0,
      totalXp: 0,
      dailyGoalXp: 20,
    },
  })
  console.log('✓ Streak initialized')

  // ─── Unit 1: Greetings (Empisa) ───
  const unit1 = await prisma.unit.upsert({
    where: { slug: 'greetings' },
    update: {},
    create: {
      title: 'Greetings',
      description: 'Learn essential Luganda greetings and polite expressions',
      slug: 'greetings',
      order: 1,
      iconEmoji: '👋',
      colorHex: '#D90000',
    },
  })
  console.log(`✓ Unit created: ${unit1.title}`)

  // ─── Lesson 1: Basic Greetings ───
  const lesson1 = await prisma.lesson.upsert({
    where: { slug: 'basic-greetings' },
    update: {},
    create: {
      unitId: unit1.id,
      title: 'Basic Greetings',
      slug: 'basic-greetings',
      order: 1,
      xpReward: 10,
      lessonType: 'STANDARD',
    },
  })
  console.log(`✓ Lesson created: ${lesson1.title}`)

  // ─── Lesson 2: Introductions ───
  const lesson2 = await prisma.lesson.upsert({
    where: { slug: 'introductions' },
    update: {},
    create: {
      unitId: unit1.id,
      title: 'Introductions',
      slug: 'introductions',
      order: 2,
      xpReward: 10,
      lessonType: 'STANDARD',
    },
  })
  console.log(`✓ Lesson created: ${lesson2.title}`)

  // ─── Lesson 3: Unit Test ───
  const lesson3 = await prisma.lesson.upsert({
    where: { slug: 'greetings-test' },
    update: {},
    create: {
      unitId: unit1.id,
      title: 'Unit Test',
      slug: 'greetings-test',
      order: 3,
      xpReward: 20,
      lessonType: 'UNIT_TEST',
    },
  })
  console.log(`✓ Lesson created: ${lesson3.title}`)

  // ─── Words (from Sternefeld & Nickshere Dictionary 2015 + Grammar 2015) ───
  const words = [
    // Lesson 1 words
    { luganda: 'Wasuze otya', english: 'Good morning', partOfSpeech: 'phrase', nounClass: null, pluralForm: null, verbStem: null, exampleSentence: 'Wasuze otya, ssebo!' },
    { luganda: 'Oli otya', english: 'How are you', partOfSpeech: 'phrase', nounClass: null, pluralForm: null, verbStem: null, exampleSentence: 'Oli otya, nnyabo?' },
    { luganda: 'Nkolima', english: "I'm fine", partOfSpeech: 'phrase', nounClass: null, pluralForm: null, verbStem: null, exampleSentence: 'Nkolima, webale.' },
    { luganda: 'Webale', english: 'Thank you', partOfSpeech: 'phrase', nounClass: null, pluralForm: null, verbStem: null, exampleSentence: 'Webale nnyo!' },
    { luganda: 'Ssebo', english: 'Sir / Mr.', partOfSpeech: 'noun', nounClass: 'I', pluralForm: 'Basebo', verbStem: null, exampleSentence: 'Wasuze otya, ssebo.' },
    { luganda: 'Nnyabo', english: 'Madam / Mrs.', partOfSpeech: 'noun', nounClass: 'I', pluralForm: 'Bannyabo', verbStem: null, exampleSentence: 'Oli otya, nnyabo?' },
    // Lesson 2 words
    { luganda: 'Nze', english: 'I / me', partOfSpeech: 'pronoun', nounClass: null, pluralForm: null, verbStem: null, exampleSentence: 'Nze Jens.' },
    { luganda: 'Erinnya', english: 'Name', partOfSpeech: 'noun', nounClass: 'V/VI', pluralForm: 'Amannya', verbStem: null, exampleSentence: 'Erinnya lyange ndi Jens.' },
    { luganda: 'Nnyonnyola', english: 'Explain', partOfSpeech: 'verb', nounClass: null, pluralForm: null, verbStem: '-nyonnyola', exampleSentence: 'Nnyonnyola kino.' },
    { luganda: 'Wa', english: 'Where', partOfSpeech: 'adverb', nounClass: null, pluralForm: null, verbStem: null, exampleSentence: 'Ova wa?' },
  ]

  for (const w of words) {
    await prisma.word.upsert({
      where: { id: `word-${w.luganda.toLowerCase().replace(/\s+/g, '-')}` },
      update: {},
      create: {
        id: `word-${w.luganda.toLowerCase().replace(/\s+/g, '-')}`,
        unitId: unit1.id,
        luganda: w.luganda,
        english: w.english,
        partOfSpeech: w.partOfSpeech,
        nounClass: w.nounClass,
        pluralForm: w.pluralForm,
        verbStem: w.verbStem,
        exampleSentence: w.exampleSentence,
      },
    })
  }
  console.log(`✓ ${words.length} words created`)

  // ─── Exercises for Lesson 1: Basic Greetings ───
  const wordMap = new Map(words.map((w) => [
    w.luganda,
    `word-${w.luganda.toLowerCase().replace(/\s+/g, '-')}`,
  ]))

  // Exercise 1: MC — What does "Webale" mean?
  const ex1 = await prisma.exercise.create({
    data: {
      lessonId: lesson1.id,
      type: 'MULTIPLE_CHOICE',
      prompt: 'What does "Webale" mean?',
      order: 1,
      options: {
        create: [
          { text: 'Thank you', isCorrect: true, order: 1 },
          { text: 'Good morning', isCorrect: false, order: 2 },
          { text: 'How are you', isCorrect: false, order: 3 },
          { text: "I'm fine", isCorrect: false, order: 4 },
        ],
      },
      words: {
        create: [{ wordId: wordMap.get('Webale')! }],
      },
    },
  })

  // Exercise 2: MC — How do you say "Good morning"?
  const ex2 = await prisma.exercise.create({
    data: {
      lessonId: lesson1.id,
      type: 'MULTIPLE_CHOICE',
      prompt: 'How do you say "Good morning" in Luganda?',
      order: 2,
      options: {
        create: [
          { text: 'Wasuze otya', isCorrect: true, order: 1 },
          { text: 'Oli otya', isCorrect: false, order: 2 },
          { text: 'Nkolima', isCorrect: false, order: 3 },
          { text: 'Webale', isCorrect: false, order: 4 },
        ],
      },
      words: {
        create: [{ wordId: wordMap.get('Wasuze otya')! }],
      },
    },
  })

  // Exercise 3: Translation — "Thank you" → Luganda
  const ex3 = await prisma.exercise.create({
    data: {
      lessonId: lesson1.id,
      type: 'TRANSLATE_TO_LUGANDA',
      prompt: 'Translate to Luganda: "Thank you"',
      order: 3,
      options: {
        create: [
          { text: 'Webale', isCorrect: true, order: 1 },
        ],
      },
      words: {
        create: [{ wordId: wordMap.get('Webale')! }],
      },
    },
  })

  // Exercise 4: Matching — 4 greeting pairs
  const ex4 = await prisma.exercise.create({
    data: {
      lessonId: lesson1.id,
      type: 'MATCHING',
      prompt: 'Match the Luganda greetings to their English meanings',
      order: 4,
      options: {
        create: [
          // Source column (Luganda)
          { text: 'Wasuze otya', isCorrect: false, order: 1, pairId: 'p1', matchSide: 'source' },
          { text: 'Oli otya', isCorrect: false, order: 2, pairId: 'p2', matchSide: 'source' },
          { text: 'Nkolima', isCorrect: false, order: 3, pairId: 'p3', matchSide: 'source' },
          { text: 'Webale', isCorrect: false, order: 4, pairId: 'p4', matchSide: 'source' },
          // Target column (English)
          { text: 'Good morning', isCorrect: false, order: 5, pairId: 'p1', matchSide: 'target' },
          { text: 'How are you', isCorrect: false, order: 6, pairId: 'p2', matchSide: 'target' },
          { text: "I'm fine", isCorrect: false, order: 7, pairId: 'p3', matchSide: 'target' },
          { text: 'Thank you', isCorrect: false, order: 8, pairId: 'p4', matchSide: 'target' },
        ],
      },
      words: {
        create: [
          { wordId: wordMap.get('Wasuze otya')! },
          { wordId: wordMap.get('Oli otya')! },
          { wordId: wordMap.get('Nkolima')! },
          { wordId: wordMap.get('Webale')! },
        ],
      },
    },
  })

  // Exercise 5: MC — How do you address a man respectfully?
  const ex5 = await prisma.exercise.create({
    data: {
      lessonId: lesson1.id,
      type: 'MULTIPLE_CHOICE',
      prompt: 'Which word do you use to address a man respectfully?',
      order: 5,
      options: {
        create: [
          { text: 'Ssebo', isCorrect: true, order: 1 },
          { text: 'Nnyabo', isCorrect: false, order: 2 },
          { text: 'Nze', isCorrect: false, order: 3 },
          { text: 'Wa', isCorrect: false, order: 4 },
        ],
      },
      words: {
        create: [{ wordId: wordMap.get('Ssebo')! }],
      },
    },
  })

  // Exercise 6: Translation — "How are you" → Luganda
  const ex6 = await prisma.exercise.create({
    data: {
      lessonId: lesson1.id,
      type: 'TRANSLATE_TO_LUGANDA',
      prompt: 'Translate to Luganda: "How are you"',
      order: 6,
      options: {
        create: [
          { text: 'Oli otya', isCorrect: true, order: 1 },
        ],
      },
      words: {
        create: [{ wordId: wordMap.get('Oli otya')! }],
      },
    },
  })

  // Exercise 7: Noun Class — "Ssebo" belongs to which class?
  const ex7 = await prisma.exercise.create({
    data: {
      lessonId: lesson1.id,
      type: 'NOUN_CLASS_AGREEMENT',
      prompt: '"Ssebo" (sir/Mr.) belongs to which noun class?',
      order: 7,
      options: {
        create: [
          { text: 'Class I', isCorrect: true, order: 1 },
          { text: 'Class II', isCorrect: false, order: 2 },
          { text: 'Class IV', isCorrect: false, order: 3 },
          { text: 'Class VI', isCorrect: false, order: 4 },
        ],
      },
      words: {
        create: [{ wordId: wordMap.get('Ssebo')! }],
      },
    },
  })

  // Exercise 8: Fill Blank — "Wasuze ___, ssebo!"
  const ex8 = await prisma.exercise.create({
    data: {
      lessonId: lesson1.id,
      type: 'FILL_BLANK',
      prompt: 'Fill in the blank: "Wasuze ___, ssebo!" (Good morning, sir!)',
      order: 8,
      options: {
        create: [
          { text: 'otya', isCorrect: true, order: 1 },
          { text: 'nkolima', isCorrect: false, order: 2 },
          { text: 'webale', isCorrect: false, order: 3 },
          { text: 'nze', isCorrect: false, order: 4 },
        ],
      },
      words: {
        create: [{ wordId: wordMap.get('Wasuze otya')! }],
      },
    },
  })

  console.log(`✓ 8 exercises created for Lesson 1`)

  console.log('Seed complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
