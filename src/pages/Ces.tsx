import { useRef, useState } from 'react'
import CesMeta from '../components/common/CesMeta'
import content from '../content/ces.json'
import english from '../locales/en.json'
import { useCesMedia } from '../hooks/useCesMedia'
import type { CesMediaFile } from '../services/cesMedia'
import '../styles/ces.css'

const brochure = content.brochure as CesMediaFile | null
const video = content.video as CesMediaFile | null
const catalog = content.externalCatalog as (CesMediaFile & { title: string; cover: string }) | null
const email = english.footer.email
const phone = english.footer.phone

function Icon({ name }: { name: 'arrow' | 'download' | 'play' | 'mail' | 'document' }) {
  const paths = {
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    download: <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />,
    play: <path d="m9 5 11 7-11 7V5Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="1" /><path d="m3 6 9 7 9-7" /></>,
    document: <><path d="M14 3H5v18h14V8l-5-5Zm0 0v5h5M8 12h8M8 16h6" /></>,
  }
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export function ProductVideo({ file }: { file: CesMediaFile | null }) {
  const { status, retry } = useCesMedia(file?.src, 'video')
  const player = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)

  const play = () => {
    const element = player.current
    if (!element || !file) return
    // Set the source only in the user's click handler; preserve Safari's
    // user gesture for playback and make zero video GETs before this point.
    element.src = file.src
    setStarted(true)
    void element.play().catch(() => {
      // Native controls remain available if the browser declines play().
    })
  }

  return (
    <section className="ces-resource ces-resource--video" aria-labelledby="ces-video-title">
      <div className="ces-resource__heading"><span className="ces-eyebrow">02 / Watch</span><span className="ces-resource__format">Product film</span></div>
      <h2 id="ces-video-title">Product Video</h2>
      <p>A closer look at the MycoDx platform.</p>
      <div className={`ces-video-stage${started && !failed ? ' ces-video-stage--playing' : ''}`}>
        {file && status.state === 'available' && !failed ? <>
          <video ref={player} controls={started} playsInline preload="none" hidden={!started && !file.poster}
            poster={file.poster || undefined} aria-label="MycoDx product video"
            onError={() => setFailed(true)}>
            {file.captions && <track kind="captions" src={file.captions} srcLang="en" label="English" default />}
          </video>
          {!started && <button className={`ces-play${file.poster ? ' ces-play--preview' : ''}`} type="button" onClick={play}>
            <span className="ces-play__control"><span className="ces-play__icon"><Icon name="play" /></span><span>Play product video</span></span>
          </button>}
        </> : <div className="ces-video-status" role="status">
          <Icon name="play" />
          <span>{failed ? 'The video could not be loaded.' : status.state === 'checking' ? 'Checking video availability…' : status.state === 'unavailable' ? 'Unable to connect to the video.' : 'Video coming soon'}</span>
          <p>{failed || status.state === 'unavailable' ? 'Please check your connection and try again.' : 'Explore the platform in our brochure.'}</p>
          {(failed || status.state === 'unavailable') && <button className="ces-text-link" type="button" onClick={() => { setFailed(false); setStarted(false); retry() }}>Try again <Icon name="arrow" /></button>}
        </div>}
      </div>
      {file?.transcript && status.state === 'available' && <a className="ces-text-link" href={file.transcript}>Read video transcript <Icon name="arrow" /></a>}
    </section>
  )
}

function useCesPdf(file: CesMediaFile | null) {
  const { status, retry } = useCesMedia(file?.src, 'brochure')
  const size = status.state === 'available' && status.bytes ? ` · ${(status.bytes / 1000000).toFixed(1)} MB` : ''
  return { status, retry, format: `PDF · English${size}` }
}

function ExternalCatalog() {
  const { status, retry, format } = useCesPdf(catalog)
  if (!catalog || status.state === 'missing') return null

  return (
    <section className="ces-resource ces-catalog" aria-labelledby="ces-catalog-title">
      <div className="ces-brochure__cover">
        <img src={catalog.cover} width="216" height="304" alt="" loading="lazy" decoding="async" />
      </div>
      <div>
        <span className="ces-eyebrow">External resource</span>
        <h2 id="ces-catalog-title">{catalog.title}</h2>
        <span className="ces-resource__format">{format}</span>
      </div>
      {status.state === 'available' ? (
        <div className="ces-catalog__actions">
          <a className="ces-button ces-button--secondary" href={catalog.src} target="_blank" rel="noopener noreferrer"
            aria-label={`View Catalog – ${catalog.title} (opens in a new tab)`}>
            View Catalog <Icon name="arrow" />
          </a>
          <a className="ces-text-link" href={catalog.src} download={catalog.downloadName}
            aria-label={`Download PDF – ${catalog.title}`}>
            <span>Download PDF</span> <Icon name="download" />
          </a>
        </div>
      ) : (
        <div className="ces-catalog__actions" role="status">
          {status.state === 'checking' ? <p>Checking catalog availability…</p> : <>
            <p>Unable to load the catalog.</p>
            <button type="button" className="ces-text-link" onClick={retry}>Try again <Icon name="arrow" /></button>
          </>}
        </div>
      )}
    </section>
  )
}

