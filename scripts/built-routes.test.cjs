const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const ts = require('typescript')
const { JSDOM } = require('jsdom')

const SHARE_CARDS = ['home', 'python-fundamentals', 'ai-for-everyone', 'advanced-ai']
const shareCard = (name) => `https://codeschoolofguam.com/images/share/${name}.png`
const shareCardFor = (route) => shareCard(SHARE_CARDS.find((name) => route === `/courses/${name}`) ?? 'home')
const EXPECTED_ADVANCED_AI_PROMISE =
  "You leave with one task you can hand to AI safely: a spec, an agent run you checked, a second AI's review against your checklist, and a private version that runs offline on your laptop."
const EXPECTED_ADVANCED_AI_REQUIREMENTS =
  "An Apple Silicon Mac (M1 or newer, macOS 14 or later), or a Windows laptop with at least 8 GB of memory that passes our 2-minute LM Studio check. Intel Macs, tablets and Chromebooks can't do this course. 16 GB of memory is recommended. You'll also need a free personal Google account (not a work account) and a free ChatGPT or Claude account."

const PYTHON_AGE = 'Python Fundamentals is for anyone 13 or older. When enrollment opens, a parent or guardian must handle enrollment and payment for learners under 18.'
// Opening-week line (Feb 6–15, 2027): remove after Feb 15.
const PYTHON_OPENING_WEEK = 'Signing up a learner aged 13–17? A parent or guardian enrolls them with us directly. During opening week, Feb 6–15, this may take a few days.'
const PREOPEN_STATUS = 'Sign-ups open Saturday, February 6. Get an email when they do.'
const launch = ts.transpileModule(fs.readFileSync('lib/course-launch.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } })
const config = {}
new Function('exports', launch.outputText)(config)
const checkout = config.PYTHON_CHECKOUT_URL
const PYTHON_STATUS = checkout ? 'Sign-ups are open. Start at your own pace.' : PREOPEN_STATUS
const PYTHON_LABEL = checkout ? 'Sign up for Python' : 'Get Python updates'
const PYTHON_HREF = checkout ?? '/courses?course=python#course-interest'
const PYTHON_ENROLLMENT = checkout ? 'Python Fundamentals sign-ups are open. Start at your own pace.' : 'Python Fundamentals sign-ups open Saturday, February 6. Get an email when they do.'
const PYTHON_OPENING = checkout ? 'Opened' : 'Opens'
const AGE_ON_SITE = checkout ? PYTHON_AGE.replace('When enrollment opens, a parent', 'A parent') : PYTHON_AGE

const routes = [
  '/',
  '/courses',
  '/courses/python-fundamentals',
  '/courses/ai-for-everyone',
  '/courses/advanced-ai',
  '/for-teams',
  '/privacy',
  '/programs',
  '/projects',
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
    assert.equal(ogImage, shareCardFor(route), `${route}: unexpected og:image`)
    assert.equal(twitterImage, shareCardFor(route), `${route}: unexpected twitter:image`)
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

test('AI openings are undated throughout the built site, including share text and structured data', () => {
  const date = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d|\b20\d\d\b|\b\d{1,2}[/-]\d{1,2}\b/i
  for (const [route, html] of pages) {
    const doc = new JSDOM(html).window.document
    assert.doesNotMatch(html.replaceAll('<!-- -->', ''), /Feb(?:ruary)?\.?\s+27|Apr(?:il)?\.?\s+10|2027-(?:02-27|04-10)|planned opening|February(?: to |–)April/i, route)
    const school = [...doc.querySelectorAll('script[type="application/ld+json"]')]
      .map(el => JSON.parse(el.textContent)).find(item => item.hasOfferCatalog)
    for (const course of school.hasOfferCatalog.itemListElement.slice(1)) {
      assert.match(course.description, /Coming soon/, route)
      assert.doesNotMatch(course.description, date, route)
    }

    // The practice notices contain sample due dates unrelated to enrollment.
    doc.querySelectorAll('.c-look, .t-notice').forEach(el => el.remove())
    const aiPage = ['/courses/ai-for-everyone', '/courses/advanced-ai'].includes(route)
    if (aiPage) {
      assert.doesNotMatch(doc.querySelector('main').textContent, date, route)
      for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
        const description = doc.querySelector(selector).content
        assert.match(description, /Coming soon/, route)
        assert.doesNotMatch(description, date, route)
      }
    }
    for (const el of doc.querySelectorAll('[data-course="everyone"], [data-course="advanced"]')) {
      assert.match(el.textContent, /Coming soon/, route)
      assert.doesNotMatch(el.textContent, date, route)
    }
    if (['/about', '/courses', '/faq'].includes(route)) {
      assert.match(doc.querySelector('main').textContent, /Coming soon — AI for Everyone and Advanced AI\./, route)
    }
  }
})

test('published routes enforce offer accuracy and keep AI-voice copy off the pages', () => {
  const offers = [
    ['/courses/python-fundamentals', 'python', 'February 6, 2027', '$229'],
    ['/courses/ai-for-everyone', 'ai-for-everyone', 'Coming soon', '$69'],
    ['/courses/advanced-ai', 'advanced-ai', 'Coming soon', 'Details coming'],
  ]

  for (const [route, html] of pages) {
    const doc = new JSDOM(html).window.document
    const mainText = doc.querySelector('main').textContent
    const publicCopy = [doc.title, mainText, ...Array.from(doc.querySelectorAll('meta[content]'), (tag) => tag.getAttribute('content'))].join(' ')

    assert.doesNotMatch(
      publicCopy,
      /March 27|Mar 27|12 short|six captioned|three weeks|meeting notes|invitation.only|four live labs|4 live labs|short live classes|Guam.s first|100% completion|Python Automation|SQL and Data Basics|Ruby Fundamentals|JavaScript Fundamentals|AI Engineering with Python|Agent Workflows for Developers|Who teaches|98 distinct|98 attendees|wonderful seminar/i,
      route,
    )
    assert.doesNotMatch(publicCopy, /Public enrollment is closed|real-world use/i, route)
    if (checkout) assert.ok(!publicCopy.includes(PREOPEN_STATUS), route)
    if (route === '/courses/advanced-ai' || route === '/courses/ai-for-everyone') assert.ok(!publicCopy.includes(PYTHON_STATUS), route)
    assert.doesNotMatch(publicCopy, /\$59|\$149|\$199|\$249|\$299|\$350|\$575|\$600|\$750|\$925|\$1,500/, route)

    // The bootcamp's old plan lives on the archive page only.
    if (route !== '/programs') assert.doesNotMatch(publicCopy, /Rails APIs/i, route)
    if (route === '/programs') {
      assert.match(publicCopy, /Bootcamp Archive/i)
      assert.match(publicCopy, /Historical tuition\s*\$7,500\s*for the March 2026 cohort/)
    } else if (route === '/faq') {
      assert.match(publicCopy, /What did the March 2026 bootcamp cost\?\s*\$7,500\./)
    } else {
      assert.doesNotMatch(publicCopy, /\$7,500/, route)
    }

    for (const [courseRoute, selection, when, offer] of offers) {
      if (route !== courseRoute && route !== '/' && route !== '/courses') continue
      if (route === '/') {
        // Home gives each course one short line: status, then price.
        const card = doc.querySelector(`main a[href="${courseRoute}"]`)?.closest('article')
        const short = selection === 'python' ? `${PYTHON_OPENING} Feb 6` : when
        assert.equal(card?.querySelector('.c-when')?.textContent, `${short}\u00a0· ${offer === 'Details coming' ? 'Price coming' : offer}`)
        continue
      }
      if (route === '/courses/python-fundamentals') continue // Its date and offer lead the demo, tested below.
      assert.ok(mainText.includes(when), `${route}: missing ${when}`)
      const label = selection === 'python' ? PYTHON_OPENING : 'Opening'
      const facts = route === '/courses' ? doc.querySelector(`article a[href="${courseRoute}"]`).closest('article') : doc.querySelector('.i-facts')
      assert.equal(facts.querySelector('dt').textContent, label, courseRoute)
      assert.equal(facts.querySelector('dd b').textContent, when, courseRoute)
      if (route === '/courses') {
        const hero = selection === 'python' ? `${PYTHON_OPENING} February 6` : when
        assert.ok(doc.querySelector(`.i-doors a[href="${courseRoute}"] small`).textContent.startsWith(`${hero} ·`), courseRoute)
      }
      assert.ok(mainText.includes(offer), `${route}: missing ${offer}`)
      const href = selection === 'python' ? PYTHON_HREF : `/courses?course=${selection}#course-interest`
      assert.ok(doc.querySelector(`main a[href="${href}"]`), route)
      if (!checkout) assert.equal(doc.querySelector('main a[href*="checkout"]'), null, route)
      if (route === courseRoute) {
        assert.ok(doc.getElementById('interest'), `${route}: legacy interest anchor`)
        assert.equal(doc.querySelector('form[name="focused-courses-interest"]'), null)
        assert.ok(doc.querySelector('meta[property="og:description"]').content.includes(when))
      }
    }
    if (route === '/courses/python-fundamentals') {
      assert.doesNotMatch(publicCopy, /planned/i)
      for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
        assert.ok(doc.querySelector(selector)?.content.includes(PYTHON_STATUS), selector)
      }
      assert.doesNotMatch(publicCopy, /for\s+adults/i, 'Python is open to learners 13 or older')
      assert.ok(mainText.includes('13 short captioned videos plus a short intro from Leon'), 'Python page missing 13 short videos + intro')
      assert.ok(mainText.includes('About 3 weeks at 3 to 5 hours a week'), 'Python page missing the time estimate')
      assert.ok(mainText.includes('$229 one time'), 'Python page missing $229 one time price')
      assert.ok(mainText.includes('One written review of the finished project'), 'Python page missing written project review terms')
      assert.ok(mainText.includes('Ask an AI, then check it'), 'Python page missing closing AI part')
      assert.ok(doc.querySelector('meta[property="og:image:alt"]').content.includes('Saturday, February 6, 2027 (Guam time)'))
      assert.ok(mainText.includes('Each part teaches one idea, and stops for you to try it.'))
      assert.equal(doc.querySelector('form[name="focused-courses-interest"]'), null)
      if (!checkout) assert.equal(doc.querySelector('main a[href*="checkout"]'), null)
    }
    if (route === '/courses/ai-for-everyone') {
      assert.ok(mainText.includes('Everyday AI, Checked'), 'AI for Everyone page missing subtitle')
      assert.ok(mainText.includes('$69 per adult'), 'AI for Everyone page missing $69 per adult price')
      assert.ok(mainText.includes('One written reply to a finished check card'), 'AI for Everyone page missing written check-card review terms')
      assert.ok(mainText.includes('Eight short captioned parts with Leon on camera'), 'AI for Everyone page missing eight parts')
      assert.ok(mainText.includes('two parts a week for four weeks'), 'AI for Everyone page missing four-week pace')
      assert.ok(mainText.includes('Online, self-paced'), 'AI for Everyone page must say it is online')
      for (const use of ['Rewriting a message and checking it kept the facts', 'Explaining a confusing bill', 'Translating a notice and checking the translation']) {
        assert.ok(mainText.includes(use), `AI for Everyone page missing everyday use: ${use}`)
      }
    }
    if (route === '/courses/advanced-ai') {
      // The made-up vendor quotes to check are the only dollar amounts here.
      const own = doc.querySelector('main').cloneNode(true)
      const samples = own.querySelectorAll('[data-sample]')
      assert.equal(samples.length, 1)
      assert.match(samples[0].textContent, /Sample quotes/)
      samples[0].remove()
      assert.doesNotMatch(own.textContent, /\$\d/)
      assert.match(own.textContent, /Online, self-paced/)
      assert.ok(doc.querySelector('#computer #labs'), 'Home\'s "Check yours" must land on the computer list')
      assert.ok(doc.getElementById('computer').textContent.includes(EXPECTED_ADVANCED_AI_REQUIREMENTS))
      assert.ok(mainText.includes(EXPECTED_ADVANCED_AI_PROMISE), 'Advanced AI page missing verbatim promise')
      assert.ok(mainText.includes('comparing a folder of vendor quotes'), 'Advanced AI page missing everyday work example')
      assert.ok(mainText.includes(EXPECTED_ADVANCED_AI_REQUIREMENTS), 'Advanced AI page missing full verbatim computer and Google account requirements')
      // The check itself is written out where "Check yours" lands. The only thing to link is LM Studio's own download.
      const check = doc.querySelector('#computer .i-check')
      assert.equal(check.querySelectorAll('li').length, 4)
      assert.equal(check.querySelector('h3').textContent, 'The LM Studio check, for a Windows laptop')
      assert.match(check.textContent, /We haven’t tested Windows laptops with ARM chips yet\./)
      for (const word of ['Hardware', 'CPU', 'Compatible', 'Memory Capacity', '8 GB', 'M1 or newer', 'macOS 14 or later']) assert.ok(check.textContent.includes(word), `the LM Studio check is missing ${word}`)
      assert.deepEqual(Array.from(doc.querySelectorAll('a')).filter((a) => /LM Studio|2-minute/i.test(a.textContent || '')).map((a) => a.href), ['https://lmstudio.ai/download'])
    }
    if (route === '/courses') {
      assert.ok(mainText.includes('$229 one time'), `${route}: missing Python price`)
      assert.ok(mainText.includes('One written review of the finished project'), `${route}: missing Python review terms`)
      assert.ok(mainText.includes('$69 per adult'), `${route}: missing AI for Everyone price`)
      assert.ok(mainText.includes('One written reply to a finished check card'), `${route}: missing AI for Everyone review terms`)
    }
    assert.doesNotMatch(mainText, /has Eight|plus a short intro from Leon plus|stay by inquiry|no price shown/, `${route}: stitched-together or internal copy leaked`)
    if (['/', '/courses', '/courses/python-fundamentals'].includes(route)) {
      assert.ok(Array.from(doc.querySelectorAll('main a')).some((a) => a.textContent.trim() === PYTHON_LABEL && a.getAttribute('href') === PYTHON_HREF), route)
      assert.equal(doc.querySelector('main section a[href="/programs"]')?.closest('section') === doc.querySelector('main section'), false, route)
    }

    // Leon removed the review and "How this course is made" sections from the Python page (Jan 2, 2027).
    assert.doesNotMatch(mainText, /Then one of us reads your code|How this course is made|narrated with an AI voice|AI narrator/i, `${route}: removed Python page sections must stay out`)
  }

  const doc = new JSDOM(pages.get('/')).window.document
  const schema = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)
  assert.equal(schema.image, shareCard('home'))
  const homeText = doc.querySelector('main').textContent.replace(/\s+/g, ' ')
  assert.ok(homeText.includes('the night of February 6, 2027, the day Python Fundamentals opens.'), 'Home sky caption must use the confirmed Python date')
  assert.doesNotMatch(homeText, /plan to open Python/, 'Home must not call the Python opening planned')
  for (const name of SHARE_CARDS) assert.ok(fs.existsSync(path.join('public', 'images', 'share', `${name}.png`)), `missing share card ${name}`)
  // Posts already shared point at these two addresses.
  for (const file of ['csg-courses-social-card.png', 'csg-courses-social-card.svg']) assert.ok(fs.existsSync(path.join('public', 'images', file)), `missing ${file}`)
  assert.equal(fs.existsSync(path.join('public', 'images', 'code-school-social-card.png')), false, 'stale code-school-social-card.png should be removed')
  assert.equal(fs.existsSync(path.join('public', 'images', 'code-school-social-card.svg')), false, 'stale code-school-social-card.svg should be removed')

  const catalog = schema.hasOfferCatalog.itemListElement
  assert.deepEqual(catalog.map(({ name }) => name), [
    'Python Fundamentals',
    'AI for Everyone',
    'Advanced AI',
  ])
  assert.equal(catalog[0].url, 'https://codeschoolofguam.com/courses/python-fundamentals')
  assert.ok(catalog[0].description.includes(PYTHON_STATUS), 'JSON-LD Python missing confirmed date')
  assert.ok(catalog[0].description.includes('$229 one time'), 'JSON-LD Python missing $229 price')
  assert.ok(catalog[0].description.includes('One written review of the finished project'), 'JSON-LD Python missing review terms')
  assert.ok(catalog[0].description.includes('Ask an AI, then check it'), 'JSON-LD Python missing closing AI part')

  assert.equal(catalog[1].url, 'https://codeschoolofguam.com/courses/ai-for-everyone')
  assert.ok(catalog[1].description.includes('AI for Everyone: "Everyday AI, Checked"'), 'JSON-LD AI for Everyone missing subtitle')
  assert.ok(catalog[1].description.includes('Coming soon.'), 'JSON-LD AI for Everyone missing opening status')
  assert.ok(catalog[1].description.includes('$69 per adult'), 'JSON-LD AI for Everyone missing $69 price')
  assert.ok(catalog[1].description.includes('One written reply to a finished check card'), 'JSON-LD AI for Everyone missing review terms')

  assert.equal(catalog[2].url, 'https://codeschoolofguam.com/courses/advanced-ai')
  assert.ok(catalog[2].description.includes('Coming soon.'), 'JSON-LD Advanced AI missing opening status')
  assert.ok(catalog[2].description.includes('Details coming'), 'JSON-LD Advanced AI missing Details coming')
  assert.ok(catalog[2].description.includes(EXPECTED_ADVANCED_AI_PROMISE), 'JSON-LD Advanced AI missing verbatim promise')
  assert.doesNotMatch(catalog[2].description, /\$\d/, 'JSON-LD Advanced AI must not include a price')

  assert.equal(schema.address.addressRegion, 'GU')
  assert.equal(schema.telephone, '+1-671-483-0219')
  assert.equal(schema.areaServed, 'Guam')
})

