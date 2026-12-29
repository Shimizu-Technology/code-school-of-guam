import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { UnifiedInquiryForm, type InquiryMode } from '../components/unified-inquiry-form'
import { readFileSync } from 'node:fs'

let mockSearch = ''
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearch),
}))

afterEach(() => { cleanup(); mockSearch = ''; vi.unstubAllGlobals(); vi.useRealTimers() })

function fillRequiredFields(form: HTMLFormElement) {
  const nameInput = form.querySelector<HTMLInputElement>('[name="name"]')
  if (nameInput) fireEvent.change(nameInput, { target: { value: 'Test Learner' } })
  fireEvent.change(form.querySelector('[name="email"]')!, { target: { value: 'learner@example.invalid' } })
  const firstRadio = form.querySelector<HTMLInputElement>('input[type="radio"][required]')
  if (firstRadio) fireEvent.click(firstRadio)
  const discovery = new DOMParser().parseFromString(readFileSync('public/__forms.html', 'utf8'), 'text/html').querySelector(`form[name="${form.name}"]`)!
  for (const select of form.querySelectorAll<HTMLSelectElement>('select[required]')) {
    const value = Array.from(select.options).find((option) => option.value && !option.disabled)!.value
    const discovered = discovery.querySelector<HTMLSelectElement>(`select[name="${select.name}"]`)!
    expect(Array.from(discovered.options).map((option) => option.value)).toContain(value)
    fireEvent.change(select, { target: { value } })
  }
  for (const textarea of form.querySelectorAll<HTMLTextAreaElement>('textarea[required]')) {
    fireEvent.change(textarea, { target: { value: 'Learn to build a useful project.' } })
  }
  fireEvent.click(form.querySelector('[name="update_consent"]')!)
  expect(form.checkValidity()).toBe(true)
}

test('Netlify still discovers every form name, including the older Python list, with consent required', () => {
  const page = new DOMParser().parseFromString(readFileSync('public/__forms.html', 'utf8'), 'text/html')
  const names = (form: string) => Array.from(new Set(Array.from(page.querySelectorAll(`form[name="${form}"] [name]`)).map((input) => input.getAttribute('name')))).sort()
  expect(Array.from(page.forms).map((form) => form.getAttribute('name')).sort()).toEqual(['focused-courses-interest', 'next-cohort-interest', 'partner-inquiry', 'python-fundamentals-interest'])
  expect(names('python-fundamentals-interest')).toEqual(['bot-field', 'email', 'experience_level', 'form-name', 'goal', 'name', 'update_consent'])
  for (const form of page.forms) {
    expect(form.hasAttribute('data-netlify') || form.hasAttribute('netlify'), form.name).toBe(true)
    expect(form.querySelector('[name="update_consent"]'), form.name).not.toBeNull()
    expect(form.querySelector('[name="bot-field"]'), form.name).not.toBeNull()
  }
})

const unifiedModes: readonly [InquiryMode, string, string, string[]][] = [
  ['course', 'focused-courses-interest', 'Course interest list', ['audience_role', 'email', 'update_consent']],
  ['bootcamp', 'next-cohort-interest', 'Full bootcamp updates list', ['email', 'name', 'update_consent']],
  ['partner', 'partner-inquiry', 'Team and school workshop inquiry form', ['email', 'name', 'update_consent']],
]

