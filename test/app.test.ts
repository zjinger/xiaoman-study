import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../server/app.ts'

test('网关前缀、构建资源和 API', async t => {
  const app = createApp()
  t.after(() => app.close())
  const get = (url: string) => app.inject({ url })
  assert.equal((await get('/study/math')).headers.location, '/study/math/')
  for (const url of ['/study/', '/study/math/']) {
    const page = await get(url)
    assert.equal(page.statusCode, 200, url)
    assert.match(page.body, /\/study\/assets\//)
    for (const [, path] of page.body.matchAll(/(?:href|src)="(\/study\/assets\/[^"]+)"/g)) {
      assert.equal((await get(path)).statusCode, 200, path)
    }
  }
  assert.deepEqual((await get('/study/api/health')).json(), {ok:true})
  for (const url of ['/study/.env', '/study/server/app.ts', '/study/api/unknown', '/docs/']) {
    assert.equal((await get(url)).statusCode, 404)
  }
})