test('Python and the FAQ explain who can enroll and who signs up and pays', () => {
  for (const [route, question] of [
    ['/courses/python-fundamentals', 'Is there an age requirement?'],
    ['/faq', 'Can I enroll in Python Fundamentals now?'],
  ]) {
    const doc = new JSDOM(pages.get(route)).window.document
    const summary = Array.from(doc.querySelectorAll('main summary')).find((item) => item.textContent === question)
    const answer = summary?.closest('details').querySelector('p')?.textContent ?? ''
    assert.ok(answer.includes(AGE_ON_SITE), route)
    assert.ok(answer.includes(PYTHON_OPENING_WEEK), route)
    if (!checkout) assert.ok(answer.includes('join the interest list with their own email address'), route)
    if (route === '/faq') assert.ok(answer.startsWith(PYTHON_STATUS), route)
  }
})

test('Hafa Class naming is consistent and header nav matches the approved menu', () => {
  for (const [route, html] of pages) assert.doesNotMatch(html, /CSG Learning Hub/, route)
  for (const route of ['/courses/python-fundamentals', '/courses/ai-for-everyone', '/faq', '/privacy']) assert.match(pages.get(route), /Hafa Class \(formerly CSG Learn\)/, route)
  const homeDoc = new JSDOM(pages.get('/')).window.document
  const headerLinks = Array.from(homeDoc.querySelectorAll('header nav[aria-label="Main navigation"] a')).map((a) => a.textContent.trim())
  assert.deepEqual(headerLinks, ['Courses', 'Student work', 'For teams', 'About', 'Student login'])
  assert.equal(homeDoc.querySelector('header a[href="https://learn.codeschoolofguam.com/"]')?.textContent.trim(), 'Student login')
  assert.equal(homeDoc.querySelector('header a[href="/courses#course-interest"]')?.textContent.trim(), 'Join the course list')
  assert.ok(homeDoc.querySelector('footer a[href="https://learn.codeschoolofguam.com/"]'), 'missing Hafa Class link in footer')
})

