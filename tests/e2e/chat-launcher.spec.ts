import { expect, test } from '@playwright/test'
import sitemap from '../../app/sitemap'

// One navigation per page. Exercise both orientations, the terms destination
// and the site's actual /terms response (there is no standalone terms page).
const paths = [...sitemap().map(entry => new URL(entry.url).pathname), '/policies', '/terms']
const sizes = [[320, 568], [390, 844], [768, 1024], [844, 390], [568, 320], [1440, 900]]

for (const path of paths) {
  test(`floating chat clears page controls on ${path}`, async ({ page }, info) => {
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
      await expect(button.getByText('Ask a question'), name).toBeVisible()
      await expect(button).toHaveAccessibleName('Ask a question')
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

      const stats = await button.evaluate(launcher => {
        launcher.blur()
        const all = Array.from(document.querySelectorAll('body > [data-netlify-deploy-id], #root :is(form[name],a[href],button,label,input,select,textarea,summary,[role=button],[contenteditable=true],video[controls],iframe,[tabindex]:not([tabindex="-1"]))'))
          .filter(el => el.matches('summary') || !el.closest('details:not([open])'))
        const stops = new Set([0, document.documentElement.scrollHeight])
        for (const el of all) {
          const rect = el.getBoundingClientRect()
          if (!rect.width || !rect.height) continue
          // Put the control under the nominal bottom-right position.
          stops.add(Math.max(0, Math.round(rect.top + scrollY - innerHeight + 40)))
        }
        let overlap = 0, visible = 0, blocked = ''
        for (const top of stops) {
          window.scrollTo({ top, behavior: 'instant' })
          window.dispatchEvent(new Event('scroll'))
          if (getComputedStyle(launcher).visibility !== 'visible') continue
          visible++
          const a = launcher.getBoundingClientRect()
          for (const control of all) {
            const b = control.getBoundingClientRect()
            const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
            const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
            if (x * y > overlap) {
              overlap = x * y
              blocked = control.tagName + '.' + control.className + ' at ' + scrollY
            }
          }
        }
        return { stops: stops.size, visible, overlap, blocked }
      })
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
      console.log('launcher', JSON.stringify({ path, status: response?.status(), width, height, keyboard, ...stats }))
      expect.soft(stats.overlap, name + ' ' + stats.blocked).toBe(0)
      expect.soft(stats.visible, name).toBeGreaterThan(0)
    }
  })
}
