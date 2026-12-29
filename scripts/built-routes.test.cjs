const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const ts = require('typescript')
const { JSDOM } = require('jsdom')

const EXPECTED_SOCIAL_CARD_URL = 'https://codeschoolofguam.com/images/csg-courses-social-card.png'
const EXPECTED_ADVANCED_AI_PROMISE =
  "You leave with one task you can hand to AI safely: a spec, an agent run you checked, a second AI's review against your checklist, and a private version that runs offline on your laptop."
const EXPECTED_ADVANCED_AI_REQUIREMENTS =
  "An Apple Silicon Mac (M1 or newer, macOS 14 or later), or a Windows laptop with at least 8 GB of memory that passes our 2-minute LM Studio check. Intel Macs, tablets and Chromebooks can't do this course. 16 GB of memory is recommended. You'll also need a free personal Google account (not a work account) and a free ChatGPT or Claude account."

const routes = [
  '/',
  '/courses',
  '/courses/python-fundamentals',
  '/courses/ai-for-everyone',
  '/courses/advanced-ai',
  '/for-teams',
  '/privacy',
  '/programs',
  '/curriculum',
  '/projects',
  '/internship',
  '/about',
  '/faq',
  '/interest',
  '/flappy-bird',
]
const pages = new Map(routes.map((route) => {
  const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`
  return [route, fs.readFileSync(path.join('.next/server/app', file), 'utf8')]
}))

for (const [route, html] of pages) {
  test(`built ${route} has a usable landmark, title, social metadata, and valid internal destinations`, () => {
    const doc = new JSDOM(html).window.document
    assert.ok(doc.title.length > 0)
    assert.equal(doc.querySelectorAll('main').length, 1)
    assert.equal(doc.querySelectorAll('header').length, 1, `${route}: expected exactly one header`)
    assert.ok(doc.querySelector('#main-content'))
    assert.ok(doc.querySelector('h1'))
    assert.ok(doc.querySelector('nav[aria-label="Main navigation"]'))
    const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content')
    const twitterImage = doc.querySelector('meta[name="twitter:image"]')?.getAttribute('content')
    assert.equal(ogImage, EXPECTED_SOCIAL_CARD_URL, `${route}: unexpected og:image`)
    assert.equal(twitterImage, EXPECTED_SOCIAL_CARD_URL, `${route}: unexpected twitter:image`)
    assert.doesNotMatch(html, /code-school-social-card/, `${route}: stale social card reference`)
    for (const a of doc.querySelectorAll('a[href^="/"]')) {
      const href = a.getAttribute('href')
      if (href.startsWith('//')) continue
      const url = new URL(href, 'https://codeschoolofguam.com')
      assert.ok(pages.has(url.pathname), `${route}: unknown local route ${href}`)
      if (url.hash) {
        const destination = new JSDOM(pages.get(url.pathname)).window.document
        assert.ok(destination.getElementById(decodeURIComponent(url.hash.slice(1))), `${route}: missing anchor ${href}`)
      }
    }
    for (const img of doc.querySelectorAll('img[src^="/"]')) {
      const src = new URL(img.getAttribute('src'), 'https://codeschoolofguam.com')
      // Optimized images point at /_next/image?url=<public path>; check the original asset.
      const asset = src.pathname === '/_next/image' ? src.searchParams.get('url') : src.pathname
      assert.ok(asset && fs.existsSync(path.join('public', asset)), `${route}: missing image ${img.getAttribute('src')}`)
    }
  })
}

test('published routes enforce offer accuracy and Python-only AI-voice disclosure', () => {
  const offers = [
    ['/courses/python-fundamentals', 'python', 'February 6, 2027', '$229'],
    ['/courses/ai-for-everyone', 'ai-for-everyone', 'February 27, 2027', '$69'],
    ['/courses/advanced-ai', 'advanced-ai', 'April 10, 2027', 'Details coming'],
  ]
  const aiDisclosure = 'Leon writes and checks every lesson. The lessons are narrated with an AI voice so he can make more of them and keep them current. Your questions and reviews always come from Leon and the CSG team.'

  for (const [route, html] of pages) {
    const doc = new JSDOM(html).window.document
    const mainText = doc.querySelector('main').textContent
    const publicCopy = [doc.title, mainText, ...Array.from(doc.querySelectorAll('meta[content]'), (tag) => tag.getAttribute('content'))].join(' ')

    assert.doesNotMatch(
      publicCopy,
      /March 27|Mar 27|12 short|six captioned|three weeks|meeting notes|invitation.only|four live labs|4 live labs|short live classes|Guam.s first|100% completion|Python Automation|SQL and Data Basics|Ruby Fundamentals|JavaScript Fundamentals|AI Engineering with Python|Agent Workflows for Developers|Who teaches|98 distinct|98 attendees|wonderful seminar/i,
      route,
    )
    assert.doesNotMatch(publicCopy, /\$59|\$149|\$199|\$249|\$299|\$350|\$575|\$600|\$750|\$925|\$1,500/, route)

    if (route !== '/curriculum') assert.doesNotMatch(publicCopy, /Rails APIs/i, route)
    if (route === '/programs') {
      assert.match(publicCopy, /Bootcamp Archive/i)
      assert.match(publicCopy, /Historical tuition\s*\$7,500 for the March 2026 cohort/)
    } else {
      assert.doesNotMatch(publicCopy, /\$7,500/, route)
    }

    for (const [courseRoute, selection, date, offer] of offers) {
      if (route !== courseRoute && route !== '/' && route !== '/courses') continue
      assert.ok(mainText.includes(date), `${route}: missing ${date}`)
      assert.ok(mainText.includes(offer), `${route}: missing ${offer}`)
      assert.ok(doc.querySelector(`main a[href="/courses?course=${selection}#course-interest"]`), route)
      assert.equal(doc.querySelector('main a[href*="checkout"]'), null, route)
      if (route === courseRoute) {
        assert.ok(doc.getElementById('interest'), `${route}: legacy interest anchor`)
        assert.equal(doc.querySelector('form[name="focused-courses-interest"]'), null)
        assert.ok(doc.querySelector('meta[property="og:description"]').content.includes(date))
      }
    }
    if (route === '/courses/python-fundamentals') {
      assert.ok(mainText.includes('13 short captioned videos plus a short intro from Leon'), 'Python page missing 13 short videos + intro')
      assert.ok(mainText.includes('$229 one time'), 'Python page missing $229 one time price')
      assert.ok(mainText.includes('One written review of the finished project'), 'Python page missing written project review terms')
      assert.ok(mainText.includes('Ask an AI, then check it'), 'Python page missing closing AI part')
      assert.ok(mainText.includes('real-world use'), 'Python page missing real-world use')
    }
    if (route === '/courses/ai-for-everyone') {
      assert.ok(mainText.includes('Everyday AI, Checked'), 'AI for Everyone page missing subtitle')
      assert.ok(mainText.includes('$69 per adult'), 'AI for Everyone page missing $69 per adult price')
      assert.ok(mainText.includes('One written reply to a finished check card'), 'AI for Everyone page missing written check-card review terms')
      assert.ok(mainText.includes('Eight short captioned parts with Leon on camera'), 'AI for Everyone page missing eight parts')
      assert.ok(mainText.includes('two parts a week for four weeks'), 'AI for Everyone page missing four-week pace')
      for (const use of ['Rewriting a message and checking it kept the facts', 'Explaining a confusing bill', 'Translating a notice and checking the translation']) {
        assert.ok(mainText.includes(use), `AI for Everyone page missing everyday use: ${use}`)
      }
    }
    if (route === '/courses/advanced-ai') {
      assert.doesNotMatch(mainText, /\$\d/)
      assert.ok(mainText.includes(EXPECTED_ADVANCED_AI_PROMISE), 'Advanced AI page missing verbatim promise')
      assert.ok(mainText.includes('comparing a folder of vendor quotes'), 'Advanced AI page missing everyday work example')
      assert.ok(mainText.includes(EXPECTED_ADVANCED_AI_REQUIREMENTS), 'Advanced AI page missing full verbatim computer and Google account requirements')
      assert.equal(Array.from(doc.querySelectorAll('a')).some((a) => /LM Studio|2-minute/i.test(a.textContent || '')), false, '2-minute LM Studio check must not be linked yet')
    }
    if (route === '/' || route === '/courses') {
      assert.ok(mainText.includes('$229 one time'), `${route}: missing Python price`)
      assert.ok(mainText.includes('One written review of the finished project'), `${route}: missing Python review terms`)
      assert.ok(mainText.includes('$69 per adult'), `${route}: missing AI for Everyone price`)
      assert.ok(mainText.includes('One written reply to a finished check card'), `${route}: missing AI for Everyone review terms`)
    }
    assert.doesNotMatch(mainText, /has Eight|plus a short intro from Leon plus|stay by inquiry|no price shown/, `${route}: stitched-together or internal copy leaked`)
    if (['/', '/courses', '/courses/python-fundamentals'].includes(route)) {
      const hero = doc.querySelector('main section')
      assert.ok(Array.from(hero.querySelectorAll('a')).some((a) => a.textContent.trim() === 'Get Python updates'), route)
      assert.equal(hero.querySelector('a[href="/programs"]'), null, route)
    }

    // AI-voice disclosure appears ONLY on the Python Fundamentals course page.
    if (route === '/courses/python-fundamentals') {
      assert.ok(mainText.includes('How this course is made'), 'Python page missing "How this course is made" heading')
      assert.ok(mainText.includes(aiDisclosure), 'Python page missing exact AI-voice disclosure')
    } else {
      assert.doesNotMatch(mainText, /narrated with an AI voice|AI narrator/i, `${route}: AI-voice copy must appear only on Python Fundamentals`)
    }
  }

  const doc = new JSDOM(pages.get('/')).window.document
  const schema = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)
  assert.equal(schema.image, EXPECTED_SOCIAL_CARD_URL)
  assert.ok(fs.existsSync(path.join('public', 'images', 'csg-courses-social-card.png')), 'missing public/images/csg-courses-social-card.png')
  assert.ok(fs.existsSync(path.join('public', 'images', 'csg-courses-social-card.svg')), 'missing public/images/csg-courses-social-card.svg')
  assert.equal(fs.existsSync(path.join('public', 'images', 'code-school-social-card.png')), false, 'stale code-school-social-card.png should be removed')
  assert.equal(fs.existsSync(path.join('public', 'images', 'code-school-social-card.svg')), false, 'stale code-school-social-card.svg should be removed')

  const catalog = schema.hasOfferCatalog.itemListElement
  assert.deepEqual(catalog.map(({ name }) => name), [
    'Python Fundamentals',
    'AI for Everyone',
    'Advanced AI',
  ])
  assert.equal(catalog[0].url, 'https://codeschoolofguam.com/courses/python-fundamentals')
  assert.ok(catalog[0].description.includes('Planned opening Saturday, February 6, 2027 (Guam time)'), 'JSON-LD Python missing planned date')
  assert.ok(catalog[0].description.includes('$229 one time'), 'JSON-LD Python missing $229 price')
  assert.ok(catalog[0].description.includes('One written review of the finished project'), 'JSON-LD Python missing review terms')
  assert.ok(catalog[0].description.includes('Ask an AI, then check it'), 'JSON-LD Python missing closing AI part')

  assert.equal(catalog[1].url, 'https://codeschoolofguam.com/courses/ai-for-everyone')
  assert.ok(catalog[1].description.includes('AI for Everyone: "Everyday AI, Checked"'), 'JSON-LD AI for Everyone missing subtitle')
  assert.ok(catalog[1].description.includes('Planned opening Saturday, February 27, 2027 (Guam time)'), 'JSON-LD AI for Everyone missing planned date')
  assert.ok(catalog[1].description.includes('$69 per adult'), 'JSON-LD AI for Everyone missing $69 price')
  assert.ok(catalog[1].description.includes('One written reply to a finished check card'), 'JSON-LD AI for Everyone missing review terms')

  assert.equal(catalog[2].url, 'https://codeschoolofguam.com/courses/advanced-ai')
  assert.ok(catalog[2].description.includes('Planned opening Saturday, April 10, 2027 (Guam time)'), 'JSON-LD Advanced AI missing planned date')
  assert.ok(catalog[2].description.includes('Details coming'), 'JSON-LD Advanced AI missing Details coming')
  assert.ok(catalog[2].description.includes(EXPECTED_ADVANCED_AI_PROMISE), 'JSON-LD Advanced AI missing verbatim promise')
  assert.doesNotMatch(catalog[2].description, /\$\d/, 'JSON-LD Advanced AI must not include a price')

  assert.equal(schema.address.addressRegion, 'GU')
  assert.equal(schema.telephone, '+1-671-483-0219')
  assert.equal(schema.areaServed, 'Guam')
})

test('Hafa Class naming is consistent and header nav matches the approved menu', () => {
  const projectsText = new JSDOM(pages.get('/projects')).window.document.querySelector('main').textContent
  assert.doesNotMatch(projectsText, /CSG Learning Hub/)
  assert.match(projectsText, /Hafa Class/)
  assert.match(projectsText, /Hafa Class \(formerly CSG Learn\)/)
  const homeDoc = new JSDOM(pages.get('/')).window.document
  const headerLinks = Array.from(homeDoc.querySelectorAll('header nav a')).map((a) => a.textContent.trim())
  assert.deepEqual(headerLinks, [
    'Code School of Guam',
    'Courses',
    'Student Work',
    'About',
    'For Teams',
    'Student Login',
    'Get Python updates',
  ])
  assert.equal(homeDoc.querySelector('header a[href="https://learn.codeschoolofguam.com/"]')?.textContent.trim(), 'Student Login')
  assert.ok(homeDoc.querySelector('footer a[href="https://learn.codeschoolofguam.com/"]'), 'missing Hafa Class link in footer')
})

test('/faq emits FAQPage structured data and /flappy-bird has clean single-chrome layout', () => {
  const faqDoc = new JSDOM(pages.get('/faq')).window.document
  const scripts = Array.from(faqDoc.querySelectorAll('script[type="application/ld+json"]')).map((el) => JSON.parse(el.textContent))
  const faqSchema = scripts.find((entry) => entry['@type'] === 'FAQPage')
  assert.ok(faqSchema, 'missing FAQPage JSON-LD on /faq')
  assert.ok(Array.isArray(faqSchema.mainEntity) && faqSchema.mainEntity.length >= 20)

  const faqByQuestion = new Map(faqSchema.mainEntity.map((item) => [item.name, item.acceptedAnswer.text]))
  assert.ok(faqByQuestion.get('What courses is Code School of Guam offering?')?.includes('February to April 2027'))
  assert.ok(faqByQuestion.get('Can I enroll in Python Fundamentals now?')?.includes('Saturday, February 6, 2027 (Guam time)'))
  assert.ok(faqByQuestion.get('Who is AI for Everyone for, and can kids join?')?.includes('Contact us through For Teams about versions for teachers and senior centers'))
  assert.doesNotMatch(faqByQuestion.get('Who is AI for Everyone for, and can kids join?') || '', /stay by inquiry|no price shown/i)

  const advFaq = faqByQuestion.get('What is Advanced AI?') || ''
  assert.ok(advFaq.includes(EXPECTED_ADVANCED_AI_PROMISE), 'FAQ What is Advanced AI missing verbatim promise')
  assert.ok(advFaq.includes('Saturday, April 10, 2027 (Guam time)'), 'FAQ What is Advanced AI missing planned date')
  assert.ok(advFaq.includes('Details coming'), 'FAQ What is Advanced AI missing Details coming')

  const structureFaq = faqByQuestion.get('How are lessons structured?') || ''
  assert.ok(structureFaq.includes('13 short captioned videos'), 'FAQ lesson structure missing 13 short videos')
  assert.ok(structureFaq.includes('a short intro from Leon'), 'FAQ lesson structure missing Leon intro')
  assert.ok(structureFaq.includes('eight short captioned parts with Leon on camera'), 'FAQ lesson structure missing eight parts')
  assert.ok(structureFaq.includes('two parts a week for four weeks'), 'FAQ lesson structure missing four-week pace')
  assert.doesNotMatch(structureFaq, /has Eight|plus a short intro from Leon plus/)

  assert.ok((faqByQuestion.get('Do I need to install software or have a Mac?') || '').includes(EXPECTED_ADVANCED_AI_REQUIREMENTS), 'FAQ hardware answer missing full verbatim Advanced AI requirements')
  const toolsFaq = faqByQuestion.get('What AI tools are covered in Advanced AI?') || ''
  assert.ok(toolsFaq.includes(EXPECTED_ADVANCED_AI_PROMISE), 'FAQ tools answer missing verbatim promise')
  assert.ok(toolsFaq.includes('comparing a folder of vendor quotes'), 'FAQ tools answer missing everyday work example')
  assert.ok(toolsFaq.includes(EXPECTED_ADVANCED_AI_REQUIREMENTS), 'FAQ tools answer missing full verbatim Advanced AI requirements')

  const priceFaq = faqByQuestion.get('Are course prices published yet?') || ''
  assert.ok(priceFaq.includes('Python Fundamentals is $229 one time and includes one written review of your finished project.'), 'FAQ price answer missing Python price and review terms')
  assert.ok(priceFaq.includes('AI for Everyone is $69 per adult and includes one written reply to a finished check card.'), 'FAQ price answer missing AI for Everyone price and review terms')
  assert.ok(priceFaq.includes('Advanced AI details are coming.'), 'FAQ price answer missing Advanced AI status')

  const flappyDoc = new JSDOM(pages.get('/flappy-bird')).window.document
  assert.equal(flappyDoc.querySelectorAll('header').length, 1)
  assert.equal(flappyDoc.querySelectorAll('footer').length, 1)
  assert.doesNotMatch(flappyDoc.body.textContent, /2025 Code School/)
  const headings = Array.from(flappyDoc.querySelectorAll('main h1, main h2, main h3, main h4')).map((el) => Number(el.tagName[1]))
  assert.equal(headings[0], 1)
  for (let i = 1; i < headings.length; i++) {
    assert.ok(headings[i] <= headings[i - 1] + 1, `/flappy-bird skipped heading level h${headings[i - 1]} -> h${headings[i]}`)
  }
})

test('custom 404 page renders branded navigation links without canonical or og:url pointing to /', () => {
  const notFoundHtml = fs.readFileSync(path.join('.next/server/app/_not-found.html'), 'utf8')
  const doc = new JSDOM(notFoundHtml).window.document
  const main = doc.querySelector('main')
  assert.ok(main, 'missing main on 404 page')
  assert.ok(main.querySelector('a[href="/"]'), '404 missing home link')
  assert.ok(main.querySelector('a[href="/courses"]'), '404 missing courses link')
  assert.ok(main.querySelector('a[href="/programs"]'), '404 missing programs link')
  assert.equal(doc.querySelector('link[rel="canonical"]'), null, '404 should not emit canonical')
  assert.equal(doc.querySelector('meta[property="og:url"]'), null, '404 should not emit og:url')

  const homeDoc = new JSDOM(pages.get('/')).window.document
  assert.equal(homeDoc.querySelector('link[rel="canonical"]')?.getAttribute('href'), 'https://codeschoolofguam.com')
  assert.equal(homeDoc.querySelector('meta[property="og:url"]')?.getAttribute('content'), 'https://codeschoolofguam.com')
})

test('security headers are configured in Next.js routes manifest for all HTML and asset paths', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join('.next', 'routes-manifest.json'), 'utf8'))
  const catchAll = (manifest.headers || []).find((entry) => entry.source === '/:path*')
  assert.ok(catchAll, 'missing /:path* headers entry in routes-manifest.json')
  const byKey = new Map(catchAll.headers.map((h) => [h.key, h.value]))
  assert.equal(byKey.get('X-Frame-Options'), 'DENY')
  assert.equal(byKey.get('Referrer-Policy'), 'strict-origin-when-cross-origin')
  assert.equal(byKey.get('Permissions-Policy'), 'camera=(), microphone=(), geolocation=()')
})

test('built CSS resolves every form <select> to an explicit >= 48px height for WebKit', () => {
  const cssDir = path.join('.next', 'static', 'css')
  const cssText = fs.readdirSync(cssDir)
    .filter((file) => file.endsWith('.css'))
    .map((file) => fs.readFileSync(path.join(cssDir, file), 'utf8'))
    .join('\n')
  const spacingMatch = cssText.match(/--spacing:\s*([\d.]+)rem/)
  const spacingPx = spacingMatch ? parseFloat(spacingMatch[1]) * 16 : 4

  function resolveExplicitHeightPx(el) {
    for (const cls of Array.from(el.classList).reverse()) {
      const escaped = cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const rule = cssText.match(new RegExp(`\\.${escaped}\\s*\\{[^}]*?\\bheight:\\s*([^;!}]+)`))
      if (!rule) continue
      const val = rule[1].trim()
      const calcSpacing = val.match(/calc\(var\(--spacing\)\s*\*\s*([\d.]+)\)/)
      if (calcSpacing) return parseFloat(calcSpacing[1]) * spacingPx
      const rem = val.match(/^([\d.]+)rem$/)
      if (rem) return parseFloat(rem[1]) * 16
      const px = val.match(/^([\d.]+)px$/)
      if (px) return parseFloat(px[1])
    }
    return null
  }

  for (const route of ['/for-teams', '/interest']) {
    const doc = new JSDOM(pages.get(route)).window.document
    const selects = Array.from(doc.querySelectorAll('select'))
    assert.ok(selects.length > 0, `${route}: expected select fields`)
    for (const select of selects) {
      const resolvedPx = resolveExplicitHeightPx(select)
      assert.ok(resolvedPx !== null && resolvedPx >= 48, `${route} select[name="${select.getAttribute('name')}"] resolved explicit height ${resolvedPx}px (expected >= 48px)`)
    }
  }
})

test('/policies and /partners permanently redirect to their canonical destinations', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join('.next', 'routes-manifest.json'), 'utf8'))

  const policiesRedirect = manifest.redirects.find((entry) => entry.source === '/policies')
  assert.ok(policiesRedirect, 'missing /policies redirect')
  assert.equal(policiesRedirect.statusCode, 301)
  const destination = new URL(policiesRedirect.destination, 'https://codeschoolofguam.com')
  assert.equal(destination.pathname, '/faq')
  const faq = new JSDOM(pages.get('/faq')).window.document
  const section = faq.getElementById(destination.hash.slice(1))
  assert.ok(section, `missing anchor ${policiesRedirect.destination}`)
  assert.match(section.textContent, /Tuition and policies/)
  assert.match(section.textContent, /What did the March 2026 bootcamp cost\?/)

  const partnersRedirect = manifest.redirects.find((entry) => entry.source === '/partners')
  assert.ok(partnersRedirect, 'missing /partners redirect')
  assert.equal(partnersRedirect.statusCode, 301)
  assert.equal(partnersRedirect.destination, '/for-teams')
})

test('each interest form is introduced by a heading that names its offer', () => {
  const expectations = [
    ['/courses', 'focused-courses-interest', /Get course updates/i],
    ['/interest', 'next-cohort-interest', /full bootcamp updates/i],
    ['/for-teams', 'partner-inquiry', /Tell us what your team needs/i],
  ]
  for (const [route, formName, heading] of expectations) {
    const doc = new JSDOM(pages.get(route)).window.document
    const form = doc.querySelector(`form[name="${formName}"]`)
    assert.ok(form, `${route}: missing ${formName}`)
    let card = form.parentElement
    while (card && !card.querySelector('h2, h3')) card = card.parentElement
    assert.ok(card, `${route}: no heading near ${formName}`)
    assert.match(card.querySelector('h2, h3').textContent, heading)
  }
})

test('the /courses hero offers a course-updates action that is visible on phones', () => {
  const doc = new JSDOM(pages.get('/courses')).window.document
  const hero = doc.querySelector('main section')
  const cta = Array.from(hero.querySelectorAll('a')).find((a) => a.getAttribute('href') === '/courses?course=python#course-interest')
  assert.ok(cta, 'missing hero course-updates link')
  assert.match(cta.textContent, /Get Python updates/)
  assert.doesNotMatch(cta.className + ' ' + cta.parentElement.className, /(^|\s)hidden(\s|$)/)
  assert.ok(doc.getElementById('course-interest'))
})

test('the homepage keeps reviewed claims, real media, updated hero promise, and no testimonials', () => {
  const doc = new JSDOM(pages.get('/')).window.document
  const main = doc.querySelector('main')
  const text = main.textContent

  const hero = main.querySelector('section.home-hero')
  assert.ok(hero, 'missing .home-hero section')
  const heroCtas = Array.from(hero.querySelectorAll('a.csg-button, a.csg-button-secondary'))
  assert.equal(hero.querySelector('.csg-label')?.textContent.trim(), 'Code School of Guam')
  assert.equal(hero.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(), 'Where Guam learns to code.')
  assert.match(hero.textContent, /Learn real skills\. Build real projects\. Put coding and AI to work\./)
  assert.equal(heroCtas.length, 2, 'expected primary and secondary hero CTA links')
  assert.equal(heroCtas[0]?.textContent.trim(), 'Explore courses')
  assert.equal(heroCtas[0]?.getAttribute('href'), '/courses')
  assert.equal(heroCtas[1]?.textContent.trim(), 'Get Python updates')
  assert.equal(heroCtas[1]?.getAttribute('href'), '/courses?course=python#course-interest')
  assert.match(text, /change one number and press Run/i)
  assert.match(text, /Get real feedback from our team/)
  assert.match(text, /Turn in your project or workflow in Hafa Class, and our team will tell you what's working and what to fix next\./)
  assert.doesNotMatch(text, /human feedback from Leon/i)

  const pyText = new JSDOM(pages.get('/courses/python-fundamentals')).window.document.querySelector('main').textContent
  assert.match(pyText, /Write your first useful Python program\./)

  const about = fs.readFileSync(path.join('data/knowledge/about.md'), 'utf8')
  assert.match(about, /Audreana Crane is a CSG graduate who teaches introductory coding at Father Dueñas Memorial School/)
  assert.match(text, /Audreana, a Cohort 1 graduate, now teaches a beginner version of the course at Father Dueñas Memorial School\./)

  const projects = new JSDOM(pages.get('/projects')).window.document.querySelector('main').textContent
  assert.match(projects, /11 graduates across Cohorts 1 and 2/)
  for (const stat of ['11', '2']) assert.ok(Array.from(main.querySelectorAll('.home-stats dd')).some((dd) => dd.textContent === stat), `missing stat ${stat}`)
  assert.doesNotMatch(text, /100%|everyone who started/i)
  assert.equal(main.querySelector('#stories, blockquote, .home-qcard'), null)
  assert.doesNotMatch(text, /Concept|Motion on|Notes on|mockup/i)

  const video = main.querySelector('video')
  assert.ok(video, 'missing capstone clip')
  assert.ok(video.hasAttribute('loop') && video.hasAttribute('playsinline'))
  assert.equal(video.getAttribute('preload'), 'metadata')
  assert.equal(video.hasAttribute('poster'), false, 'video should rely on underlying poster Image without duplicate poster attribute')
  const posterImg = main.querySelector('img.home-live-poster')
  assert.ok(posterImg, 'missing underlying capstone poster image')
  assert.equal(posterImg.getAttribute('loading'), 'eager', 'capstone poster should load eagerly to avoid blank boxes')
  const workPhotos = Array.from(main.querySelectorAll('#work .home-photos img'))
  assert.equal(workPhotos.length, 3, 'expected 3 local-proof photos in #work')
  for (const img of workPhotos) {
    assert.equal(img.getAttribute('loading'), 'eager', `#work photo should load eagerly: ${img.getAttribute('src')}`)
  }
  assert.ok(doc.getElementById('partners')?.classList.contains('csg-dark-band'), '#partners should use the dark band surface')
  for (const route of ['/courses', '/courses/python-fundamentals', '/courses/ai-for-everyone', '/courses/advanced-ai', '/for-teams']) {
    const routeDoc = new JSDOM(pages.get(route)).window.document
    const sections = routeDoc.querySelectorAll('main > div > section')
    const closing = sections[sections.length - 1]
    assert.ok(closing?.classList.contains('csg-dark-band'), `${route}: closing CTA should use csg-dark-band`)
    if (route === '/for-teams') {
      assert.ok(closing.querySelector('.csg-light-surface form'), `${route}: embedded form card should use csg-light-surface`)
    }
  }
  const posterUrl = new URL(posterImg.getAttribute('src'), 'https://codeschoolofguam.com')
  const posterAsset = posterUrl.pathname === '/_next/image' ? posterUrl.searchParams.get('url') : posterUrl.pathname
  for (const src of [posterAsset, video.querySelector('source').getAttribute('src')]) {
    assert.ok(fs.existsSync(path.join('public', src)), `missing media ${src}`)
  }

  for (const img of main.querySelectorAll('img')) assert.ok(img.hasAttribute('alt'), `image without alt: ${img.getAttribute('src')}`)
  for (const id of ['courses', 'path', 'work', 'teaching', 'partners', 'home-faq', 'start']) assert.ok(doc.getElementById(id), `missing #${id}`)
  assert.ok(fs.existsSync(path.join('public', 'workers', 'python-runner.js')), 'missing public/workers/python-runner.js')
})