test('/faq emits FAQPage structured data and /flappy-bird has clean single-chrome layout', () => {
  const faqDoc = new JSDOM(pages.get('/faq')).window.document
  const scripts = Array.from(faqDoc.querySelectorAll('script[type="application/ld+json"]')).map((el) => JSON.parse(el.textContent))
  const faqSchema = scripts.find((entry) => entry['@type'] === 'FAQPage')
  assert.ok(faqSchema, 'missing FAQPage JSON-LD on /faq')
  assert.ok(Array.isArray(faqSchema.mainEntity) && faqSchema.mainEntity.length === 13)

  const faqByQuestion = new Map(faqSchema.mainEntity.map((item) => [item.name, item.acceptedAnswer.text]))
  assert.match(faqByQuestion.get('How can I get updates about the AI courses?'), /Coming soon/)
  for (const course of ['ai-for-everyone', 'advanced-ai']) {
    assert.ok(faqDoc.querySelector(`details a[href="/courses?course=${course}#course-interest"]`))
  }
  const enrollment = faqByQuestion.get('Can I enroll in Python Fundamentals now?')
  assert.ok(enrollment.startsWith(PYTHON_STATUS))
  assert.ok(enrollment.includes(AGE_ON_SITE))
  if (!checkout) assert.ok(enrollment.includes('join the interest list with their own email address'))
  assert.match(faqByQuestion.get('What is the attendance policy?') || '', /policy for missed live sessions, in the written terms/)

  // The FAQ leaves these to the course pages, so they have to be there, in full.
  const main = (route) => new JSDOM(pages.get(route)).window.document.querySelector('main').textContent.replace(/\s+/g, ' ')
  for (const [route, facts] of [
    ['/courses/python-fundamentals', [PYTHON_STATUS, '$229 one time', 'One written review of the finished project', '13 short captioned videos plus a short intro from Leon', 'You don’t need a Mac.', 'Is there an age requirement?']],
    ['/courses/ai-for-everyone', ['Coming soon', '$69 per adult', 'One written reply to a finished check card', 'Eight short captioned parts with Leon on camera', 'two parts a week for four weeks', 'Ask us about versions for teachers and senior centers', 'Can my child take it?']],
    ['/courses/advanced-ai', ['Coming soon', 'Details coming', EXPECTED_ADVANCED_AI_PROMISE, EXPECTED_ADVANCED_AI_REQUIREMENTS, 'comparing a folder of vendor quotes']],
  ]) for (const fact of facts) assert.ok(main(route).includes(fact), `${route} is missing: ${fact}`)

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

test('/curriculum and /internship permanently redirect to where their content went', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join('.next', 'routes-manifest.json'), 'utf8'))
  for (const [source, wanted] of [['/curriculum', /Connect the full stack.*Finish and present a capstone/s], ['/internship', /How does the internship work\?/]]) {
    const redirect = manifest.redirects.find((entry) => entry.source === source)
    assert.equal(redirect?.statusCode, 301, source)
    const destination = new URL(redirect.destination, 'https://codeschoolofguam.com')
    const section = new JSDOM(pages.get(destination.pathname)).window.document.getElementById(destination.hash.slice(1))
    assert.ok(section, `${source}: missing anchor ${redirect.destination}`)
    assert.match(section.textContent, wanted)
  }
})

