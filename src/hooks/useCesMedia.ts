import { useEffect, useState } from 'react'
import { checkCesMedia, type CesMediaKind, type CesMediaStatus } from '../services/cesMedia'

export function useCesMedia(src: string | undefined, kind: CesMediaKind) {
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState<{ key: string; status: CesMediaStatus }>()
  const key = `${src}:${kind}:${revision}`

  useEffect(() => {
    if (!src) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 10000)
    let active = true
    void checkCesMedia(src, kind, controller.signal).then(status => {
      window.clearTimeout(timeout)
      if (active) setResult({ key, status })
    })
    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [src, kind, key])

  const status = !src ? { state: 'missing' as const }
    : result?.key === key ? result.status : { state: 'checking' as const }
  return { status, retry: () => setRevision(value => value + 1) }
}
