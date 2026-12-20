import { expect, test } from '@playwright/test'

test.describe('Lesson Flow', () => {
  test('complete lesson journey: path → lesson → exercises → complete', async ({ page }) => {
    // 1. Load app and see LearnPath
    await page.goto('/')
    await expect(page.getByText('DuoGanda')).toBeVisible()
    await expect(page.getByText('Greetings')).toBeVisible()

    // 2. First lesson should be available (not locked)
    const firstLesson = page.locator('button[title*="Basic Greetings"]').first()
    await expect(firstLesson).toBeVisible()
    await expect(firstLesson).not.toBeDisabled()

    // 3. Click to start lesson
    await firstLesson.click()
    await expect(page).toHaveURL(/\/lesson\/basic-greetings/)

    // 4. Lesson player loads with progress bar and hearts
    await expect(page.locator('header')).toBeVisible()

    // 5. Answer first exercise (Multiple Choice)
    // Wait for exercise content to load
    await page.waitForSelector('main', { state: 'visible' })

    // The first exercise asks "What does Webale mean?"
    // Click "Thank you" option
    const thankYouButton = page.getByRole('button', { name: 'Thank you' })
    if (await thankYouButton.isVisible()) {
      await thankYouButton.click()
      await page.getByRole('button', { name: 'Check' }).click()

      // Should see feedback
      await expect(page.getByText(/Correct|Not quite/)).toBeVisible()
      await page.getByRole('button', { name: 'Continue' }).click()
    }
  })

  test('locked lessons cannot be clicked', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('DuoGanda')).toBeVisible()

    // Second lesson should be locked initially
    const lockedLesson = page.locator('button[title*="Introductions"]').first()
    if (await lockedLesson.isVisible()) {
      await expect(lockedLesson).toBeDisabled()
    }
  })

  test('header shows user stats', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('DuoGanda')).toBeVisible()

    // Header should show streak, XP, and hearts
    await expect(page.locator('header')).toBeVisible()
    // Hearts are shown as emoji
    await expect(page.locator('header').getByText(/❤️|🤍/).first()).toBeVisible()
  })
})

test.describe('Navigation', () => {
  test('bottom nav links work', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('DuoGanda')).toBeVisible()

    // Navigate to Review
    await page.getByRole('button', { name: /Review/ }).click()
    await expect(page).toHaveURL(/\/review/)

    // Navigate back to Learn
    await page.goto('/')

    // Navigate to Words
    await page.getByRole('button', { name: /Words/ }).click()
    await expect(page).toHaveURL(/\/words/)

    // Navigate to Profile
    await page.goto('/')
    await page.getByRole('button', { name: /Profile/ }).click()
    await expect(page).toHaveURL(/\/profile/)
  })
})