test('no preview route, noindex or preview wording ships, and the sitemap lists exactly the pages people should find', () => {
  assert.equal(fs.readdirSync('app').some((name) => /directions/.test(name)), false)
  for (const [route, html] of pages) {
    const doc = new JSDOM(html).window.document
    assert.doesNotMatch(doc.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '', /noindex/, route)
    assert.doesNotMatch(html, /_directions|\/directions\/|%5Fdirections/, route)
  }
  const sitemap = fs.readFileSync(path.join('.next', 'server', 'app', 'sitemap.xml.body'), 'utf8')
  const listed = [...sitemap.matchAll(/<loc>https:\/\/codeschoolofguam\.com([^<]*)<\/loc>/g)].map((match) => match[1] || '/').sort()
  assert.deepEqual(listed, [...routes].sort())
})

test('each interest form is introduced by a heading that names its offer', () => {
  const expectations = [
    ['/courses', 'focused-courses-interest', /Get course updates/i],
    ['/interest', 'next-cohort-interest', /future bootcamp/i],
    ['/for-teams', 'partner-inquiry', /Tell us what your team needs/i],
  ]
  for (const [route, formName, heading] of expectations) {
    const doc = new JSDOM(pages.get(route)).window.document
    const form = doc.querySelector(`form[name="${formName}"]`)
    assert.ok(form, `${route}: missing ${formName}`)
    let card = form.parentElement
    while (card && !card.querySelector('h1, h2, h3')) card = card.parentElement
    assert.ok(card, `${route}: no heading near ${formName}`)
    assert.match(card.querySelector('h1, h2, h3').textContent, heading)
  }
})

