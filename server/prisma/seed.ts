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

  console.log('Seed complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