for (const [mode, formName, ariaLabel, expectedRequired] of unifiedModes) {
  test(`UnifiedInquiryForm (${mode}) matches Netlify __forms.html, requires approved fields, moves focus on success, and uses 16px + h-12 selects`, async () => {
    const request = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', request)
    const { container } = render(<UnifiedInquiryForm defaultMode={mode} />)
    const form = screen.getByRole('form', { name: ariaLabel }) as HTMLFormElement
    expect(form.getAttribute('name')).toBe(formName)
    const protectedRegion = form.closest('.ph-no-capture.ph-no-record')
    expect(protectedRegion).not.toBeNull()
    expect(protectedRegion?.contains(screen.getByRole('group', { name: 'Choose inquiry topic' }))).toBe(true)

    const discovery = new DOMParser().parseFromString(readFileSync('public/__forms.html', 'utf8'), 'text/html').querySelector(`form[name="${formName}"]`)!
    const names = (el: Element) => Array.from(new Set(Array.from(el.querySelectorAll('[name]')).map((input) => input.getAttribute('name')))).sort()
    expect(names(form)).toEqual(names(discovery))

    const requiredNames = Array.from(new Set(Array.from(form.querySelectorAll('[required]')).map((el) => el.getAttribute('name')))).sort()
    expect(requiredNames).toEqual(expectedRequired)

    const fields = form.querySelectorAll<HTMLElement>('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([name="bot-field"]), select, textarea')
    for (const field of fields) {
      expect(field.className, field.getAttribute('name')!).toContain('text-base')
      expect(field.className).not.toMatch(/\btext-sm\b/)
    }
    for (const select of form.querySelectorAll<HTMLSelectElement>('select')) {
      expect(select.className).toContain('h-12')
      expect(select.className).toContain('text-base')
    }
    const consent = form.querySelector<HTMLInputElement>('[name="update_consent"]')!
    expect(consent.checked).toBe(false)
    expect(consent.className).toContain('shrink-0')
    expect(consent.className).toContain('h-5')
    expect(consent.className).toContain('w-5')

    if (mode === 'course') {
      // Deliberate audience choice: no radio preselected initially.
      expect(Array.from(form.querySelectorAll<HTMLInputElement>('input[name="audience_role"]')).some((r) => r.checked)).toBe(false)
      fireEvent.click(screen.getByLabelText('Myself (18 or older)'))
      // Nor is a course picked for them.
      expect(form.querySelectorAll('fieldset input[type="checkbox"]:checked')).toHaveLength(0)
      fireEvent.click(screen.getByLabelText('Python Fundamentals'))
    } else {
      fireEvent.change(form.querySelector('[name="name"]')!, { target: { value: 'Guam Learner' } })
    }
    fireEvent.change(form.querySelector('[name="email"]')!, { target: { value: 'Learner@Example.Invalid' } })
    fireEvent.click(form.querySelector('[name="update_consent"]')!)
    expect(form.checkValidity()).toBe(true)
    fireEvent.submit(form)
    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy())
    expect(document.activeElement?.tagName).toBe('H3')
    expect(screen.getByRole('status').closest('.ph-no-capture.ph-no-record')).toBe(protectedRegion)
    const [, options] = request.mock.calls[0] as [string, RequestInit]
    const body = new URLSearchParams(String(options.body))
    expect(body.get('form-name')).toBe(formName)
    if (mode === 'course') {
      expect([...body.keys()].sort()).toEqual(['ai_audience', 'audience_role', 'bot-field', 'consent_timestamp', 'courses', 'email', 'form-name', 'update_consent'])
      expect(body.get('email')).toBe('learner@example.invalid')
      expect(body.get('courses')).toBe('Python Fundamentals')
      expect(body.get('audience_role')).toBe('Myself (18 or older)')
      expect(body.get('consent_timestamp')).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    }
    expect(container.querySelector('form')).toBeNull()
  })
}

