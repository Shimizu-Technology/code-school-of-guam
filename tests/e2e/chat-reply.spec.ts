import { expect, test } from '@playwright/test'

for (const [width, height] of [[320, 568], [390, 844], [1280, 800], [1440, 900]]) {
  test(`chat starts at the answer, retries and clears at ${width}x${height}`, async ({ page }, info) => {
    const phone = width < 640
    test.skip(info.project.name !== (phone ? 'mobile-chrome' : 'desktop-chrome'))
    const evidence = process.env.CHAT_EVIDENCE
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const requests: string[] = []
    await page.route('**/api/chat', async route => {
      requests.push(route.request().postData()!)
      if (requests.length === 1) return route.fulfill({ status: 503, body: 'unavailable' })
      const delta = 'Python Fundamentals takes about three weeks. ' +
        'Try a short lesson in your browser, then practice it in the editor. '.repeat(5) +
        '[Get Python updates](/courses?course=python#course-interest)'
      return route.fulfill({
        contentType: 'application/x-ndjson',
        body: JSON.stringify({ delta }) + '\n{"done":true}\n',
      })
    })
    await page.goto('/courses')
    const launcher = page.locator('.chat-launcher')
    await launcher.click()
    const dialog = page.getByRole('dialog')
    const log = dialog.getByRole('log')
    const question = dialog.getByText('How long does Python take?')
    await expect(question).toBeVisible()
    await expect(dialog.getByRole('link', { name: /Call Leon/ })).toHaveAttribute('href', 'tel:+16714830219')
    await page.evaluate(() => document.fonts.ready)
    if (evidence) await page.screenshot({ path: `${evidence}/chat-${width}.png` })
    const metrics = await question.evaluate(el => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      toggles: Array.from(document.querySelectorAll('.top-menu summary')).filter(e => e.getClientRects().length).length,
      action: el.getBoundingClientRect().top, height: innerHeight,
      gap: document.querySelector('[role=log] > div')!.getBoundingClientRect().top -
        document.querySelector('.csg-chat-header')!.getBoundingClientRect().bottom,
    }))
    console.log(width, metrics)
    expect(metrics.overflow).toBe(0)
    expect(metrics.action).toBeLessThan(height)
    expect(metrics.gap).toBeGreaterThan(0)
    await question.click()
    const error = dialog.getByRole('alert')
    await expect(error.getByRole('link')).toHaveAttribute('href', 'tel:+16714830219')
    if (evidence) await page.screenshot({ path: `${evidence}/retry-${width}.png` })
    await error.getByText('Try again').click()
    await expect(log.getByRole('link')).toHaveAttribute('href', '/courses?course=python#course-interest')
    expect(requests).toEqual([requests[0], requests[0]])
    const input = dialog.getByRole('textbox')
    await input.focus()
    if (phone) {
      // Simulate the independent visual viewport change of a mobile keyboard.
      // This exercises layout, not the OS keyboard itself.
      await page.evaluate(() => {
        Object.defineProperties(visualViewport!, {
          height: { configurable: true, value: innerHeight - 286 },
          offsetTop: { configurable: true, value: 35 },
        })
        visualViewport!.dispatchEvent(new Event('resize'))
      })
      await expect(dialog).toHaveAttribute('data-keyboard', '')
      await expect.poll(async () => {
        const bounds = (await dialog.boundingBox())!
        return bounds.y >= 35 && bounds.y + bounds.height <= height - 286 + 35
      }).toBe(true)
    }
    await input.fill('What will I build?')
    await input.press('Enter')
    await expect(log.getByRole('link')).toHaveCount(2)
    const top = await log.evaluate(element => {
      const answers = element.querySelectorAll('.chat-markdown')
      return answers[1].getBoundingClientRect().top - element.getBoundingClientRect().top
    })
    expect(top).toBeGreaterThanOrEqual(0)
    expect(top).toBeLessThan(115)
    if (evidence) await page.screenshot({ path: `${evidence}/reply-${width}.png` })
    expect(await page.evaluate(() => sessionStorage.getItem('csg-chat-messages'))).toBeNull()
    if (phone) await page.evaluate(() => {
      Reflect.deleteProperty(visualViewport!, 'height')
      Reflect.deleteProperty(visualViewport!, 'offsetTop')
      visualViewport!.dispatchEvent(new Event('resize'))
    })
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(launcher).toBeFocused()
    await launcher.click()
    await expect(question).toBeVisible()
    await expect(log.getByText('What will I build?')).toHaveCount(0)
  })
}
