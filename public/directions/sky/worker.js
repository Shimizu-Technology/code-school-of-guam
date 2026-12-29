// MicroPython (MIT, micropython.org) in a module worker. Loads only when someone changes the program.
import { loadMicroPython } from "./micropython.mjs"

const here = (name) => new URL(name, import.meta.url).href
let text = ""
const ready = loadMicroPython({ url: here("micropython.wasm"), heapsize: 4 * 1024 * 1024, linebuffer: true, stdout: (line) => { text += line + "\n" } })
const files = new Map()

async function put(mp, name) {
  if (!files.has(name)) files.set(name, fetch(here(name)).then((r) => { if (!r.ok) throw new Error(name); return r.text() }))
  mp.FS.writeFile(name, await files.get(name))
}

self.onmessage = async ({ data: { id, code, use } }) => {
  let loaded = false
  try {
    const mp = await ready
    for (const name of use) await put(mp, name)
    loaded = true
    text = ""
    let trails
    if (use.includes("guam.py")) {
      mp.runPython(`import guam\nguam.trails = guam.array("f")`)
      mp.runPython(code)
      mp.runPython(`with open("trails", "wb") as f:\n    f.write(guam.trails)`)
      trails = mp.FS.readFile("trails").slice().buffer
    } else mp.runPython(code)
    self.postMessage({ id, ok: true, text, trails }, trails ? [trails] : [])
  } catch (error) {
    self.postMessage({ id, ok: false, loaded, text, error: String(error.message ?? error) })
  }
}
self.postMessage({ id: 0, up: true })