test('UnifiedInquiryForm supports AI for Everyone audience select, accessible course error focus, and query sync reset', async () => {
  const request = vi.fn().mockResolvedValue({ ok: true })
  vi.stubGlobal('fetch', request)
  mockSearch = 'course=advanced-ai'
  const { container, rerender } = render(<UnifiedInquiryForm defaultMode="course" readQueryCourse />)
  expect((screen.getByLabelText('Advanced AI') as HTMLInputElement).checked).toBe(true)
  expect((screen.getByLabelText('Python Fundamentals') as HTMLInputElement).checked).toBe(false)

  // Removing ?course= resets back to nothing picked.
  mockSearch = ''
  rerender(<UnifiedInquiryForm defaultMode="course" readQueryCourse />)
  for (const course of ['Python Fundamentals', 'AI for Everyone', 'Advanced AI']) {
    expect((screen.getByLabelText(course) as HTMLInputElement).checked).toBe(false)
  }

  // Selecting AI for Everyone reveals the audience select.
  fireEvent.click(screen.getByLabelText('AI for Everyone'))
  const form = container.querySelector('form')!
  const aiSelect = form.querySelector<HTMLSelectElement>('select[name="ai_audience"]')!
  expect(aiSelect).toBeTruthy()
  fireEvent.change(aiSelect, { target: { value: 'For teachers' } })

  // Having no course checked blocks submit, links error with aria-describedby, and moves focus to the first checkbox.
  fireEvent.click(screen.getByLabelText('AI for Everyone'))
  fireEvent.click(screen.getByLabelText('Myself (18 or older)'))
  fireEvent.change(form.querySelector('[name="email"]')!, { target: { value: 'maria@example.invalid' } })
  fireEvent.click(form.querySelector('[name="update_consent"]')!)
  fireEvent.submit(form)
  const alert = screen.getByRole('alert')
  expect(alert.id).toBe('course-selection-error')
  expect(alert.textContent).toContain('Please choose at least one course.')
  expect(document.activeElement).toBe(screen.getByLabelText('Python Fundamentals'))
  expect(screen.getByLabelText('Python Fundamentals').getAttribute('aria-describedby')).toBe('course-selection-error')
  expect(request).not.toHaveBeenCalled()

  // Checking AI for Everyone and Advanced AI submits both cleanly.
  fireEvent.click(screen.getByLabelText('AI for Everyone'))
  fireEvent.click(screen.getByLabelText('Advanced AI'))
  fireEvent.submit(form)
  await waitFor(() => expect(screen.getByRole('status')).toBeTruthy())
  const [, options] = request.mock.calls[0] as [string, RequestInit]
  const body = new URLSearchParams(String(options.body))
  expect(body.get('courses')).toBe('AI for Everyone, Advanced AI')
})

test('UnifiedInquiryForm preserves typed Name and Email when switching chips, and resets consent', () => {
  const { container } = render(<UnifiedInquiryForm defaultMode="course" />)
  const nameInput = () => container.querySelector<HTMLInputElement>('input[name="name"]')!
  const emailInput = () => container.querySelector<HTMLInputElement>('input[name="email"]')!
  const consentBox = () => container.querySelector<HTMLInputElement>('input[name="update_consent"]')!

  expect(nameInput()).toBeNull()
  fireEvent.change(emailInput(), { target: { value: 'maria@example.invalid' } })
  fireEvent.click(consentBox())
  expect(consentBox().checked).toBe(true)

  fireEvent.click(screen.getByRole('button', { name: 'School or team workshop' }))
  expect(screen.getByRole('form', { name: 'Team and school workshop inquiry form' }).getAttribute('name')).toBe('partner-inquiry')
  expect(nameInput().value).toBe('')
  fireEvent.change(nameInput(), { target: { value: 'Maria Santos' } })
  expect(emailInput().value).toBe('maria@example.invalid')
  expect(consentBox().checked).toBe(false)

  fireEvent.click(consentBox())
  expect(consentBox().checked).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Full bootcamp' }))
  expect(screen.getByRole('form', { name: 'Full bootcamp updates list' }).getAttribute('name')).toBe('next-cohort-interest')
  expect(nameInput().value).toBe('Maria Santos')
  expect(emailInput().value).toBe('maria@example.invalid')
  expect(consentBox().checked).toBe(false)
})

test('optional answers survive a look at another topic', () => {
  const { container } = render(<UnifiedInquiryForm defaultMode="partner" />)
  const field = <T extends HTMLElement>(name: string) => container.querySelector<T & { value: string }>(`[name="${name}"]:not([type="hidden"])`)!
  fireEvent.change(field('organization'), { target: { value: 'Sample School' } })
  fireEvent.change(field('goal'), { target: { value: 'Twelve teachers in May' } })
  fireEvent.click(screen.getByRole('button', { name: 'Full bootcamp' }))
  fireEvent.click(screen.getByRole('button', { name: 'School or team workshop' }))
  expect(field('organization').value).toBe('Sample School')
  expect(field('goal').value).toBe('Twelve teachers in May')
})

