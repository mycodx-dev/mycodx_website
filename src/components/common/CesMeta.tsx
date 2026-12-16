import { useEffect } from 'react'
import content from '../../content/ces.json'

// The direct /ces entry also has these tags in its HTML for link-preview bots.
// This handles client-side navigation from the main site's router.
export default function CesMeta() {
  useEffect(() => {
    const title = document.title
    const language = document.documentElement.lang
    const restore: (() => void)[] = []
    document.title = content.title
    document.documentElement.lang = 'en'
    const tags = [
      ['name', 'description', content.description],
      ['name', 'robots', 'index, follow'],
      ['property', 'og:title', content.title],
      ['property', 'og:description', content.description],
      ['property', 'og:url', content.canonical],
      ['property', 'og:image', content.image],
      ['property', 'og:image:alt', 'MycoDx company symbol'],
      ['property', 'og:type', 'website'],
      ['property', 'og:site_name', 'MycoDx'],
      ['property', 'og:locale', 'en_US'],
      ['name', 'twitter:card', 'summary'],
      ['name', 'twitter:title', content.title],
      ['name', 'twitter:description', content.description],
      ['name', 'twitter:image', content.image],
      ['name', 'twitter:image:alt', 'MycoDx company symbol'],
    ]
    for (const [attribute, name, value] of tags) {
      const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`)
      const tag = existing ?? document.createElement('meta')
      const previous = tag.content
      tag.setAttribute(attribute, name)
      tag.content = value
      if (!existing) document.head.appendChild(tag)
      restore.push(() => { if (existing) tag.content = previous; else tag.remove() })
    }
    const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const canonical = existing ?? document.createElement('link')
    const previousHref = canonical.href
    canonical.rel = 'canonical'
    canonical.href = content.canonical
    if (!existing) document.head.appendChild(canonical)
    return () => {
      document.title = title
      document.documentElement.lang = language
      for (const reset of restore) reset()
      if (existing) canonical.href = previousHref; else canonical.remove()
    }
  }, [])
  return null
}
