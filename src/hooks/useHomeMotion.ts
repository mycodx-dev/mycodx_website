import { useEffect, useRef, type RefObject } from 'react'
import { createHomeMotion, type HomeMotion } from '../animation/homeMotion'

export default function useHomeMotion(root: RefObject<HTMLElement | null>, hash: string, language: string, navigationKey: string) {
  const motion = useRef<HomeMotion | null>(null)

  useEffect(() => {
    if (!root.current) return
    const controller = createHomeMotion(root.current)
    motion.current = controller
    return () => {
      controller.destroy()
      motion.current = null
    }
  }, [root])

  useEffect(() => { motion.current?.refresh() }, [language])

  useEffect(() => {
    if (!hash) return
    let cancelled = false
    let frame = 0
    const cancel = () => { cancelled = true }
    // Wait for font metrics, not a guessed timeout. Never pull a user back after input.
    void document.fonts.ready.then(() => {
      if (cancelled) return
      frame = window.requestAnimationFrame(() => {
        if (cancelled) return
        let id: string
        try { id = decodeURIComponent(hash.slice(1)) } catch { return }
        const target = document.getElementById(id)
        if (target && root.current?.contains(target)) motion.current?.scrollTo(target)
      })
    })
    window.addEventListener('wheel', cancel, { passive: true, once: true })
    window.addEventListener('touchstart', cancel, { passive: true, once: true })
    window.addEventListener('keydown', cancel, { once: true })
    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
      window.removeEventListener('wheel', cancel)
      window.removeEventListener('touchstart', cancel)
      window.removeEventListener('keydown', cancel)
    }
  }, [hash, navigationKey, root])
}