test('Advanced AI says how it runs in the same words on /courses and on its own page', () => {
  const facts = (route) => Array.from(new JSDOM(pages.get(route)).window.document.querySelectorAll('main dl > div'), (row) => [row.querySelector('dt').textContent, (row.querySelector('dd b') ?? row.querySelector('dd')).textContent])
  assert.deepEqual(facts('/courses').filter(([label]) => label === 'Format').at(-1), ['Format', 'Online, self-paced'])
  assert.deepEqual(facts('/courses/advanced-ai').find(([label]) => label === 'How it runs'), ['How it runs', 'Online, self-paced'])
})

test('the /courses page puts the three courses first, each with its opening status, price and a way onto the list', () => {
  const doc = new JSDOM(pages.get('/courses')).window.document
  const hero = doc.querySelector('main section')
  assert.deepEqual(Array.from(hero.querySelectorAll('a')).map((a) => a.getAttribute('href')), ['/courses/python-fundamentals', '/courses/ai-for-everyone', '/courses/advanced-ai'])
  const cta = Array.from(doc.querySelectorAll('main a')).find((a) => a.getAttribute('href') === PYTHON_HREF)
  assert.ok(cta, 'missing course-updates link')
  assert.equal(cta.textContent, PYTHON_LABEL)
  assert.doesNotMatch(cta.className + ' ' + cta.parentElement.className, /(^|\s)hidden(\s|$)/)
  assert.ok(doc.getElementById('course-interest').textContent.includes(PYTHON_ENROLLMENT))
  const intro = doc.getElementById('course-interest')
  assert.ok(intro.textContent.includes(PYTHON_OPENING_WEEK))
  // Opening-week line (Feb 6–15, 2027): remove after Feb 15.
  const compareHead = doc.querySelector('.i-compare').previousElementSibling
  assert.equal(compareHead.textContent.includes(PYTHON_OPENING_WEEK), Boolean(checkout), 'open sign-up links in the comparison need the opening-week line above them')
  assert.ok(intro.textContent.includes('Joining the list doesn’t hold a seat.'))
  assert.equal(intro.querySelector('.d-btn')?.getAttribute('href') ?? null, checkout)
  const helper = doc.querySelector('fieldset legend + p#signup-age')
  assert.match(helper.previousElementSibling.textContent, /^Who is this for\?/)
  assert.equal(helper.textContent, "If you're under 18, a parent or guardian must join the interest list for you using their own email address. Python Fundamentals is for anyone 13 or older.")
  assert.equal(helper.nextElementSibling.querySelector('label').textContent, 'Myself (18 or older)')
  // A plain link to the list ticks nothing. A link that names a course ticks that one.
  assert.deepEqual(Array.from(doc.querySelectorAll('#course-interest input[type="checkbox"][checked]')).map((box) => box.value), [])
})

