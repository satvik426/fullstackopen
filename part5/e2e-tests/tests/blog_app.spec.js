import { expect, test } from '@playwright/test'
import { createBlog, loginWith } from './helper.js'

test.describe('Blog app', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Satvik',
        username: 'satvik',
        password: 'secret',
      },
    })
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Other User',
        username: 'other',
        password: 'secret',
      },
    })

    await page.goto('/')
  })

  test('login link and form are shown', async ({ page }) => {
    await page.getByRole('link', { name: 'login' }).click()
    await expect(page.getByText('Log in to application')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'satvik', 'secret')
      await expect(page.getByText('Satvik logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'satvik', 'wrongpass')
      await expect(page.getByText('wrong username or password')).toBeVisible()
      await expect(page.getByText('Satvik logged in')).not.toBeVisible()
    })
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await loginWith(page, 'satvik', 'secret')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(
        page,
        'Playwright testing in practice',
        'Satvik',
        'https://example.com/playwright'
      )
      await expect(
        page.getByRole('link', { name: /Playwright testing in practice/ })
      ).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(
        page,
        'Likeable blog',
        'Satvik',
        'https://example.com/likeable'
      )

      await page.getByRole('link', { name: /Likeable blog/ }).click()
      await expect(page.getByText('0 likes')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('1 likes')).toBeVisible()
    })

    test('creator can delete a blog', async ({ page }) => {
      await createBlog(
        page,
        'Temporary blog',
        'Satvik',
        'https://example.com/temp'
      )

      await page.getByRole('link', { name: /Temporary blog/ }).click()
      page.once('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'remove' }).click()

      await expect(page).toHaveURL('/')
      await expect(page.getByText('Temporary blog')).not.toBeVisible()
    })

    test('only the creator sees the remove button', async ({ page }) => {
      await createBlog(
        page,
        'Creator owned blog',
        'Satvik',
        'https://example.com/creator'
      )

      await page.getByRole('button', { name: 'logout' }).click()
      await loginWith(page, 'other', 'secret')

      await page.getByRole('link', { name: /Creator owned blog/ }).click()
      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
    })

    test('blogs are ordered by likes descending', async ({ page }) => {
      await createBlog(page, 'First blog', 'Satvik', 'https://example.com/1')
      await createBlog(page, 'Second blog', 'Satvik', 'https://example.com/2')

      await page.getByRole('link', { name: /Second blog/ }).click()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('1 likes')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('2 likes')).toBeVisible()

      await page.getByRole('link', { name: 'blogs' }).click()
      const items = page.locator('.MuiListItemText-primary')
      await expect(items.nth(0)).toHaveText('Second blog')
      await expect(items.nth(1)).toHaveText('First blog')
    })
  })
})
