import assert from 'node:assert/strict'

// Caller supplies the browser engine, real page and optional axe script.
export async function withBrowser(engine, options, action) {
  assert.equal(typeof action,'function')
  const browser = await engine.launch(options)
  try { return await action(browser) } finally { await browser.close() }
}
export async function withContext(browser, options, action) {
  assert.equal(typeof action,'function')
  const context = await browser.newContext(options)
  try { return await action(context) } finally { await context.close() }
}
export async function assertNoPageOverflow(page, tolerance=1) {
  assert.ok(Number.isFinite(tolerance) && tolerance>=0)
  const size=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}))
  assert.ok(Number.isFinite(size.scroll)&&Number.isFinite(size.client)&&size.client>0&&size.scroll<=size.client+tolerance,'Page has horizontal overflow')
}
export async function assertNoElementOverflow(locator, tolerance=1) {
  assert.ok(Number.isFinite(tolerance)&&tolerance>=0)
  const size=await locator.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}))
  assert.ok(Number.isFinite(size.scroll)&&Number.isFinite(size.client)&&size.client>0&&size.scroll<=size.client+tolerance,'Element has horizontal overflow')
}
export async function activateByKeyboard(page, locator, key='Enter') {
  assert.ok(['Enter','Space'].includes(key),'Unsupported activation key')
  await locator.focus()
  assert.ok(await locator.evaluate(el=>el===el.ownerDocument.activeElement),'Target did not receive keyboard focus')
  await page.keyboard.press(key)
}
export async function assertColourMode(page, mode) {
  assert.ok(['light','dark'].includes(mode))
  await page.waitForFunction(dark=>document.documentElement.classList.contains('dark')===dark,mode==='dark')
}
export async function assertAccessible(page, {script, impacts=['serious','critical']}={}) {
  assert.ok(typeof script==='string'&&script.trim(),'Explicit approved axe script required')
  assert.ok(Array.isArray(impacts)&&impacts.length&&impacts.every(i=>['minor','moderate','serious','critical'].includes(i)))
  if (!await page.evaluate(()=>typeof globalThis.axe?.run==='function')) await page.addScriptTag({path:script})
  const violations=await page.evaluate(async impacts=>{
    const result=await globalThis.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
    return result.violations.filter(v=>impacts.includes(v.impact)).map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length}))
  },impacts)
  assert.deepEqual(violations,[],'Automated accessibility violations')
}