test('the homepage opens on real code, keeps reviewed claims and real media, and has no testimonials', () => {
  const doc = new JSDOM(pages.get('/')).window.document
  const main = doc.querySelector('main')
  const text = main.textContent

  const hero = main.querySelector('section.d-hero')
  assert.ok(hero, 'missing .d-hero section')
  assert.equal(hero.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(), 'Where Guam learns to code.')
  assert.match(hero.textContent, /Python and AI courses made on Guam\./)
  assert.equal(hero.querySelector('.d-lead a.d-btn[href="/courses"]')?.textContent, 'See courses')
  // The whole program and its Run button are there before any JavaScript.
  const program = hero.querySelector('.d-prog').textContent
  for (const line of ['from guam import stars, draw', 'hours = ', 'for star in stars:', 'draw(star, hours)']) assert.ok(program.includes(line), `hero program missing: ${line}`)
  assert.equal(hero.querySelector('.d-go button[type="submit"]')?.textContent.trim(), 'Run')
  assert.ok(main.querySelector('a[href="/courses#course-interest"]'), 'missing Join the course list')

  const pyText = new JSDOM(pages.get('/courses/python-fundamentals')).window.document.querySelector('main').textContent
  assert.match(pyText, /Write your first useful Python program\./)

  const about = fs.readFileSync(path.join('data/knowledge/about.md'), 'utf8')
  assert.match(about, /Audreana Crane is a CSG graduate who teaches introductory coding at Father Dueñas Memorial School/)
  const aboutText = new JSDOM(pages.get('/about')).window.document.querySelector('main').textContent
  assert.match(aboutText, /Audreana now introduces students at Father Dueñas Memorial School to coding\./)

  assert.match(text, /Eleven people started our first two classes\. All eleven finished\./)
  assert.match(text, /Guam engineers teach our new courses/)
  assert.doesNotMatch(text, /100%/)
  assert.equal(main.querySelector('#stories, blockquote:not([data-sample] blockquote), .home-qcard'), null)
  assert.doesNotMatch(text, /Concept|Motion on|Notes on|mockup/i)
  assert.match(text, /The bootcamps have closed/)

  for (const img of main.querySelectorAll('img')) assert.ok(img.hasAttribute('alt'), `image without alt: ${img.getAttribute('src')}`)
  // Links to the old Home's sections still land somewhere right: five here, two on the page that has the answer now.
  for (const id of ['courses', 'work', 'teaching', 'partners', 'start']) assert.ok(main.querySelector(`#${id}`), `missing #${id}`)
  const moved = Array.from(main.querySelectorAll('script')).map((script) => script.textContent).find((code) => code.includes('#home-faq'))
  assert.match(moved, /"#path":"\/courses\/python-fundamentals#course-map","#home-faq":"\/faq"/)
  assert.match(new JSDOM(pages.get('/courses/python-fundamentals')).window.document.getElementById('course-map').textContent, /Four steps/)
  for (const file of ['worker.js', 'micropython.mjs', 'micropython.wasm', 'guam.py', 'stars.txt', 'first.bin', 'LICENSES.txt']) assert.ok(fs.existsSync(path.join('public', 'python', file)), `missing public/python/${file}`)
})

