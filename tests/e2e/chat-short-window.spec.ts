import { expect, test } from '@playwright/test'

// On a short desktop window the floating chat button used to sit on top of Send.
for (const [width, height] of [[1280, 390], [1280, 240], [1024, 420], [1280, 421], [1280, 800]]) {
  test(`Send works in the chat window at ${width}x${height}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Desktop window sizes only')
    let sent = 0
    await page.route('**/api/chat', async (route) => {
      sent += 1
      await route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"mocked"}' })
    })
    await page.setViewportSize({ width, height })
    await page.goto('/courses')
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }))
    const launcher = page.locator('.chat-launcher')
    await launcher.click()

    const chat = page.locator('.csg-chat-window')
    await chat.getByPlaceholder('Type your message...').fill('When does Python open?')
    const send = await chat.getByRole('button', { name: 'Send message' }).boundingBox()
    await page.mouse.click(send!.x + send!.width / 2, send!.y + send!.height / 2)
    await expect(chat).toBeVisible()
    await expect.poll(() => sent).toBe(1)

    await chat.getByRole('button', { name: 'Close chat' }).click()
    await expect(chat).toHaveCount(0)
    await expect(launcher).toBeFocused()
  })
}