test('UnifiedInquiryForm clears consent when a query-driven course link switches from another mode', () => {
  mockSearch = ''
  const { container, rerender } = render(<UnifiedInquiryForm defaultMode="partner" readQueryCourse />)
  const consentBox = () => container.querySelector<HTMLInputElement>('input[name="update_consent"]')!
  fireEvent.click(consentBox())
  expect(consentBox().checked).toBe(true)

  mockSearch = 'course=ai-for-everyone'
  rerender(<UnifiedInquiryForm defaultMode="partner" readQueryCourse />)
  expect(screen.getByRole('form', { name: 'Course interest list' })).toBeTruthy()
  expect((screen.getByLabelText('AI for Everyone') as HTMLInputElement).checked).toBe(true)
  expect(consentBox().checked).toBe(false)
})

test('UnifiedInquiryForm disables topic chips mid-submit and shows success for the submitted mode', async () => {
  let finish!: (response: { ok: boolean }) => void
  vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => { finish = resolve })))

  const { container } = render(<UnifiedInquiryForm defaultMode="course" defaultCourses={['Python Fundamentals']} />)
  const form = container.querySelector('form')!
  fireEvent.click(screen.getByLabelText('Myself (18 or older)'))
  fireEvent.change(form.querySelector('[name="email"]')!, { target: { value: 'maria@example.invalid' } })
  fireEvent.click(form.querySelector('[name="update_consent"]')!)
  fireEvent.submit(form)

  const courseChip = screen.getByRole('button', { name: 'Courses interest list' }) as HTMLButtonElement
  const bootcampChip = screen.getByRole('button', { name: 'Full bootcamp' }) as HTMLButtonElement
  const partnerChip = screen.getByRole('button', { name: 'School or team workshop' }) as HTMLButtonElement
  expect(courseChip.disabled).toBe(true)
  expect(bootcampChip.disabled).toBe(true)
  expect(partnerChip.disabled).toBe(true)

  // Attempting to switch chips mid-flight cannot change the active mode or success copy.
  fireEvent.click(partnerChip)
  expect(form.getAttribute('name')).toBe('focused-courses-interest')

  finish({ ok: true })
  await waitFor(() => expect(screen.getByRole('status')).toBeTruthy())
  expect(screen.getByRole('status').textContent).toContain("You’re on the list.")
})

test('UnifiedInquiryForm bootcamp mode collects availability without suggesting a start date', () => {
  const { container } = render(<UnifiedInquiryForm defaultMode="bootcamp" />)
  expect(container.textContent).toContain('dates, schedule, and tuition have not been announced')
  expect(container.textContent).not.toMatch(/January|February|2027/)
  expect(Array.from(container.querySelectorAll('select[name="preferred_timing"] option')).map((option) => option.textContent)).toEqual(['Select a preference', 'Weekday daytime', 'Weekday evenings', 'Weekends', "I'm flexible"])
})

test('a new preselection after success opens a fresh course form with consent cleared', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }))
  mockSearch = 'course=python'
  const { rerender } = render(<UnifiedInquiryForm readQueryCourse />)
  const form = screen.getByRole('form', { name: 'Course interest list' })
  fireEvent.click(screen.getByLabelText('Myself (18 or older)'))
  fireEvent.change(form.querySelector('[name="email"]')!, { target: { value: 'learner@example.invalid' } })
  fireEvent.click(form.querySelector('[name="update_consent"]')!)
  fireEvent.submit(form)
  await waitFor(() => expect(screen.getByRole('status')).toBeTruthy())

  mockSearch = 'course=advanced-ai'
  rerender(<UnifiedInquiryForm readQueryCourse />)
  expect(screen.queryByRole('status')).toBeNull()
  expect((screen.getByLabelText('Advanced AI') as HTMLInputElement).checked).toBe(true)
  expect((screen.getByRole('button', { name: 'Join the interest list' }) as HTMLButtonElement).disabled).toBe(true)
})

