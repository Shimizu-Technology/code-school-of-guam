import { expect, test, type Page } from '@playwright/test'

const PAGES = ['/', '/courses', '/courses/python-fundamentals', '/courses/ai-for-everyone', '/courses/advanced-ai', '/for-teams', '/projects', '/about', '/faq', '/programs', '/interest', '/privacy', '/flappy-bird', '/no-such-page']
const isTouch = (project: string) => project !== 'desktop-chrome'

let problems: string[] = []
test.beforeEach(async ({ page }) => {
  problems = []
  // WebKit calls a link prefetch cut short by the next page an error. Nobody sees it.
  page.on('pageerror', (error) => { if (!/_rsc=.*access control checks/.test(error.message)) problems.push(error.message) })
  await page.route(/posthog/, (route) => route.abort())
})
test.afterEach(() => { expect(problems).toEqual([]) })

const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const paper = (page: Page) => page.locator('.t-paper').evaluate((el) => Array.from(el.children, (line) => line.textContent))

test('no page scrolls sideways, at any width people use', async ({ page }, testInfo) => {
  test.setTimeout(180_000)
  const widths = isTouch(testInfo.project.name) ? [320, 390, 402, 430, 440] : [768, 1280, 1536]
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 })
    for (const path of PAGES) {
      await page.goto(path)
      expect(await sideways(page), `${path} at ${width}px`).toBeLessThanOrEqual(0)
    }
  }
})

test('See courses leads to Python with the offer and action on the first screen', async ({ page }) => {
  await page.goto('/')
  const courses = page.getByRole('link', { name: 'See courses', exact: true })
  await expect(courses).toBeInViewport({ ratio: 1 })
  await courses.click()
  await page.locator('.i-doors [data-course="python"] a').click()
  await page.locator('.i-py').waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const selector of ['.i-signup', '.i-offer', '.i-enroll .d-btn']) {
    await expect(page.locator(selector)).toBeInViewport({ ratio: 1 })
  }
  const updates = page.locator('.i-enroll').getByRole('link', { name: 'Get Python updates' })
  if (await updates.count()) {
    await updates.click()
    await expect(page.getByRole('checkbox', { name: 'Python Fundamentals' })).toBeChecked()
    await expect(page.getByRole('group', { name: /Who is this for/ })).toBeVisible()
  }
})

test("Home's program runs real Python: the number typed is how far the sky turns", async ({ page }) => {
  let python = 0
  page.on('request', (request) => { if (request.url().includes('micropython.wasm')) python += 1 })
  await page.goto('/')
  await expect(page.locator('.d-dome canvas')).toHaveAttribute('data-on', '')
  expect(python).toBe(0)
  const hours = page.getByRole('textbox', { name: 'hours, from 0 to 9' })
  await hours.fill('6')
  await page.locator('.d-go').getByRole('button', { name: 'Run' }).click()
  await expect(page.locator('.d-go p')).toHaveText(/You ran Python\.\s+The sky turned 6 hours\./, { timeout: 45_000 })
  await expect(page.locator('.d-dome canvas')).toHaveAttribute('aria-label', /^Star trails over the sea.*6 hours of stars/)
  await expect(page.locator('.d-turn')).toContainText('6 hours is 90')
  expect(python).toBe(1)
})

test("the bug on Home is fixed by <= and nothing else, and Python says so", async ({ page }) => {
  await page.goto('/')
  const fix = page.locator('.d-fix')
  for (const [sign, right] of [['more than', 0], ['exactly equal to', 2], ['less than or equal to', 3]] as const) {
    await fix.getByRole('radio', { name: sign, exact: true }).check({ force: true })
    await fix.getByRole('button', { name: 'Run' }).click()
    await expect(fix.locator('.d-check')).not.toHaveAttribute('data-old', /.*/, { timeout: 45_000 })
    await expect(fix.locator('[data-ok="true"]')).toHaveCount(right)
  }
  await expect(fix.locator('.d-say')).toContainText('You fixed it.')
})

