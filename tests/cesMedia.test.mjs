import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkCesMedia } from '../src/services/cesMedia.ts'

test('brochure availability checks headers only, without downloading the PDF', async () => {
  const controller = new AbortController()
  const status = await checkCesMedia('/ces/brochure.pdf', 'brochure', controller.signal, async (url, options) => {
    assert.equal(url, '/ces/brochure.pdf')
    assert.equal(options.method, 'HEAD')
    assert.equal(options.signal, controller.signal)
    assert.equal(options.cache, 'no-cache')
    return new Response(null, { headers: { 'Content-Type': 'application/pdf', 'Content-Length': '11000000' } })
  })
  assert.deepEqual(status, { state: 'available', bytes: 11000000 })
})

test('missing files, HTML fallback and empty files do not enable material buttons', async () => {
  for (const response of [
    new Response(null, { status: 404 }),
    new Response(null, { status: 410 }),
    new Response(null, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }),
    new Response(null, { headers: { 'Content-Type': 'application/pdf', 'Content-Length': '0' } }),
  ]) {
    assert.deepEqual(await checkCesMedia('/ces/missing.pdf', 'brochure', new AbortController().signal, async () => response), { state: 'missing' })
  }
})

test('supported video types are checked without fetching any video bytes', async () => {
  for (const type of ['video/mp4', 'video/webm']) {
    assert.deepEqual(await checkCesMedia('/ces/film.mp4', 'video', new AbortController().signal, async (_url, options) => {
      assert.equal(options.method, 'HEAD')
      return new Response(null, { headers: { 'Content-Type': type } })
    }), { state: 'available', bytes: null })
  }
  assert.deepEqual(await checkCesMedia('/ces/film.mp4', 'video', new AbortController().signal, async () => new Response(null, { headers: { 'Content-Type': 'application/pdf' } })), { state: 'missing' })
})

test('a network error, timeout or server failure leaves a retryable state', async () => {
  for (const fetcher of [
    async () => { throw new TypeError('Network error') },
    async () => { throw new DOMException('Aborted', 'AbortError') },
    async () => new Response(null, { status: 503 }),
  ]) {
    assert.deepEqual(await checkCesMedia('/ces/brochure.pdf', 'brochure', new AbortController().signal, fetcher), { state: 'unavailable' })
  }
})

test('only local CES assets can be configured, so PDF downloads stay same-origin', async () => {
  for (const src of ['https://example.com/file.pdf', '//example.com/file.pdf', '/ces/../private.pdf', '']) {
    assert.deepEqual(await checkCesMedia(src, 'brochure', new AbortController().signal, async () => assert.fail('Unexpected request')), { state: 'missing' })
  }
})