test('course signup retains consent and inputs through HTTP and network failures and retries with a new timestamp', async () => {
  const request = vi.fn()
    .mockResolvedValueOnce({ ok: false })
    .mockRejectedValueOnce(new Error('Network failure'))
    .mockResolvedValueOnce({ ok: true })
  vi.stubGlobal('fetch', request)
  render(<UnifiedInquiryForm defaultCourses={['AI for Everyone']} />)

  const form = screen.getByRole('form', { name: 'Course interest list' }) as HTMLFormElement
  const button = screen.getByRole('button', { name: 'Join the interest list' }) as HTMLButtonElement
  const audience = form.querySelector<HTMLSelectElement>('[name="ai_audience"]')!
  const email = form.querySelector<HTMLInputElement>('[name="email"]')!
  const consent = form.querySelector<HTMLInputElement>('[name="update_consent"]')!
  expect(consent.checked).toBe(false)
  expect(button.disabled).toBe(true)
  expect(audience.classList.contains('h-12')).toBe(true)
  expect(audience.classList.contains('text-base')).toBe(true)

  fillRequiredFields(form)
  fireEvent.change(audience, { target: { value: 'For a senior center' } })
  fireEvent.click(screen.getByLabelText('Advanced AI'))

  for (const time of ['2026-11-30T03:00:00.000Z', '2026-11-30T03:01:00.000Z']) {
    vi.setSystemTime(new Date(time))
    fireEvent.submit(form)
    const alert = await screen.findByRole('alert')
    expect(alert.textContent?.trim()).toBe('We couldn’t save your signup. Please try again.')
    expect(consent.checked).toBe(true)
    expect(email.value).toBe('learner@example.invalid')
    expect(audience.value).toBe('For a senior center')
    expect((screen.getByLabelText('Myself (18 or older)') as HTMLInputElement).checked).toBe(true)
    expect((screen.getByLabelText('AI for Everyone') as HTMLInputElement).checked).toBe(true)
    expect((screen.getByLabelText('Advanced AI') as HTMLInputElement).checked).toBe(true)
  }

  vi.setSystemTime(new Date('2026-11-30T03:02:00.000Z'))
  fireEvent.submit(form)
  expect(await screen.findByRole('status')).toBeTruthy()
  expect(request).toHaveBeenCalledTimes(3)
  expect(request.mock.calls.map(([, options]) => Object.fromEntries(new URLSearchParams(options.body))))
    .toEqual(['03:00', '03:01', '03:02'].map((time) => ({
      'form-name': 'focused-courses-interest',
      'bot-field': '',
      courses: 'AI for Everyone, Advanced AI',
      consent_timestamp: `2026-11-30T${time}:00.000Z`,
      audience_role: 'Myself (18 or older)',
      ai_audience: 'For a senior center',
      email: 'learner@example.invalid',
      update_consent: 'yes',
    })))
})

test.each([true, false])('a navigation during a pending signup keeps the new selection and reports the earlier signup after ok=%s', async (ok) => {
  let finish!: (response: { ok: boolean }) => void
  const request = vi.fn(() => new Promise((resolve) => { finish = resolve }))
  vi.stubGlobal('fetch', request)
  mockSearch = 'course=python'
  const { rerender } = render(<UnifiedInquiryForm readQueryCourse />)
  const form = screen.getByRole('form', { name: 'Course interest list' }) as HTMLFormElement
  fillRequiredFields(form)
  fireEvent.submit(form)

  mockSearch = 'course=advanced-ai'
  rerender(<UnifiedInquiryForm readQueryCourse />)
  fireEvent.click(form.querySelector('[name="update_consent"]')!)
  fireEvent.submit(form)
  expect(request).toHaveBeenCalledTimes(1)

  finish({ ok })
  await waitFor(() => expect(screen.getByRole('button', { name: 'Join the interest list' })).toBeTruthy())
  const result = screen.getByRole(ok ? 'status' : 'alert')
  expect(result.textContent).toBe(ok
    ? 'Your signup for Python Fundamentals was saved.'
    : 'We couldn’t save your signup for Python Fundamentals. Please try again.')
  expect(screen.queryByRole(ok ? 'alert' : 'status')).toBeNull()
  expect((screen.getByLabelText('Advanced AI') as HTMLInputElement).checked).toBe(true)
  expect((form.querySelector('[name="email"]') as HTMLInputElement).value).toBe('learner@example.invalid')
})