test('the expense report runs the numbers typed, keeps its order, and never outgrows the page', async ({ page }) => {
  await page.goto('/courses/python-fundamentals')
  const height = await page.locator('.t-paper').evaluate((el) => el.clientHeight)
  await page.getByLabel('Transport, in dollars').fill('90')
  await page.getByLabel('Transport, in dollars').press('Enter')
  await expect.poll(() => paper(page), { timeout: 45_000 }).toEqual(['Food: $61', 'Transport: $90', 'Supplies: $9', 'Total: $160', 'Over by: $40'])
  await page.getByLabel('Food, in dollars').fill('9999')
  await page.getByLabel('Transport, in dollars').fill('9999')
  await page.locator('.t-report').getByRole('button', { name: 'Run' }).click()
  await expect.poll(async () => (await paper(page)).at(-1)).toBe('Over by: $19887')
  expect(await sideways(page)).toBeLessThanOrEqual(0)
  expect(await page.locator('.t-paper').evaluate((el) => el.clientHeight)).toBe(height)
})

test('AI for Everyone and Advanced AI each have one mistake to catch', async ({ page }) => {
  await page.goto('/courses/ai-for-everyone')
  await page.locator('.t-ai button').nth(1).click()
  await expect(page.locator('.t-notice').getByRole('status')).toContainText('You caught it.')
  await page.goto('/courses/advanced-ai')
  await page.getByRole('button', { name: /Open Vendor B/ }).click()
  await expect(page.locator('.t-quotes').getByRole('status')).toContainText('You caught it.')
})

test('phone: Run stays under the finger, and the answer shows beside it', async ({ page }, testInfo) => {
  test.skip(!isTouch(testInfo.project.name), 'phones and tablets')
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto('/courses/python-fundamentals')
  await page.getByLabel('Food, in dollars').fill('75')
  await page.getByLabel('Food, in dollars').blur()
  const run = page.locator('.t-report .d-run')
  await run.scrollIntoViewIfNeeded()
  const before = (await run.boundingBox())!
  const spot = [before.x + before.width / 2, before.y + before.height / 2] as const
  await page.touchscreen.tap(...spot)
  await page.waitForTimeout(240)
  await page.touchscreen.tap(...spot)
  await expect(page.locator('.t-beside b')).toHaveText('Over by: $12', { timeout: 45_000 })
  await expect(page.locator('.t-beside')).toBeInViewport({ ratio: 1 })
  expect(Math.abs((await run.boundingBox())!.y - before.y)).toBeLessThanOrEqual(1)
  await expect(page).toHaveURL(/python-fundamentals$/)
})

test('phone: a tapped price opens its quote on screen, and the table stays where it was', async ({ page }, testInfo) => {
  test.skip(!isTouch(testInfo.project.name), 'phones and tablets')
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto('/courses/advanced-ai')
  const cells = () => page.locator('.t-quotes :is(th, td)').evaluateAll((all) => all.map((cell) => { const box = cell.getBoundingClientRect(); return [Math.round(box.left), Math.round(box.top + scrollY)] }))
  const before = await cells()
  for (const vendor of ['A', 'B', 'C']) {
    await page.getByRole('button', { name: new RegExp(`Vendor ${vendor}`) }).tap()
    await expect(page.locator('.t-quote .t-big')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.t-quote .t-say')).toBeInViewport({ ratio: 1 })
    expect(await cells()).toEqual(before)
  }
})

test('phone: a tapped line is answered on screen, and the lines stay where they were', async ({ page }, testInfo) => {
  test.skip(!isTouch(testInfo.project.name), 'phones and tablets')
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto('/courses/ai-for-everyone')
  const lines = page.locator('.t-ai li button')
  const spots = () => lines.evaluateAll((all) => all.map((line) => (line as HTMLElement).offsetTop))
  const before = await spots()
  for (const [i, answer] of [[0, 'The day matches the notice.'], [2, 'The notice says that too.'], [3, 'Same number, digit for digit.'], [1, 'You caught it.']] as const) {
    await lines.nth(i).tap()
    await expect(page.locator('.t-ai .t-say')).toContainText(answer)
    await expect(page.locator('.t-ai .t-say')).toBeInViewport({ ratio: 1 })
    expect(await spots()).toEqual(before)
  }
})

test('the four numbers in the report are 44px to a finger', async ({ page }) => {
  await page.goto('/courses/python-fundamentals')
  for (const box of await page.locator('.t-report input').all()) {
    const { width, height } = (await box.boundingBox())!
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44)
  }
})