export default function Ces() {
  const { status, retry, format } = useCesPdf(brochure)

  return (
    <div className="ces-page" lang="en">
      <CesMeta />
      <a href="#ces-main" className="ces-skip">Skip to content</a>
      <header className="ces-header">
        <div className="ces-container ces-header__inner">
          <a href="/" className="ces-logo" aria-label="MycoDx home"><img src="/ces/mycodx-logo.webp" width="440" height="107" alt="MycoDx" /></a>
          <a href="/" className="ces-text-link">Company website <Icon name="arrow" /></a>
        </div>
      </header>

      <main id="ces-main" tabIndex={-1}>
        <section className="ces-hero" aria-labelledby="ces-title">
          <div className="ces-container ces-hero__inner">
            <div className="ces-hero__copy">
              <p className="ces-hero__eyebrow"><span /> CES 2027 <span className="ces-hero__divider" /> Meet MycoDx</p>
              <h1 id="ces-title">Precision that<br />reveals <em>resilience.</em></h1>
              <p className="ces-hero__description">AI-Driven Automated Phenotypic<br className="ces-desktop-break" /> Drug Susceptibility Testing Platform</p>
              <a href="#ces-resources" className="ces-hero__link">Explore our resources <span aria-hidden="true">↓</span></a>
            </div>
            <figure className="ces-platform">
              <div className="ces-platform__images">
                <img className="ces-platform__inoculation" src="/ces/inoculation.webp" width="480" height="466" alt="MycoDx Automated Inoculation System" fetchPriority="high" decoding="async" />
                <img className="ces-platform__incubation" src="/ces/incubation.webp" width="480" height="591" alt="MycoDx automated incubation, imaging and AI analysis system" decoding="async" />
                <img className="ces-platform__plate" src="/ces/culture-plate.webp" width="320" height="208" alt="MycoDx 6-Well Culture Plate for DST" decoding="async" />
              </div>
              <figcaption><span>The MycoDx platform</span><span>Culture. Automate. Analyze.</span></figcaption>
            </figure>
          </div>
        </section>

        <div className="ces-container ces-content">
          <div className="ces-section-heading" id="ces-resources"><h2>Your MycoDx resources</h2><p>Explore here. Take it with you.</p></div>
          <div className="ces-resources">
            <section className="ces-resource ces-resource--brochure" aria-labelledby="ces-brochure-title">
              <div className="ces-resource__heading"><span className="ces-eyebrow">01 / Read & keep</span><span className="ces-resource__format">{format}</span></div>
              <div className="ces-brochure__body">
                <div className="ces-brochure__cover" aria-hidden="true"><img src="/ces/brochure-cover.webp" width="240" height="509" alt="" loading="lazy" decoding="async" /></div>
                <div className="ces-brochure__copy"><Icon name="document" /><h2 id="ces-brochure-title">Product Brochure</h2><p>Get to know our integrated platform, from culture plates to automated workflows and AI-assisted analysis.</p><span className="ces-brochure__note">The MycoDx CES brochure, in your pocket.</span></div>
              </div>
              {brochure && status.state === 'available' ? <>
                <div className="ces-brochure__actions">
                  <a className="ces-button ces-button--primary" href={brochure.src} target="_blank" rel="noopener noreferrer" aria-describedby="ces-pdf-help">View Brochure <Icon name="arrow" /></a>
                  <a className="ces-button ces-button--secondary" href={brochure.src} download={brochure.downloadName || 'MycoDx-Brochure.pdf'}>Download PDF <Icon name="download" /></a>
                </div>
                <p className="ces-resource__help" id="ces-pdf-help">Opens in a new tab. Pinch to zoom, or save a copy for later.</p>
              </> : <div className="ces-brochure__status" role="status">
                <p>{status.state === 'checking' ? 'Checking brochure availability…' : status.state === 'unavailable' ? 'Unable to connect to the brochure. Please check your connection.' : 'Brochure coming soon. Contact our team for product information.'}</p>
                {status.state === 'unavailable' && <button type="button" className="ces-text-link" onClick={retry}>Try again <Icon name="arrow" /></button>}
              </div>}
            </section>
            <ProductVideo file={video} />
          </div>

          <ExternalCatalog />

          <div className="ces-connect">
            <section aria-labelledby="ces-company-title" className="ces-company">
              <span className="ces-eyebrow">Discover more</span><h2 id="ces-company-title">Company Website</h2>
              <p>Explore our company, products and research.</p>
              <a href="/" className="ces-text-link">Visit MycoDx <Icon name="arrow" /></a>
              <span className="ces-company__url">mycodx.com</span>
            </section>
            <section aria-labelledby="ces-contact-title" className="ces-contact">
              <span className="ces-eyebrow">Continue the conversation</span><h2 id="ces-contact-title">Contact Us</h2>
              <p>For business inquiries and technical collaboration.</p>
              <a className="ces-contact__email" href={`mailto:${email}`}><Icon name="mail" />{email}<Icon name="arrow" /></a>
              <a className="ces-contact__phone" href={`tel:${phone.replaceAll('-', '')}`}>{phone}</a>
            </section>
          </div>
        </div>
      </main>

      <footer className="ces-footer"><div className="ces-container ces-footer__inner">
        <a href="/" className="ces-logo" aria-label="MycoDx home"><img src="/ces/mycodx-logo.webp" width="440" height="107" alt="MycoDx" loading="lazy" decoding="async" /></a>
        <span>© {new Date().getFullYear()} MycoDx. All rights reserved.</span>
        <a href="/" className="ces-text-link">mycodx.com <Icon name="arrow" /></a>
      </div></footer>
    </div>
  )
}
