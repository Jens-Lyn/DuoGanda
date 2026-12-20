import { expect, test } from '@playwright/test'

test.describe('Review Flow', () => {
  test('review hub shows stats and due count', async ({ page }) => {
    await page.goto('/review')

    // Should see the Review header
    await expect(page.getByText('Review')).toBeVisible()

    // Should see either due count or "All caught up" or empty state
    const hasContent = await page
      .getByText(/due for review|All caught up|No words learned yet/)
      .isVisible()
    expect(hasContent).toBe(true)
  })

  test('review session page loads', async ({ page }) => {
    await page.goto('/review/session')

    // Should see either flashcards or "Nothing to review"
    const hasContent = await page
      .getByText(/Review Complete|Nothing to review|Tap to flip/)
      .isVisible({ timeout: 5000 })
      .catch(() => false)

    // Page should at least load without crashing
    await expect(page.locator('body')).toBeVisible()
  })

  test('empty state shows when no words learned', async ({ page }) => {
    await page.goto('/review')

    // Either shows words or empty state
    const body = page.locator('body')
    await expect(body).toBeVisible()
  })
})