test('every course page has something to try near the top and ends by offering the list', () => {
  for (const [route, thing] of [['/courses/python-fundamentals', '.t-report'], ['/courses/ai-for-everyone', '.t-notice'], ['/courses/advanced-ai', '.t-quotes']]) {
    const doc = new JSDOM(pages.get(route)).window.document
    const sections = doc.querySelectorAll('main > div > section')
    assert.ok(sections[0].querySelector(thing), `${route}: nothing to try in the first section`)
    const closing = sections[sections.length - 1]
    assert.equal(closing.id, 'interest', route)
    const status = route === '/courses/python-fundamentals' ? PYTHON_STATUS : 'Enrollment isn’t open yet.'
    assert.ok(closing.querySelector('p').textContent.startsWith(status), route)
    if (checkout && route === '/courses/python-fundamentals') {
      assert.equal(closing.querySelector('a').getAttribute('href'), checkout)
      continue
    }
    assert.match(closing.textContent, /(It|Joining the list) doesn’t hold a seat\./, route)
    assert.ok(closing.querySelector('a[href^="/courses?course="]'), route)
  }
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
    'We quote each one after we hear from you',
    'about 8 to 15 people',
  ]) {
    assert.ok(teamsText.includes(proof), `/for-teams missing verified proof: ${proof}`)
  }
  assert.doesNotMatch(teamsText, /sponsored seats|1–2 business days|direct introductions/i)
  for (const img of teamsMain.querySelectorAll('img')) {
    assert.doesNotMatch(img.getAttribute('src') || '', /fd|father-duenas/i)
    assert.doesNotMatch(img.getAttribute('alt') || '', /father dueñas|fd students/i)
  }

  // First names only, and only the two graduates already named on the site.
  const aboutText = new JSDOM(pages.get('/about')).window.document.querySelector('main').textContent
  for (const proof of ['Alanna', 'DMR', 'Audreana', 'Father Dueñas', 'Shimizu Technology']) assert.ok(aboutText.includes(proof), `/about missing verified proof: ${proof}`)
  for (const [route, html] of pages) assert.doesNotMatch(new JSDOM(html).window.document.querySelector('main').textContent, /Audreana Crane|Alanna Cruz/, route)

  const projectsDoc = new JSDOM(pages.get('/projects')).window.document
  const projectsMain = projectsDoc.querySelector('main')
  const projectsText = projectsMain.textContent
  const projectLinks = Array.from(projectsMain.querySelectorAll('a')).map((a) => a.getAttribute('href'))
  for (const [name, href] of [
    ['BlueStar', 'https://www.youtube.com/watch?v=bWuS_YuiRzI&t=2223s'],
    ['Shared Shores GU', 'https://www.youtube.com/watch?v=bWuS_YuiRzI&t=3627s'],
    ['Indecisive', 'https://www.youtube.com/watch?v=MNzZeL33jiw&t=739s'],
    ['The Weekly Dish', 'https://www.youtube.com/watch?v=MNzZeL33jiw&t=2850s'],
  ]) {
    assert.ok(projectsText.includes(name), `/projects missing capstone ${name}`)
    assert.ok(projectLinks.includes(href), `/projects missing timestamp link ${href}`)
  }

  assert.match(projectsText, /Micronesian wayfinding/)
  assert.match(projectsText, /Eleven people started our two bootcamps in 2025, and all eleven finished/)

  const pyDoc = new JSDOM(pages.get('/courses/python-fundamentals')).window.document
  const hafaLink = Array.from(pyDoc.querySelectorAll('a')).find((a) => /Open in Hafa Code/i.test(a.textContent || ''))
  assert.ok(hafaLink, '/courses/python-fundamentals missing Open in Hafa Code link')
  const href = hafaLink.getAttribute('href') || ''
  assert.match(href, /^https:\/\/code\.shimizu-technology\.com\/\?lang=python#/)
  const hashParams = new URLSearchParams(href.split('#')[1])
  assert.equal(hashParams.get('starter'), 'csg-site-expense-report')
  const decoded = JSON.parse(Buffer.from(hashParams.get('project'), 'base64url').toString('utf8'))
  assert.equal(decoded.kind, 'python')
  assert.equal(decoded.entryPath, 'expense_report.py')
  assert.match(decoded.files[0].content, /^costs = \{/)
  assert.ok(decoded.files[0].content.includes('print(f"Left: ${left}")'))
})

