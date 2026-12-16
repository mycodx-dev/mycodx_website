import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import cultureImage from '../../assets/mycodx-hero-culture.jpg'
import assayImage from '../../assets/mycodx-hero-assay.jpg'

/** A scroll-led opening. The first frame and all copy work without motion JS. */
export default function HomeHero() {
  const { t } = useTranslation()
  const [firstReady, setFirstReady] = useState(false)
  const [loadNext, setLoadNext] = useState(false)
  const [nextReady, setNextReady] = useState(false)

  useEffect(() => {
    if (!firstReady) return
    const motion = window.matchMedia('(min-width: 961px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)')
    let timer = 0
    const prepareNextFrame = () => {
      window.clearTimeout(timer)
      if (motion.matches) timer = window.setTimeout(() => setLoadNext(true), 0)
    }
    prepareNextFrame()
    motion.addEventListener('change', prepareNextFrame)
    return () => {
      window.clearTimeout(timer)
      motion.removeEventListener('change', prepareNextFrame)
    }
  }, [firstReady])

  return (
    <section className="home-hero" data-home-scene="hero" aria-labelledby="home-hero-title">
      <div className="home-visual">
        <div className="home-visual__images">
          <img src={cultureImage} alt={t('home.visuals.petriCulture')}
            className="home-hero__first-frame" width={1672} height={941}
            fetchPriority="high" decoding="async" onLoad={() => setFirstReady(true)} />
          {loadNext && <img src={assayImage} alt="" aria-hidden="true"
            className={`home-hero__next-frame${nextReady ? ' is-ready' : ''}`}
            width={1672} height={941} fetchPriority="low" decoding="async"
            onLoad={() => setNextReady(true)} />}
        </div>
        <div className="home-visual__veil" />
        <div className="home-visual__copy">
          <h1 id="home-hero-title" className="home-visual__title">
            {t('home.titleLine1')}<span>{t('home.titleLine2')}</span>
          </h1>
          <p className="home-visual__description">{t('home.description')}</p>
          <ul className="home-hero-keywords" aria-label={t('home.keywords.label')}>
            {(['culture', 'integrated', 'intelligent'] as const).map(key => (
              <li key={key}>{t(`home.keywords.${key}`)}</li>
            ))}
          </ul>
          <nav className="home-visual__actions" aria-label={t('home.cta.label')}>
            <Link to="/product" className="home-hero-cta home-hero-cta--primary">{t('home.cta.products')}</Link>
            <Link to="/#contact" className="home-hero-cta">{t('home.cta.contact')}</Link>
          </nav>
        </div>
        <div className="home-visual__scroll" aria-hidden="true">
          <span>{t('home.scroll')}</span><i />
        </div>
      </div>
    </section>
  )
}
