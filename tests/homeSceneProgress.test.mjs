import test from 'node:test'
import assert from 'node:assert/strict'
import { progressBetween, sceneProgress, smoothProgress } from '../src/animation/sceneProgress.ts'

test('scroll jumps clamp to complete scenes and reversing restores the same frame', () => {
  const frameAt = y => smoothProgress(progressBetween(y, 0, 400))
  assert.equal(frameAt(-120), 0)
  assert.equal(frameAt(9000), 1)
  const forward = [0, 100, 200, 300, 400].map(frameAt)
  const reverse = [400, 300, 200, 100, 0].map(frameAt).reverse()
  assert.deepEqual(forward, reverse)
  assert(forward.every((frame, index) => index === 0 || frame > forward[index - 1]))
})

test('scene entry and exit stay bounded across viewport and content sizes', () => {
  for (const viewport of [568, 844, 900, 1440]) {
    for (const height of [0, 250, 900, 2500]) {
      assert.equal(sceneProgress(viewport + 100, height, viewport), 0)
      assert.equal(sceneProgress(-height - 100, height, viewport), 1)
      assert.equal(sceneProgress((viewport - height) / 2, height, viewport), 0.5)
    }
  }
})

test('collapsed layout and invalid measurements cannot emit NaN CSS values', () => {
  assert.equal(progressBetween(0, 0, 0), 1)
  assert.equal(progressBetween(-1, 0, 0), 0)
  for (const value of [NaN, Infinity, -Infinity]) {
    assert(Number.isFinite(smoothProgress(value)))
    assert(Number.isFinite(sceneProgress(value, 0, 900)))
  }
})
