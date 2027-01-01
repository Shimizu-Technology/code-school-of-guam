/**
 * Draws the four share cards in public/images/share. With the site running:
 *   node scripts/make-share-cards.mjs http://127.0.0.1:3000
 * The page lends its fonts. Only Python shows its confirmed opening date. Omit prices and tentative dates.
 */
import { mkdirSync } from "node:fs"
import { chromium } from "@playwright/test"
import { COURSE_LAUNCH } from "../lib/course-launch.ts"

const site = process.argv[2] ?? "http://127.0.0.1:3000"
const out = new URL("../public/images/share/", import.meta.url).pathname
const { python, "ai-for-everyone": everyone, "advanced-ai": advanced } = COURSE_LAUNCH

const course = (ground, { title, audience }, sample, x, y) => `
  <main data-ground="${ground}">
    <i style="left:${x}px;top:${y}px"></i>
    <div class="logo"><img src="/images/csg-logo.svg"></div>
    <h1>${title}</h1><p class="for">${audience.split(";")[0]}</p>${sample}
  </main>`

const CARDS = {
  home: `<main data-ground="night" class="home"><i style="left:900px;top:330px"></i><div class="logo"><img src="/images/csg-logo.svg"></div>
    <h1>Where Guam<br>learns to code.</h1><pre><b>for</b> star <b>in</b> stars:</pre></main>`,
  "python-fundamentals": course("night", python, `<p class="opens">${python.opening} (Guam time)</p><pre class="sample"><b>for</b> item <b>in</b> costs:
    cost = costs[item]
    total = total + cost</pre>`, 1130, 560),
  "ai-for-everyone": course("sage", everyone, `<div class="sample"><div class="paper"><small>Sample notice</small><q>Pursuant to your agreement, a late charge shall be assessed on any balance remaining unpaid.</q></div><p class="plain">Pay late and there’s a fee.</p></div>`, 1200, 0),
  "advanced-ai": course("gold", advanced, `<div class="sample paper"><small>What you leave with</small><ul><li>A spec</li><li>An agent run you checked</li><li>A second AI’s review</li><li>A private version that runs offline</li></ul></div>`, 0, 630),
}

const CSS = `
  * { box-sizing: border-box; margin: 0; }
  body { background: #0a1020; }
  main { position: relative; isolation: isolate; width: 1200px; height: 630px; overflow: hidden; font: 400 32px/1.35 var(--d-sans); color: var(--soft); background: var(--ground); }
  [data-ground=night] { --text: #eff2f8; --soft: #b9c2d4; --ground: linear-gradient(#0a1020 38%, #15264a); }
  [data-ground=sage] { --text: #191920; --soft: #444a3b; --ground: #cfdabb; }
  [data-ground=gold] { --text: #191920; --soft: #57481f; --ground: #f2d991; }
  i { position: absolute; z-index: -1; width: 1900px; height: 1900px; margin: -950px 0 0 -950px; background: url(/images/night.svg) center / contain no-repeat; opacity: .95; }
  main:not(.home)[data-ground=night] i { opacity: .6; }
  :is([data-ground=sage], [data-ground=gold]) i { filter: brightness(0) invert(1); opacity: .5; }
  .logo { position: absolute; left: 64px; top: 0; padding: 30px 28px 22px; border-radius: 0 0 16px 16px; }
  .logo img { display: block; width: 196px; }
  :is([data-ground=sage], [data-ground=gold]) .logo { background: #0a1020; }
  [data-ground=night] .logo { left: 34px; top: 12px; }
  h1 { position: absolute; left: 64px; font-weight: 500; font-size: 88px; line-height: 1.02; letter-spacing: -.028em; color: var(--text); }
  main:not(.home) h1 { top: 188px; }
  .opens { position: absolute; left: 66px; top: 344px; color: var(--text); font-weight: 500; }
  .for { position: absolute; left: 66px; top: 290px; font-size: 32px; }
  pre { font: 400 34px/52px var(--d-mono); font-variant-ligatures: none; color: #eff2f8; }
  pre b { font-weight: 400; color: #8fb0ea; }
  .home h1 { top: 236px; font-size: 104px; }
  .home h1::before { content: ""; position: absolute; z-index: -1; inset: -60px -120px -140px -80px; background: radial-gradient(closest-side, #0c1428 55%, rgb(12 20 40 / 0)); }
  .home pre { position: absolute; left: 68px; top: 500px; }
  .sample { position: absolute; left: 64px; bottom: 48px; }
  .paper { padding: 22px 28px; border-radius: 12px; background: #fffdf8; color: #3d3b36; box-shadow: 0 3px 10px rgb(62 50 22 / .16); }
  small { display: block; font-size: 24px; color: #6b675d; }
  q { display: block; quotes: none; font: 400 29px/38px "Times New Roman", serif; }
  div.sample:not(.paper) { width: 720px; }
  div.sample:not(.paper) .paper { width: 640px; padding-bottom: 46px; }
  .plain { width: fit-content; margin: -34px 0 0 auto; padding: 16px 24px 18px; border-radius: 20px 20px 4px 20px; background: #4d5d39; color: #fff; font-weight: 500; font-size: 34px; }
  ul { display: grid; grid-template-columns: auto auto; gap: 2px 56px; padding: 0; margin-top: 8px; list-style: none; font-size: 30px; color: #191920; }
  li::before { content: "✓"; margin-right: 12px; color: #4d5d39; font-weight: 700; }
`

mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
// only the page's styles and fonts are wanted
await page.route(/posthog|\.js(\?|$)/, (route) => route.abort())
await page.goto(`${site}/privacy`)
for (const [name, html] of Object.entries(CARDS)) {
  await page.evaluate(async ([html, css]) => {
    document.body.innerHTML = `<style>${css}</style>${html}`
    await document.fonts.ready
    await Promise.all([...document.images].map((img) => img.decode()))
  }, [html, CSS])
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${out}${name}.png` })
}
await browser.close()
