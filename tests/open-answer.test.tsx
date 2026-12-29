import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { OpenAnswer } from '../components/site/open-answer'

afterEach(() => { cleanup(); history.replaceState(null, '', '/') })
const visit = (hash: string) => {
  history.replaceState(null, '', `/faq${hash}`)
  return render(<><OpenAnswer /><details id="internship"><summary>How?</summary></details></>).container.querySelector('details')!
}

test('a link to an answer opens it', () => { expect(visit('#internship').open).toBe(true) })

test('a link with a stray % in it leaves the page working', () => {
  expect(visit('#100%').open).toBe(false)
  history.replaceState(null, '', '/faq#internship')
  window.dispatchEvent(new HashChangeEvent('hashchange'))
  expect(document.querySelector('details')!.open).toBe(true)
})
