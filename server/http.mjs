import assert from 'node:assert/strict'

export function assertNoDisclosure(body, sentinels) {
  assert.equal(typeof body,'string')
  assert.ok(Array.isArray(sentinels)&&sentinels.length&&sentinels.every(s=>typeof s==='string'&&s.length>0),'Nonempty explicit disclosure markers required')
  for (const marker of sentinels) assert.ok(!body.includes(marker),'Response contains a prohibited disclosure marker')
}
export function assertNoStore(headers) {
  assert.ok((headers.get('cache-control')??'').split(',').some(v=>v.trim().toLowerCase()==='no-store'),'Missing no-store directive')
}
export async function requestExpected(url, {status, timeout=15000, noStore=false, sentinels, ...options}={}) {
  assert.ok(Number.isInteger(status)&&status>=100&&status<=599,'Explicit expected HTTP status required')
  assert.ok(Number.isSafeInteger(timeout)&&timeout>0&&timeout<=120000,'Invalid timeout')
  const target=new URL(url)
  assert.ok(['http:','https:'].includes(target.protocol)&&!target.username&&!target.password,'Invalid HTTP target')
  const signal=options.signal?AbortSignal.any([options.signal,AbortSignal.timeout(timeout)]):AbortSignal.timeout(timeout)
  const response=await fetch(target,{...options,signal,redirect:'manual'})
  assert.equal(response.status,status,'Unexpected HTTP status')
  if(noStore)assertNoStore(response.headers)
  const body=await response.text()
  if(sentinels!==undefined)assertNoDisclosure(body,sentinels)
  return {status:response.status,headers:response.headers,body}
}
export async function assertDenied(url, options) {
  assert.ok([401,403,404].includes(options?.status),'Explicit denial status required')
  return requestExpected(url,{...options,noStore:options.noStore??true})
}
