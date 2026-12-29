// @vitest-environment node
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeEach, expect, test } from 'vitest'
import { REPORT_LINES, REPORT_PRINTS } from '../lib/expense-report'
import { STAGES } from '../lib/python-stages'

// The same MicroPython the browser gets, running the same programs. Nothing the site says a program prints is typed by hand.
const folder = path.resolve('public/python')
interface MicroPython { runPython(code: string): void; FS: { readFile(name: string): Uint8Array; writeFile(name: string, text: string): void } }
let mp: MicroPython
let printed = ''
// A new Python for every test, so a program can't lean on what an earlier one left behind.
beforeEach(async () => {
  const { loadMicroPython } = await import(/* @vite-ignore */ pathToFileURL(path.join(folder, 'micropython.mjs')).href)
  mp = await loadMicroPython({ url: path.join(folder, 'micropython.wasm'), heapsize: 4 * 1024 * 1024, linebuffer: true, stdout: (line: string) => { printed += `${line}\n` } })
})
const run = (code: string) => { printed = ''; mp.runPython(code); return printed.trim() }

// worker.js is served as it stands, so take the rule out of the file rather than testing a copy of it.
const worker = readFileSync(path.join(folder, 'worker.js'), 'utf8')
const inOrder = new Function(`${worker.match(/const inOrder = [\s\S]*?\)\n/)![0]}; return inOrder`)() as (code: string) => string

test('the expense report prints what the course page and Home say it prints, in the order it was written', () => {
  mp.runPython('from collections import OrderedDict')
  const code = REPORT_LINES.join('\n')
  expect(run(inOrder(code)).split('\n')).toEqual([...REPORT_PRINTS])
  expect(run(inOrder(code.replace('48', '90'))).split('\n')).toEqual(['Food: $61', 'Transport: $90', 'Supplies: $9', 'Total: $160', 'Over by: $40'])
  expect(run(inOrder(code.replace('9,', '11,'))).split('\n').at(-1)).toBe('Left: $0')
})

test('keeping the order never moves a line of the program or touches another one', () => {
  const code = REPORT_LINES.join('\n')
  expect(inOrder(code).split('\n').slice(4)).toEqual(['))', ...REPORT_LINES.slice(5)])
  const other = 'budget = 120\nfor spent in [118, 120, 131]:\n    print(spent)'
  expect(inOrder(other)).toBe(other)
})

test.each(STAGES)('"$title" on the Python page runs by itself, exactly as shown, and prints what it says', ({ title, code, out }) => {
  // MicroPython keeps no order in a dictionary, so the step that prints one is compared line by line.
  const lines = (text: string) => (title === 'Work with several items' ? text.split('\n').sort() : text.split('\n'))
  expect(lines(run(code))).toEqual(lines(out))
})

test('the bug on Home is a real bug, and only <= fixes it', () => {
  const program = (sign: string) => `budget = 120\nfor spent in [118, 120, 131]:\n    if spent ${sign} budget:\n        print("fits")\n    else:\n        print("too much")`
  expect(run(program('<'))).toBe('fits\ntoo much\ntoo much')
  expect(run(program('<='))).toBe('fits\nfits\ntoo much')
  expect(run(program('>'))).toBe('too much\ntoo much\nfits')
  expect(run(program('=='))).toBe('too much\nfits\ntoo much')
})

test("Home's saved sky is what the four lines draw for 3 hours, star for star", () => {
  for (const name of ['guam.py', 'stars.txt']) mp.FS.writeFile(name, readFileSync(path.join(folder, name), 'utf8'))
  mp.runPython('import guam\nguam.trails = guam.array("f")')
  mp.runPython('from guam import stars, draw\nhours = 3\nfor star in stars:\n    draw(star, hours)')
  mp.runPython('with open("trails", "wb") as f:\n    f.write(guam.trails)')
  const drawn = mp.FS.readFile('trails')
  expect(Buffer.compare(Buffer.from(drawn), readFileSync(path.join(folder, 'first.bin')))).toBe(0)
  expect(run('print(len(stars))')).toBe('1147')
})
