import { expect, test } from '@playwright/test'
import sitemap from '../../app/sitemap'

// One navigation per page. Exercise both orientations, the terms destination
// and the site's actual /terms response (there is no standalone terms page).
const paths = [...sitemap().map(entry => new URL(entry.url).pathname), '/policies', '/terms']
const sizes = [[320, 568], [390, 844], [768, 1024], [844, 390], [568, 320], [1440, 900]]

for (const path of paths) {
  test(`floating chat stays available on ${path}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop-chrome', 'Viewport sweep in Chromium')
    test.setTimeout(120_000)
    const evidence = process.env.CHAT_EVIDENCE
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.route('**/api/chat', route => route.abort())
    await page.route(/posthog/, route => route.abort())
    const response = await page.goto(path)
    const button = page.locator('.chat-launcher')
    const dialog = page.locator('.csg-chat-window')
    await expect(button).toHaveCount(1)
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: 'instant' })
        window.dispatchEvent(new Event('resize'))
      })
      const name = `${path.slice(1).replaceAll('/', '-') || 'home'}-${width}`
      const shot = async (state: string) => {
        if (evidence) await page.screenshot({ path: `${evidence}/${name}-${state}.png`, scale: 'css' })
      }
      // On short pages the inquiry form can already occupy the corner.
      if (await button.evaluate(el => {
        const a = el.getBoundingClientRect()
        return Array.from(document.querySelectorAll('form[name]')).some(form => {
          const b = form.getBoundingClientRect()
          return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
        })
      })) {
        await expect(button).toBeHidden()
        await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
      }
      await expect(button, name).toBeVisible()
      await expect(button).toHaveAccessibleName('Ask a question')
      if (path === '/' && width === 390) {
        const run = await page.locator('.d-lesson .d-run').boundingBox()
        const box = await button.boundingBox()
        expect(run!.y - box!.y - box!.height).toBeCloseTo(8)
        const codeEnd = await page.locator('.d-prog p:last-child').evaluate(el => {
          const range = document.createRange()
          range.selectNodeContents(el)
          return range.getBoundingClientRect().right
        })
        expect(box!.x).toBeGreaterThan(codeEnd)
      }
      await shot('start')
      await button.click()
      await expect(dialog).toBeVisible()
      await expect(button).toBeHidden()
      await expect(dialog.getByRole('button', { name: 'Close chat' })).toBeInViewport({ ratio: 1 })
      await expect(dialog.getByRole('textbox')).toBeInViewport({ ratio: 1 })
      if (path === '/courses') await shot('open')
      if (width === 768) await dialog.getByRole('button', { name: 'Close chat' }).click()
      else await page.keyboard.press('Escape')
      await expect(button).toBeFocused()
      if (width !== 768) await expect(button).toHaveCSS('outline-style', 'solid')

      const stats = await button.evaluate(async launcher => {
        launcher.blur()
        const dock = launcher.parentElement!
        const forms = Array.from(document.querySelectorAll('form[name]'))
        const end = document.documentElement.scrollHeight - innerHeight
        let visible = 0, excluded = 0, changes = 0, misplaced = 0, covered = 0
        let previous: boolean | undefined
        const overlap = (element: Element) => {
          const a = launcher.getBoundingClientRect()
          const b = element.getBoundingClientRect()
          return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
        }
        for (let step = 0; step <= 40; step++) {
          window.scrollTo({ top: end * step / 40, behavior: 'instant' })
          await new Promise(requestAnimationFrame)
          const shown = getComputedStyle(launcher).visibility === 'visible'
          if (previous !== undefined && shown !== previous) changes++
          previous = shown
          if (forms.some(overlap)) {
            excluded++
            if (shown) covered++
          } else if (shown) visible++
          const box = launcher.getBoundingClientRect()
          const corner = dock.getBoundingClientRect()
          if (shown && scrollY > 0 && (box.bottom !== corner.top || box.right !== corner.right || box.width !== box.height)) misplaced++
        }
        const footerBlocked = Array.from(document.querySelectorAll('footer a')).some(overlap)
        return { visible, eligible: 41 - excluded, changes, covered, misplaced, footerBlocked }
      })
      console.log('launcher', JSON.stringify({ path, status: response?.status(), width, height, ...stats }))
      expect.soft(stats.eligible, name).toBeGreaterThan(0)
      expect.soft(stats.visible / stats.eligible, name).toBeGreaterThanOrEqual(0.9)
      expect.soft(stats.changes, name).toBeLessThanOrEqual(2)
      expect.soft(stats.covered, name).toBe(0)
      expect.soft(stats.misplaced, name).toBe(0)
      expect.soft(stats.footerBlocked, name).toBe(false)
      if (path === '/courses/python-fundamentals' && width === 390) {
        await page.evaluate(() => window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) / 2, behavior: 'instant' }))
        await expect(button).toBeVisible()
        await shot('mid')
      }
      if (path === '/') {
        const input = page.locator('.d-lesson input')
        await input.focus()
        await expect(button).toBeHidden()
        await input.blur()
        await expect(button).toBeVisible()
      }
      const field = page.locator('form input[type="email"]:visible, form textarea:visible').first()
      const keyboard = await field.count() > 0
      if (keyboard) {
        await field.focus()
        await expect(button).toBeHidden()
        await page.evaluate(() => {
          Object.defineProperty(visualViewport!, 'height', { configurable: true, value: innerHeight * 0.55 })
          visualViewport!.dispatchEvent(new Event('resize'))
        })
        if (path === '/courses') await shot('field')
        await field.blur()
        await expect(button).toBeHidden()
        await page.evaluate(() => {
          Reflect.deleteProperty(visualViewport!, 'height')
          visualViewport!.dispatchEvent(new Event('resize'))
        })
      }
    }
  })
}