test('/for-teams and /projects ship verified Guam proof and named graduate capstones', () => {
  const teamsDoc = new JSDOM(pages.get('/for-teams')).window.document
  const teamsMain = teamsDoc.querySelector('main')
  const teamsText = teamsMain.textContent
  for (const proof of [
    'University of Guam',
    'Intro to AI for Staff Productivity',
    'July 9–10, 2025',
    'Tell us what your team needs',
    'By inquiry',
    'Audreana Crane',
    'Father Dueñas',
    'Alanna Cruz',
    'DMR',
    'Shimizu Technology',
    '11 graduates',
    'Hafa Class (formerly CSG Learn) tracks Cohort 3 onward',
    'September 2026',
  ]) {
    assert.ok(teamsText.includes(proof), `/for-teams missing verified proof: ${proof}`)
  }
  assert.doesNotMatch(teamsText, /sponsored seats|1–2 business days|direct introductions/i)
  for (const img of teamsMain.querySelectorAll('img')) {
    assert.doesNotMatch(img.getAttribute('src') || '', /fd|father-duenas/i)
    assert.doesNotMatch(img.getAttribute('alt') || '', /father dueñas|fd students/i)
  }

  const projectsDoc = new JSDOM(pages.get('/projects')).window.document
  const projectsMain = projectsDoc.querySelector('main')
  const projectsText = projectsMain.textContent
  const projectLinks = Array.from(projectsMain.querySelectorAll('a')).map((a) => a.getAttribute('href'))
  for (const [name, href] of [
    ['BlueStar: Micronesian Wayfinding', 'https://www.youtube.com/watch?v=bWuS_YuiRzI&t=2223s'],
    ['Shared Shores GU', 'https://www.youtube.com/watch?v=bWuS_YuiRzI&t=3627s'],
    ['Indecisive', 'https://www.youtube.com/watch?v=MNzZeL33jiw&t=739s'],
    ['The Weekly Dish', 'https://www.youtube.com/watch?v=MNzZeL33jiw&t=3436s'],
  ]) {
    assert.ok(projectsText.includes(name), `/projects missing capstone ${name}`)
    assert.ok(projectLinks.includes(href), `/projects missing timestamp link ${href}`)
  }

  const pyDoc = new JSDOM(pages.get('/courses/python-fundamentals')).window.document
  const hafaLink = Array.from(pyDoc.querySelectorAll('a')).find((a) => /Open in Hafa Code/i.test(a.textContent || ''))
  assert.ok(hafaLink, '/courses/python-fundamentals missing Open in Hafa Code link')
  const href = hafaLink.getAttribute('href') || ''
  assert.match(href, /^https:\/\/code\.shimizu-technology\.com\/\?lang=python#/)
  const hashParams = new URLSearchParams(href.split('#')[1])
  assert.equal(hashParams.get('starter'), 'csg-site-expense-summary')
  const decoded = JSON.parse(Buffer.from(hashParams.get('project'), 'base64url').toString('utf8'))
  assert.equal(decoded.kind, 'python')
  assert.equal(decoded.entryPath, 'expense_summary.py')
  assert.match(decoded.files[0].content, /^costs = \{/)
  assert.ok(decoded.files[0].content.includes('print(f"Left: ${left}")'))
})

test('built / ships highlighted hero code with no editor JavaScript, and the lazy editor chunk stays under 150 KB gzipped', () => {
  const zlib = require('node:zlib')
  const html = pages.get('/')
  const doc = new JSDOM(html).window.document
  const code = doc.querySelector('.home-code-static')
  assert.ok(code, '/: missing server-rendered hero code')
  assert.ok(code.querySelectorAll('[class^="home-tok-"]').length >= 20, '/: hero code is not syntax-highlighted')

  const chunksDir = path.join('.next', 'static', 'chunks')
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
  const initial = new Set([...html.matchAll(/\/_next\/static\/chunks\/([^"?]+\.js)/g)].map((m) => path.join(chunksDir, m[1])))
  const isEditorCode = (src) => /cm-gutterElement|FormatReplacement|placeCursorAtEnd\([^)]*\)\{/.test(src)
  for (const file of initial) assert.ok(!isEditorCode(fs.readFileSync(file, 'utf8')), `/: first-load chunk ${file} contains CodeMirror`)
  const lazy = walk(chunksDir).filter((f) => f.endsWith('.js') && !initial.has(f) && isEditorCode(fs.readFileSync(f, 'utf8')))
  assert.ok(lazy.length > 0, 'lazy editor chunk not found')
  const gzipped = lazy.reduce((sum, f) => sum + zlib.gzipSync(fs.readFileSync(f), { level: 9 }).length, 0)
  assert.ok(gzipped <= 150 * 1024, `lazy editor chunks are ${(gzipped / 1024).toFixed(1)} KB gzipped (budget 150 KB)`)
})

test('the privacy notice describes signup delivery and the course form links to it', () => {
  const courses = new JSDOM(pages.get('/courses')).window.document
  const form = courses.querySelector('form[name="focused-courses-interest"]')
  assert.ok(form?.closest('.ph-no-capture.ph-no-record'))
  assert.equal(form.querySelector('a[href="/privacy"]')?.textContent, 'Course interest privacy notice')

  const privacy = new JSDOM(pages.get('/privacy')).window.document.querySelector('main').textContent
  for (const disclosure of [
    'Netlify Forms',
    'We have not started sending course-update emails yet',
    'When we start sending course updates, we will use Resend',
    'Code School of Guam address',
    'unsubscribe link',
    'replies to codeschoolofguam@gmail.com',
    'copy your email address from Netlify Forms into Resend only when we prepare to send updates',
    'private do-not-email list',
    'email you once to confirm before we send updates',
    'we only take you off the course list in Resend',
    'up to 30 days',
    'every 90 days',
    'IP address',
    'browser user agent',
    'Gmail inbox',
    'unsubscribe',
    'delete your signup',
    'excluded from PostHog recording and analytics',
  ]) {
    assert.ok(privacy.includes(disclosure), `missing privacy disclosure: ${disclosure}`)
  }
})

test('assistant knowledge source and fallback enforce literal course facts, full requirements, and list privacy', () => {
  const source = fs.readFileSync(path.join('lib', 'active-knowledge.ts'), 'utf8')
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  const mod = { exports: {} }
  new Function('require', 'module', 'exports', output)(require, mod, mod.exports)
  const fallback = mod.exports.ACTIVE_KNOWLEDGE_FALLBACK
  const knowledgeDoc = fs.readFileSync(path.join('data', 'knowledge', 'current-offers-2027.md'), 'utf8')

  const requiredLiterals = [
    'Saturday, February 6, 2027 (Guam time)',
    '$229',
    'one written review of the finished project',
    '13 short captioned videos plus a short intro from Leon',
    'Ask an AI, then check it',
    'AI for Everyone: "Everyday AI, Checked"',
    'Saturday, February 27, 2027 (Guam time)',
    '$69',
    'one written reply to a finished check card',
    'eight short captioned parts with Leon on camera',
    'two parts a week for four weeks',
    'Saturday, April 10, 2027 (Guam time)',
    EXPECTED_ADVANCED_AI_PROMISE,
    'comparing a folder of vendor quotes',
    EXPECTED_ADVANCED_AI_REQUIREMENTS,
    'Details coming',
    'Netlify Forms',
    'No course-update emails have been sent yet',
    'Resend',
    'Code School of Guam address',
    'unsubscribe link',
    'codeschoolofguam@gmail.com',
    'only when preparing to send updates',
    'private do-not-email list',
    'emails them once to confirm before sending updates',
    'only taken off the course list',
    'every 90 days',
    'https://codeschoolofguam.com/privacy',
    '/privacy',
  ]

  for (const [label, text] of [['ACTIVE_KNOWLEDGE_FALLBACK', fallback], ['current-offers-2027.md', knowledgeDoc]]) {
    for (const literal of requiredLiterals) {
      assert.ok(text.includes(literal), `${label}: missing literal "${literal}"`)
    }
    assert.doesNotMatch(text, /\$59|March 27|Mar 27|12 short|six captioned|three weeks|meeting notes|stay by inquiry|no price shown/i, `${label}: stale or stitched copy found`)
    assert.doesNotMatch(text, /has Eight|plus a short intro from Leon plus/, `${label}: stitched copy found`)
  }
})
