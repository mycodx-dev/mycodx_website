export type CesMediaKind = 'brochure' | 'video'

export interface CesMediaFile {
  src: string
  downloadName?: string
  poster?: string
  captions?: string
  transcript?: string
}

export type CesMediaStatus =
  | { state: 'available'; bytes: number | null }
  | { state: 'missing' | 'unavailable' }

// HEAD verifies the file without downloading it. In particular, reject the
// SPA's HTML fallback, which can return 200 for a missing PDF or video.
export async function checkCesMedia(
  src: string,
  kind: CesMediaKind,
  signal: AbortSignal,
  fetcher: typeof fetch = fetch,
): Promise<CesMediaStatus> {
  if (!src.startsWith('/ces/') || src.includes('..')) return { state: 'missing' }
  try {
    const response = await fetcher(src, { method: 'HEAD', signal, cache: 'no-cache' })
    if (response.status === 404 || response.status === 410) return { state: 'missing' }
    if (!response.ok) return { state: 'unavailable' }
    const type = response.headers.get('content-type')?.split(';')[0].trim()
    const valid = kind === 'brochure' ? type === 'application/pdf' : type === 'video/mp4' || type === 'video/webm'
    if (!valid) return { state: 'missing' }
    if (response.headers.get('content-length') === '0') return { state: 'missing' }
    const size = Number(response.headers.get('content-length'))
    return { state: 'available', bytes: Number.isFinite(size) && size > 0 ? size : null }
  } catch {
    return { state: 'unavailable' }
  }
}