test('laptop: the first answer and the first app are whole on a 1280 by 800 screen', async ({ page }, testInfo) => {
  test.skip(isTouch(testInfo.project.name), 'laptops')
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/courses/python-fundamentals')
  await expect(page.locator('.t-paper .t-big')).toBeInViewport({ ratio: 1 })
  await page.goto('/projects')
  await expect(page.locator('#bluestar h2')).toBeInViewport({ ratio: 1 })
})

test('footer: Student login stays on one line', async ({ page }, testInfo) => {
  for (const width of isTouch(testInfo.project.name) ? [320, 360, 390, 440] : [640, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/privacy')
    const lines = await page.locator('footer nav a').evaluateAll((all) => all.map((link) => { const words = document.createRange(); words.selectNodeContents(link); return [link.textContent, new Set(Array.from(words.getClientRects(), (row) => Math.round(row.top))).size] }))
    expect(lines.filter(([, rows]) => rows !== 1), `at ${width}px`).toEqual([])
  }
})

test('Join names what is missing and brings the first of it on screen', async ({ page }) => {
  await page.goto('/courses')
  await page.getByRole('button', { name: 'Join the interest list' }).click()
  await expect(page.locator('#email-missing')).toBeVisible()
  await expect(page.locator('input[name="audience_role"]').first()).toBeFocused()
  await expect(page.getByText('Myself (18 or older)')).toBeInViewport({ ratio: 1 })
})

test("Enlarge shows an app's screen bigger than the page does", async ({ page }) => {
  await page.goto('/projects')
  await page.getByRole('button', { name: /^Enlarge BlueStar/ }).click()
  const picture = page.locator('dialog[open] img')
  await expect.poll(() => picture.evaluate((img) => img.clientWidth)).toBe(1050)
  await page.getByRole('button', { name: 'Close' }).click()
  await expect(picture).toHaveCount(0)
})

test('phone: Enlarge opens a centered screen in the middle, and the others at their left edge', async ({ page }, testInfo) => {
  test.skip(!isTouch(testInfo.project.name), 'A wide window shows all of it')
  await page.goto('/projects')
  for (const [name, middle] of [['Indecisive', true], ['BlueStar', false]] as const) {
    await page.getByRole('button', { name: new RegExp(`^Enlarge ${name}`) }).tap()
    const picture = page.locator('dialog[open] img')
    await expect.poll(() => picture.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    const [at, most] = await page.locator('dialog[open] div').evaluate((box) => [box.scrollLeft, box.scrollWidth - box.clientWidth])
    expect(most).toBeGreaterThan(100)
    expect(Math.abs(at - (middle ? most / 2 : 0))).toBeLessThanOrEqual(1)
    await page.getByRole('button', { name: 'Close' }).tap()
  }
})

test('phone: phone numbers, addresses and the privacy notice under a form are 44px to a finger, and move no line', async ({ page }, testInfo) => {
  test.skip(!isTouch(testInfo.project.name), 'For fingers')
  for (const path of ['/for-teams', '/faq', '/privacy', '/courses', '/interest']) {
    await page.goto(path)
    const links = page.locator('main p a:is([href^="tel:"], [href^="mailto:"]), main form a[href="/privacy"]')
    expect(await links.count()).toBe({ '/for-teams': 3, '/faq': 2, '/privacy': 4 }[path] ?? 1)
    for (const link of await links.all()) {
      // What a finger can really hit: the two in a sentence stand on lines that touch, and must not cover each other.
      const [reach, lines, plain] = await link.evaluate((a) => {
        a.scrollIntoView({ block: 'center', behavior: 'instant' })
        const box = a.getClientRects()[0], lines = a.closest('p')!.offsetHeight
        let reach = 0
        for (let y = Math.ceil(box.top); y < box.bottom; y++) if (a.contains(document.elementFromPoint(box.x + box.width / 2, y))) reach++
        ;(a as HTMLElement).style.padding = '0'
        const plain = a.closest('p')!.offsetHeight
        ;(a as HTMLElement).style.padding = ''
        return [reach, lines, plain]
      })
      expect(reach).toBeGreaterThanOrEqual(43) // 44, less a part of a pixel at each end
      expect(lines).toBe(plain)
    }
  }
})

test('phone: with the menu open, a tap on the page only closes the menu', async ({ page }, testInfo) => {
  test.skip(!isTouch(testInfo.project.name), 'The menu is for phones')
  await page.goto('/courses')
  const menu = page.locator('.top-menu')
  const box = (await page.locator('main a[href="/courses/python-fundamentals"]').first().boundingBox())!
  const tap = () => page.touchscreen.tap(box.x + 20, box.y + box.height / 2)
  await menu.locator('summary').tap()
  await expect(menu).toHaveAttribute('open', '')
  await tap()
  await expect(menu).not.toHaveAttribute('open', /.*/)
  await page.waitForTimeout(400)
  expect(new URL(page.url()).pathname).toBe('/courses')
  // The same tap opens the link once the menu is out of the way.
  await tap()
  await page.waitForURL('**/courses/python-fundamentals')
})

test('"Check yours" on Home lands on the computer list, clear of the header', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Check yours' }).click()
  await page.waitForURL('**/courses/advanced-ai#labs')
  const heading = page.getByRole('heading', { name: 'What you need' })
  await expect(heading).toBeInViewport()
  await expect.poll(() => page.evaluate(() => {
    const header = document.querySelector('header')!.getBoundingClientRect()
    return Math.abs(Math.round(document.getElementById('computer')!.getBoundingClientRect().top - Math.max(0, header.bottom)))
  })).toBe(0)
})

test('old addresses arrive where their content went', async ({ page }) => {
  for (const [from, to, seen] of [
    ['/curriculum', '/programs#curriculum', 'What it taught, week by week'],
    ['/internship', '/faq#internship', 'How does the internship work?'],
    ['/partners', '/for-teams', 'We’ll teach your group, live.'],
    ['/policies', '/faq#tuition-and-policies', 'Tuition and policies'],
  ]) {
    await page.goto(from)
    expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(to)
    await expect(page.getByText(seen, { exact: true }).first()).toBeInViewport()
  }
  // The internship answer is open when the link asks for it.
  await page.goto('/internship')
  await expect(page.locator('#internship')).toHaveAttribute('open', '')
})

test("links to the old Home's sections land on the same thing, clear of the header", async ({ page }) => {
  for (const [hash, to, seen] of [
    ['#courses', '/#courses', 'Three online courses'],
    ['#teaching', '/#teaching', 'Eleven people started'],
    ['#work', '/#work', 'Then people build their own.'],
    ['#partners', '/#partners', 'For schools, workplaces and groups'],
    ['#start', '/#start', 'Join the list for updates'],
    ['#path', '/courses/python-fundamentals#course-map', 'Four steps to a report'],
    ['#home-faq', '/faq', 'What people ask before they start'],
  ]) {
    await page.goto('about:blank')
    await page.goto(`/${hash}`)
    await page.waitForURL(`**${to}`)
    await expect(page.locator('main').getByText(seen).first(), hash).toBeInViewport()
    const at = new URL(page.url()).hash.slice(1)
    if (at) await expect.poll(() => page.evaluate((id) => Math.abs(Math.round(document.getElementById(id)!.getBoundingClientRect().top - Math.max(0, document.querySelector('header')!.getBoundingClientRect().bottom))), at), { message: hash }).toBeLessThanOrEqual(1)
  }
})

test('a plain link to the list starts with no course ticked, and a course link with that course', async ({ page }) => {
  const ticked = () => page.locator('#course-interest input[type="checkbox"]:checked').evaluateAll((boxes) => boxes.map((box) => (box as HTMLInputElement).value))
  await page.goto('/courses#course-interest')
  expect(await ticked()).toEqual([])
  await page.locator('#course-interest').getByRole('checkbox', { name: 'AI for Everyone' }).check()
  expect(await page.locator('form[name="focused-courses-interest"]').evaluate((form) => new FormData(form as HTMLFormElement).get('courses'))).toBe('AI for Everyone')
  await page.goto('/courses?course=advanced-ai#course-interest')
  await expect.poll(ticked).toEqual(['Advanced AI'])
})

test('the menu and the chat recover on Escape and when resizing to desktop', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'Resize across the header breakpoint')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/courses')
  const button = page.locator('.chat-launcher')
  const menu = page.locator('.top-menu')
  await expect(button).toBeVisible()
  await menu.locator('summary').click()
  await expect(button).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(button).toBeVisible()
  await menu.locator('summary').click()
  await expect(button).toBeHidden()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(menu).not.toHaveAttribute('open', /.*/)
  await expect(button).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(menu).toBeVisible()
  await expect(button).toBeVisible()
})