test('no page downloads Python or an editor until someone uses it', () => {
  const chunksDir = path.join('.next', 'static', 'chunks')
  for (const [route, html] of pages) {
    assert.doesNotMatch(html, /micropython\.(mjs|wasm)|pyodide/i, route)
    for (const [, name] of html.matchAll(/\/_next\/static\/chunks\/([^"?\\]+\.js)/g)) {
      assert.doesNotMatch(fs.readFileSync(path.join(chunksDir, decodeURIComponent(name)), 'utf8'), /cm-gutterElement|loadMicroPython|loadPyodide/, `${route}: ${name}`)
    }
  }
})

test('every date and price on the site is written in one place: lib/course-launch.ts', () => {
  const launch = fs.readFileSync(path.join('lib', 'course-launch.ts'), 'utf8')
  const dates = [...new Set([...launch.matchAll(/(January|February|March|April|May|June) (\d{1,2}), (20\d\d)/g)].map((match) => match[0]))]
  assert.deepEqual(dates, ['February 6, 2027'])
  const typed = new RegExp([
    ...dates.flatMap((date) => { const [month, day] = date.split(/[ ,]+/); return [`${month} ${day}\\b`, `\\b${month.slice(0, 3)} ${day}\\b`] }),
    ...[...launch.matchAll(/\$(\d+)/g)].map((match) => `\\$${match[1]}\\b`),
  ].join('|'))
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]))
  for (const file of ['app', 'components', 'lib', 'data'].flatMap(walk)) {
    if (!/\.(tsx?|css)$/.test(file) || /course-launch|knowledge/.test(file)) continue
    const code = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')
    assert.doesNotMatch(code, typed, `${file}: type dates and prices in lib/course-launch.ts, not here`)
  }
  // the cards are pictures, so check what they are drawn from
  const cards = fs.readFileSync('scripts/make-share-cards.mjs', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  assert.ok(cards.includes('python.opening'), 'Python share card missing its confirmed opening')
  assert.doesNotMatch(cards.replace('python.opening', ''), /\$\d|\b(January|February|March|April|Saturday)\b|\b(opening|openingDate|price|offer)\b/, 'share cards omit tentative dates, hardcoded dates and prices')
})

test('Home’s course tiles lead with the name, and identify Python before its sign-up date', () => {
  const doc = new JSDOM(pages.get('/')).window.document
  const section = doc.querySelector('#courses')
  const tiles = [...section.querySelectorAll('article')]
  assert.equal(tiles.length, 3)
  const text = section.textContent
  assert.ok(text.includes(PYTHON_ENROLLMENT))
  assert.ok(text.includes(PYTHON_OPENING_WEEK))
  assert.ok(text.indexOf(PYTHON_ENROLLMENT) < text.indexOf(tiles[0].textContent))
  for (const tile of tiles) {
    const parts = [...tile.querySelectorAll('h3, .c-when, .c-in, .c-look')].map((el) => el.classList[0] ?? el.localName)
    assert.deepEqual(parts, ['h3', 'c-when', 'c-in', 'c-look'])
  }
  assert.match(tiles[2].textContent, /Price coming.*Needs a Windows laptop or an M1 or newer Mac\..*Sample vendor quote/)
})

test('Python puts its status, price and signup button between the headline and the runnable demo', () => {
  const doc = new JSDOM(pages.get('/courses/python-fundamentals')).window.document
  const hero = doc.querySelector('.i-py')
  const status = hero.querySelector('.i-signup')
  const price = hero.querySelector('.i-offer')
  const button = hero.querySelector('a.d-btn')
  assert.equal(status.textContent, PYTHON_STATUS)
  assert.equal(price.textContent, '$229 one time · One written review of the finished project')
  assert.equal(button.textContent, PYTHON_LABEL)
  assert.equal(button.getAttribute('href'), PYTHON_HREF)
  const note = hero.querySelector('.i-enroll + p')
  assert.equal(note.textContent, PYTHON_OPENING_WEEK)
  assert.ok(doc.querySelector('#interest p').textContent.includes(PYTHON_OPENING_WEEK))
  const order = [hero.querySelector('h1'), status, price, button, note, hero.querySelector('form.t-report')]
  for (const [i, node] of order.entries()) {
    if (i) assert.ok(order[i - 1].compareDocumentPosition(node) & node.DOCUMENT_POSITION_FOLLOWING)
  }
  assert.doesNotMatch(doc.querySelector('.i-facts').textContent, /February 6|\$229/)
})

test('each AI course page puts its updates link right under its price', () => {
  for (const [route, course] of [['ai-for-everyone', 'ai-for-everyone'], ['advanced-ai', 'advanced-ai']]) {
    const facts = new JSDOM(pages.get(`/courses/${route}`)).window.document.querySelectorAll('.i-facts > div')
    const price = [...facts].find((fact) => fact.querySelector('dt').textContent === 'Price')
    assert.equal(price.querySelector('a')?.getAttribute('href'), `/courses?course=${course}#course-interest`, route)
  }
})

test('Home’s vendor sample never shows the answer to the Advanced AI exercise', () => {
  const home = new JSDOM(pages.get('/')).window.document
  const exercise = new JSDOM(pages.get('/courses/advanced-ai')).window.document.querySelector('.t-quotes').textContent
  const [quoted, read] = [...home.querySelectorAll('.c-look-adv b, .c-look-adv s')].map((el) => el.textContent)
  assert.match(quoted, /^\$\d,\d{3}$/)
  assert.notEqual(quoted, read)
  for (const amount of [quoted, read, '$1,810']) assert.ok(!exercise.includes(amount), amount)
  assert.doesNotMatch(home.querySelector('main').textContent, /\$1,810|\$1,180/)
  // The notice and its plain version mark the same two facts.
  const marks = (part) => [...home.querySelectorAll(`${part} mark`)].map((el) => el.textContent.replace(/\u00a0/g, ' ')).sort()
  assert.deepEqual(marks('.c-notice'), ['$12', 'March 14'])
  assert.deepEqual(marks('.c-plain'), marks('.c-notice'))
})

test('the approved wording on the course pages is word for word', () => {
  const text = (route) => new JSDOM(pages.get(route)).window.document.querySelector('main').textContent
  assert.ok(text('/courses/python-fundamentals').includes('After you submit your project, the closing part has you ask a free AI chatbot to change a small practice program, test what it gave you, fix it, and explain how it works.'))
  const outside = 'Yes, if you live in the United States or its territories, the Federated States of Micronesia, Palau or the Marshall Islands.'
  for (const route of ['/courses/python-fundamentals', '/courses/ai-for-everyone', '/courses/advanced-ai']) assert.ok(text(route).includes(outside), route)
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
    "Our website interest lists are for adults, including parents, guardians, and educators. Python Fundamentals is for anyone 13 or older; if you're under 18, a parent or guardian must join the interest list for you using their own email address.",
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

  const about = fs.readFileSync(path.join('data', 'knowledge', 'about.md'), 'utf8')
  assert.ok(about.includes(PYTHON_AGE))
  assert.ok(about.includes(PREOPEN_STATUS))
  const requiredLiterals = [
    PYTHON_AGE,
    PREOPEN_STATUS,
    'Saturday, February 6, 2027 (Guam time)',
    'Each part teaches one idea, and stops for you to try it.',
    "The recorded Python lessons are narrated with an AI voice (Leon's short intro is in his real voice).",
    '$229',
    'one written review of the finished project',
    '13 short captioned videos plus a short intro from Leon',
    'Ask an AI, then check it',
    'AI for Everyone: "Everyday AI, Checked"',
    '$69',
    'one written reply to a finished check card',
    'eight short captioned parts with Leon on camera',
    'two parts a week for four weeks',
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
    for (const title of ['AI for Everyone', 'Advanced AI']) {
      const offer = text.split('\n').find(line => line.includes(title) && line.includes('Updates:'))
      assert.match(offer, /Coming soon\. No opening date yet\. Join the email list for updates\./, label)
      assert.doesNotMatch(offer, /2027|planned opening/i, label)
    }
    assert.doesNotMatch(text, /Public enrollment is closed|real-world use/i)
    for (const literal of requiredLiterals) {
      assert.ok(text.includes(literal), `${label}: missing literal "${literal}"`)
    }
    assert.doesNotMatch(text, /\$59|March 27|Mar 27|12 short|six captioned|three weeks|meeting notes|stay by inquiry|no price shown/i, `${label}: stale or stitched copy found`)
    assert.doesNotMatch(text, /has Eight|plus a short intro from Leon plus/, `${label}: stitched copy found`)
  }
})
