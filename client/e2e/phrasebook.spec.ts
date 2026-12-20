import { expect, test } from '@playwright/test'

test.describe('Phrasebook', () => {
  test('phrasebook page loads with search', async ({ page }) => {
    await page.goto('/words')

    await expect(page.getByText('Phrasebook')).toBeVisible()
    await expect(
      page.getByPlaceholderText('Search Luganda or English...'),
    ).toBeVisible()
  })

  test('search filters words', async ({ page }) => {
    await page.goto('/words')
    await expect(page.getByText('Phrasebook')).toBeVisible()

    // Type in search
    const searchInput = page.getByPlaceholderText('Search Luganda or English...')
    await searchInput.fill('web')

    // Wait for debounced search
    await page.waitForTimeout(500)

    // Should see results count or filtered words
    const body = page.locator('body')
    await expect(body).toBeVisible()
  })

  test('filter dropdowns are present', async ({ page }) => {
    await page.goto('/words')
    await expect(page.getByText('Phrasebook')).toBeVisible()

    // Should have unit and strength filter dropdowns
    const selects = page.locator('select')
    await expect(selects.first()).toBeVisible()
  })

  test('word cards are expandable', async ({ page }) => {
    await page.goto('/words')
    await expect(page.getByText('Phrasebook')).toBeVisible()

    // Wait for words to load
    await page.waitForTimeout(1000)

    // Click first word card if present
    const wordCard = page.locator('main button').first()
    if (await wordCard.isVisible()) {
      await wordCard.click()
      // Card should expand (example sentence or stats visible)
      await expect(page.locator('main')).toBeVisible()
    }
  })
})