test('phone: the menu and the chat take turns, and the launcher stays out of the header', async ({ page }, testInfo) => {
  test.skip(!isTouch(testInfo.project.name), 'The menu is for phones')
  await page.goto('/courses')
  await expect(page.locator('header .chat-launcher')).toHaveCount(0)
  const chat = page.locator('.csg-chat-window')
  await page.getByRole('button', { name: 'Ask a question' }).tap()
  await expect(chat).toBeVisible()
  const menu = page.locator('.top-menu')
  await menu.locator('summary').tap()
  await expect(chat).toHaveCount(0)
  await expect(menu).toHaveAttribute('open', '')
  await expect(page.locator('.chat-launcher')).toBeHidden()
  await menu.getByRole('link', { name: 'Student work' }).tap()
  await page.waitForURL('**/projects')
  await expect(menu).not.toHaveAttribute('open', /.*/)
})

test('reduced motion: Home and the report still answer, with nothing moving', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.d-dome canvas')).toHaveAttribute('data-on', '')
  await page.locator('.d-go').getByRole('button', { name: 'Run' }).click()
  await expect(page.locator('.d-go p')).toContainText('You ran Python.', { timeout: 45_000 })
  await page.goto('/courses/python-fundamentals')
  await page.locator('.t-report').getByRole('button', { name: 'Run' }).click()
  await expect(page.locator('.t-say')).toContainText('ran lines 16 and 17', { timeout: 45_000 })
  // Reduced motion leaves a 0.01ms animation behind, over before the next frame. Anything longer, or delayed, would be seen.
  expect(await page.evaluate(() => document.getAnimations().map((animation) => animation.effect!.getComputedTiming().endTime as number).filter((ms) => ms > 1))).toEqual([])
})

test('keyboard: every stop on a course page shows where you are', async ({ page }, testInfo) => {
  test.skip(isTouch(testInfo.project.name), 'desktop keyboard')
  await page.goto('/courses/python-fundamentals')
  for (let i = 0; i < 24; i += 1) {
    await page.keyboard.press('Tab')
    const outline = await page.evaluate(() => { const style = getComputedStyle(document.activeElement!); return style.outlineStyle === 'none' ? 0 : parseFloat(style.outlineWidth) })
    expect(outline, `stop ${i + 1}`).toBeGreaterThan(0)
  }
})
