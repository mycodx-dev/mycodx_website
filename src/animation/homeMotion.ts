import type Lenis from 'lenis'
import { progressBetween, sceneProgress, smoothProgress } from './sceneProgress.ts'

/** One owner for scroll progress. No React renders, timers or per-section RAFs. */
export function createHomeMotion(root: HTMLElement) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const desktop = window.matchMedia('(min-width: 961px) and (min-height: 700px)')
  const wheel = window.matchMedia('(min-width: 961px) and (hover: hover) and (pointer: fine)')
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-home-scene]'))
  const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-home-chapter]'))
  const stage = root.querySelector<HTMLElement>('.home-visual')
  const values = new Map<HTMLElement, Map<string, string>>()
  let smoother: Lenis | undefined
  let disposed = false
  let generation = 0
  let frame = 0
  let dirty = true

  function setProgress(element: HTMLElement, name: string, value: number) {
    const next = value.toFixed(4)
    let previous = values.get(element)
    if (!previous) {
      previous = new Map()
      values.set(element, previous)
    }
    if (previous.get(name) === next) return
    previous.set(name, next)
    element.style.setProperty(name, next)
  }

  function render() {
    if (reduced.matches) return
    const viewport = window.innerHeight
    // Complete geometry reads before writing any styles; measure stable wrappers.
    const bounds = scenes.map(element => ({ element, rect: element.getBoundingClientRect() }))
    const chapterBounds = chapters.map(element => ({ element, rect: element.getBoundingClientRect() }))
    const stageHeight = stage?.offsetHeight ?? viewport

    for (const { element, rect } of bounds) {
      const progress = smoothProgress(sceneProgress(rect.top, rect.height, viewport))
      switch (element.dataset.homeScene) {
        case 'hero': {
          const travel = Math.max(1, rect.height - stageHeight)
          const hero = desktop.matches ? progressBetween(-rect.top, 0, travel) : 0
          setProgress(element, '--hero-progress', smoothProgress(hero))
          setProgress(element, '--hero-mix', smoothProgress(progressBetween(hero, 0.12, 0.85)))
          break
        }
        case 'technology':
          setProgress(element, '--technology-progress', progress)
          break
        case 'story':
          setProgress(element, '--story-progress', desktop.matches ? progress : 0.5)
          setProgress(element, '--story-exit', smoothProgress(progressBetween(viewport - rect.bottom, 0, viewport * 0.75)))
          break
        case 'contact':
          setProgress(element, '--contact-progress', desktop.matches ? smoothProgress(progressBetween(viewport - rect.top, 0, viewport)) : 1)
          break
      }
    }
    for (const { element, rect } of chapterBounds) {
      setProgress(element, '--chapter-progress', smoothProgress(progressBetween(viewport * 0.72 - rect.top, 0, rect.height)))
    }
  }

  function schedule() {
    if (!frame && !disposed && !document.hidden) frame = window.requestAnimationFrame(tick)
  }

  function tick(time: number) {
    frame = 0
    smoother?.raf(time)
    if (dirty) {
      dirty = false
      render()
    }
    if (smoother?.isScrolling === 'smooth') schedule()
  }

  function invalidate() {
    dirty = true
    schedule()
  }

  function clearProgress() {
    for (const [element, properties] of values) {
      for (const name of properties.keys()) element.style.removeProperty(name)
    }
    values.clear()
  }

  function releaseSmoother() {
    smoother?.destroy()
    smoother = undefined
    document.documentElement.classList.remove('home-smooth-scroll')
  }

  async function configure() {
    const current = ++generation
    releaseSmoother()
    clearProgress()
    root.dataset.homeMotion = reduced.matches ? 'reduced' : desktop.matches ? 'desktop' : 'native'
    invalidate()
    if (reduced.matches || !wheel.matches) return
    try {
      // Only the homepage on fine-pointer desktops downloads the wheel adapter.
      const { default: SmoothScroll } = await import('lenis')
      if (disposed || current !== generation) return
      document.documentElement.classList.add('home-smooth-scroll')
      smoother = new SmoothScroll({
        lerp: 0.13,
        smoothWheel: true,
        syncTouch: false,
        autoRaf: false,
        stopInertiaOnNavigate: true,
        respectReducedMotion: true,
        prevent: node => node.matches('textarea, select, [data-native-scroll]'),
      })
      smoother.on('scroll', invalidate)
      smoother.on('virtual-scroll', schedule)
      invalidate()
    } catch {
      // Native scroll and all content remain available if the optional chunk fails.
      if (current === generation) releaseSmoother()
    }
  }

  function refresh() {
    smoother?.resize()
    invalidate()
  }

  function onVisibility() {
    if (document.hidden) {
      window.cancelAnimationFrame(frame)
      frame = 0
      smoother?.reset()
    } else refresh()
  }

  function onNavigation(event: Event) {
    if (event.type === 'keydown') {
      const key = (event as KeyboardEvent).key
      if (!['Tab', 'Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(key)) return
    } else if (!(event.target instanceof Element) || !event.target.closest('a, button')) return
    // Let native focus, keyboard, router and back-to-top scrolling take ownership.
    smoother?.reset()
  }

  const observer = new ResizeObserver(refresh)
  observer.observe(root)
  scenes.forEach(element => observer.observe(element))
  window.addEventListener('scroll', invalidate, { passive: true })
  window.addEventListener('resize', refresh, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('click', onNavigation, true)
  document.addEventListener('keydown', onNavigation, true)
  for (const query of [reduced, desktop, wheel]) query.addEventListener('change', configure)
  void document.fonts.ready.then(() => { if (!disposed) refresh() })
  void configure()

  return {
    refresh,
    scrollTo(target: HTMLElement) {
      refresh()
      if (smoother) smoother.scrollTo(target, { offset: -96 })
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 96, behavior: reduced.matches ? 'instant' : 'smooth' })
    },
    destroy() {
      disposed = true
      generation++
      window.cancelAnimationFrame(frame)
      releaseSmoother()
      observer.disconnect()
      window.removeEventListener('scroll', invalidate)
      window.removeEventListener('resize', refresh)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('click', onNavigation, true)
      document.removeEventListener('keydown', onNavigation, true)
      for (const query of [reduced, desktop, wheel]) query.removeEventListener('change', configure)
      clearProgress()
      delete root.dataset.homeMotion
    },
  }
}

export type HomeMotion = ReturnType<typeof createHomeMotion>
