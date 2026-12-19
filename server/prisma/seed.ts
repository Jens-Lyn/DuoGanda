import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding DuoGanda database...')

  const streak = await prisma.streak.upsert({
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

  console.log('Streak initialized:', streak.id)
  console.log('Seed complete. Unit content will be added in Phase 1.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
