import { expect, test, type Page } from '@playwright/test'

async function holdScripts(page: Page) {
  let release = () => {}
  const scriptsMayLoad = new Promise<void>((resolve) => { release = resolve })
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await scriptsMayLoad
    await route.continue()
  })
  return () => release()
}

test('answers given while the page is still loading are kept', async ({ page }) => {
  const release = await holdScripts(page)
  let sent = ''
  await page.route('**/__forms.html', async (route) => {
    sent = route.request().postData() ?? ''
    await route.fulfill({ status: 200, body: 'ok' })
  })

  await page.goto('/courses?course=ai-for-everyone#course-interest', { waitUntil: 'commit' })
  const form = page.locator('form[name="focused-courses-interest"]')
  const role = form.getByRole('radio', { name: 'Myself (18 or older)' })
  const consent = form.getByRole('checkbox', { name: /Email me dates/ })
  await role.check()
  await form.getByLabel(/Adult email address/).fill('early@example.com')
  await consent.check()
  release()

  // The course in the link is applied once the page is ready.
  await expect(form.getByRole('checkbox', { name: 'AI for Everyone' })).toBeChecked()
  await expect(form.getByRole('checkbox', { name: 'Python Fundamentals' })).not.toBeChecked()
  await expect(role).toBeChecked()
  await expect(form.getByLabel(/Adult email address/)).toHaveValue('early@example.com')
  // Consent is asked for again, because the course changed under it.
  await expect(consent).not.toBeChecked()

  await consent.check()
  await form.getByRole('button', { name: 'Join the interest list' }).click()
  await expect(page.getByRole('heading', { name: 'You’re on the list.' })).toBeVisible()
  const body = new URLSearchParams(sent)
  expect(body.get('email')).toBe('early@example.com')
  expect(body.get('audience_role')).toBe('Myself (18 or older)')
  expect(body.get('courses')).toBe('AI for Everyone')
})

test('courses changed while the page is still loading win over the link', async ({ page }) => {
  const release = await holdScripts(page)
  await page.goto('/courses?course=ai-for-everyone#course-interest', { waitUntil: 'commit' })
  const form = page.locator('form[name="focused-courses-interest"]')
  const course = (name: string) => form.getByRole('checkbox', { name })
  await course('Python Fundamentals').uncheck()
  await course('Advanced AI').check()
  const ready = page.waitForLoadState('load')
  release()
  await ready
  // Ready once consent enables Join, which only works after React takes over.
  await expect(async () => {
    await form.getByRole('checkbox', { name: /Email me dates/ }).check()
    await expect(form.getByRole('button', { name: 'Join the interest list' })).toBeEnabled({ timeout: 500 })
  }).toPass()
  await expect(course('Advanced AI')).toBeChecked()
  await expect(course('AI for Everyone')).not.toBeChecked()
  await expect(course('Python Fundamentals')).not.toBeChecked()
})

test('the confirmation is never hidden behind the header', async ({ page }) => {
  let attempts = 0
  await page.route('**/__forms.html', async (route) => {
    attempts += 1
    await route.fulfill({ status: attempts === 1 ? 500 : 200, body: 'mocked' })
  })
  await page.goto('/courses?course=python#course-interest')
  const form = page.locator('form[name="focused-courses-interest"]')
  await form.getByRole('radio', { name: 'Myself (18 or older)' }).check()
  await form.getByLabel(/Adult email address/).fill('retry@example.com')
  await form.getByRole('checkbox', { name: /Email me dates/ }).check()
  const join = form.getByRole('button', { name: 'Join the interest list' })
  await join.click()
  await expect(form.getByRole('alert')).toBeVisible()
  // The confirmation replaces the form at its top edge. From here, its heading lands under the header.
  await form.evaluate((element) => {
    const top = element.closest('.ph-no-capture')!.getBoundingClientRect().top
    window.scrollBy({ top: top + 60, behavior: 'instant' })
  })
  await join.evaluate((button) => (button as HTMLButtonElement).click())

  const heading = page.getByRole('heading', { name: 'You’re on the list.' })
  await expect(heading).toBeFocused()
  await expect.poll(async () => {
    const header = await page.locator('header').first().boundingBox()
    const title = await heading.boundingBox()
    return title!.y >= header!.y + header!.height && title!.y + title!.height <= page.viewportSize()!.height
  }).toBe(true)
})

test('a confirmation that already fits on screen does not move', async ({ page }) => {
  await page.route('**/__forms.html', (route) => route.fulfill({ status: 200, body: 'mocked' }))
  await page.goto('/courses?course=python#course-interest')
  const form = page.locator('form[name="focused-courses-interest"]')
  await form.getByRole('radio', { name: 'Myself (18 or older)' }).check()
  await form.getByLabel(/Adult email address/).fill('steady@example.com')
  await form.getByRole('checkbox', { name: /Email me dates/ }).check()
  const before = await form.evaluate((element) => {
    const headerBottom = Math.max(0, document.querySelector('header')!.getBoundingClientRect().bottom)
    const top = element.closest('.ph-no-capture')!.getBoundingClientRect().top
    window.scrollBy({ top: top - headerBottom - 17, behavior: 'instant' })
    return window.scrollY
  })
  await form.getByRole('button', { name: 'Join the interest list' }).evaluate((button) => (button as HTMLButtonElement).click())
  await expect(page.getByRole('heading', { name: 'You’re on the list.' })).toBeFocused()
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
})
