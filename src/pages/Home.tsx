import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import collaborationImage from '../assets/mycodx-collaboration.jpg'
import heroCultureImage from '../assets/mycodx-hero-culture.jpg'
import productData from '../content/products.json'
import { localize, sortByOrder, type ProductContent } from '../content/types'
import { submitForm, SubmissionError } from '../services/formSubmission'
import useFormAvailability from '../hooks/useFormAvailability'
import useHomeMotion from '../hooks/useHomeMotion'
import HomeHero from '../components/home/HomeHero'

const productItems = productData as ProductContent[]

export default function Home() {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const pageRef = useRef<HTMLElement>(null)
  useHomeMotion(pageRef, location.hash, i18n.resolvedLanguage ?? i18n.language, location.key)

  const [contactStatus, setContactStatus] = useState<
    'idle' | 'sending' | 'sent' | 'failed'
  >('idle')
  const contactPending = useRef(false)
  const [contactStartedAt] = useState(() => Date.now())
  const [contactError, setContactError] = useState('')
  const contactAvailable = useFormAvailability()
  const capabilityKeys = ['culture', 'detection', 'resistance', 'imaging'] as const
  const inquiryTypeKeys = ['research', 'product', 'validation', 'partnership', 'other'] as const
  const previewProducts = sortByOrder(
    productItems.filter((product) => product.visible !== false),
  ).slice(0, 3)

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!contactAvailable || contactPending.current) return
    contactPending.current = true
    const data = new FormData(form)
    const value = (name: string) => String(data.get(name) ?? '')
    setContactStatus('sending')
    setContactError('')
    try {
      await submitForm({
        kind: 'contact', language: i18n.language.split('-')[0], startedAt: contactStartedAt,
        consent: data.has('privacy_consent'), website: value('_honey'),
        fields: { name: value('name'), email: value('email'), organization: value('organization'),
          inquiryType: value('inquiry_type'), message: value('message') },
      }, [], () => undefined)
      form.reset()
      setContactStatus('sent')
    } catch (error) {
      setContactError(error instanceof SubmissionError ? error.code : 'UNAVAILABLE')
      setContactStatus('failed')
    } finally { contactPending.current = false }
  }

  return (
    <main ref={pageRef} className="home-page home-page--cinematic">
      <HomeHero />

      <section id="focus" className="home-focus" data-home-scene="focus">
        <div className="home-focus__heading">
          <p className="section-kicker">{t('home.focus.kicker')}</p>
          <h2>{t('home.focus.title')}</h2>
        </div>

        <div className="home-focus__body">
          <p>{t('home.focus.description')}</p>
          <Link to="/about" className="text-link">
            {t('home.focus.link')}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="home-capabilities" data-home-scene="technology" aria-labelledby="capabilities-title">
        <div className="home-capabilities__heading">
          <p className="section-kicker">{t('home.capabilities.kicker')}</p>
          <h2 id="capabilities-title">{t('home.capabilities.title')}</h2>
        </div>

        <div className="home-capabilities__grid">
          {capabilityKeys.map((key, index) => (
            <div
              key={key}
              className="capability-card"
              data-home-chapter
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3 lang={i18n.language.startsWith('ko') ? 'en' : undefined}>{t(`home.capabilities.${key}.title`)}</h3>
              <strong>{t(`home.capabilities.${key}.label`)}</strong>
              <p>{t(`home.capabilities.${key}.description`)}</p>
            </div>
          ))}
        </div>

        <div className="home-capabilities__note">
          <strong lang="en">{t('home.capabilities.chain')}</strong>
          <p>{t('home.capabilities.platformMessage')}</p>
        </div>
      </section>

      <section className="home-product-preview" data-home-scene="pipeline" aria-labelledby="home-product-preview-title">
        <div className="home-product-preview__heading">
          <div>
            <p className="section-kicker">{t('home.pipeline.kicker')}</p>
            <h2 id="home-product-preview-title">{t('home.pipeline.title')}</h2>
          </div>
          <p>{t('home.pipeline.description')}</p>
        </div>

        <div className="home-product-preview__flow">
          {previewProducts.length > 0 && (
            <ol className="home-pipeline-flow">
              {previewProducts.map((product, index) => (
                <li key={product.id}>
                  <Link to={`/product/${product.id}`}>
                    <span className="home-pipeline-flow__index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="home-pipeline-flow__category">
                      {product.category ?? `Module ${String(index + 1).padStart(2, '0')}`}
                    </span>
                    <h3>{localize(product.title, i18n.language)}</h3>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="home-product-preview__footer">
          <p>{t('home.pipeline.note')}</p>
          <Link to="/product" className="text-link">
            {t('home.pipeline.link')}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="home-story" data-home-scene="story">
        <div className="home-story__image">
          <img
            src={collaborationImage}
            alt={t('home.visuals.collaboration')}
            loading="lazy"
            decoding="async"
            width={1120}
            height={1400}
          />
        </div>
        <div className="home-story__content">
          <p className="section-kicker">{t('home.story.kicker')}</p>
          <h2>{t('home.story.title')}</h2>
          <p>{t('home.story.description')}</p>
          <Link to="/about" className="text-link text-link--light">
            {t('home.story.link')}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section id="contact" className="home-contact" data-home-scene="contact">
        <div className="home-contact__background" aria-hidden="true">
          <img src={heroCultureImage} alt="" width={1672} height={941} loading="lazy" decoding="async" />
        </div>
        <div className="home-contact__veil" aria-hidden="true" />

        <div className="home-contact__inner">
          <div className="home-contact__heading">
            <p className="section-kicker">{t('home.contact.kicker')}</p>
            <h2 lang="en">{t('home.contact.title')}</h2>
            <p>{t('home.contact.description')}</p>
          </div>

          <div className="home-contact__panels">
            <div className="home-contact__summary">
              <p>{t('home.contact.prompt')}</p>
              <div className="home-contact__methods">
                <a className="home-contact__method" href="mailto:info@mycodx.com">
                  <span>{t('home.contact.direct.email')}</span>
                  <strong lang="en">info@mycodx.com</strong>
                </a>
                <a className="home-contact__method" href="tel:+827086571848">
                  <span>{t('home.contact.direct.phone')}</span>
                  <strong lang="en">+82-70-8657-1848</strong>
                </a>
                <address className="home-contact__method home-contact__method--address">
                  <span>{t('home.contact.direct.office')}</span>
                  <strong>{t('home.contact.address')}</strong>
                </address>
              </div>
              <div className="home-contact__map">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1629.343231176825!2d128.7001853310215!3d35.239174296577445!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3568cc7be42df32b%3A0x58106966d3b18ece!2z6rK97IOB64Ko64-EIOywveybkOyLnCDsnZjssL3qtawg7Jqp64-Z66GcODPrsojslYjquLggNw!5e0!3m2!1sko!2skr!4v1780626606710!5m2!1sko!2skr"
                  title={t('home.contact.mapTitle')}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>

            <div className="home-contact__form-wrap">
              <form className="home-contact__form" onSubmit={handleContactSubmit} aria-busy={contactStatus === 'sending'}>
                <fieldset className="form-controls" disabled={contactStatus === 'sending'}>
                <fieldset className="home-contact__topics">
                  <legend>{t('home.contact.form.inquiryType')}</legend>
                  <div>
                    {inquiryTypeKeys.map((key, index) => (
                      <label key={key}>
                        <input
                          type="radio"
                          name="inquiry_type"
                          value={t(`home.contact.form.inquiryTypes.${key}`)}
                          defaultChecked={index === 0}
                        />
                        <span>{t(`home.contact.form.inquiryTypes.${key}`)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="home-contact__fields">
                  <label>
                    <span>{t('home.contact.form.name')}</span>
                    <input
                      type="text"
                      name="name"
                      placeholder={t('home.contact.form.namePlaceholder')}
                      autoComplete="name"
                      maxLength={100}
                      required
                    />
                  </label>
                  <label>
                    <span>{t('home.contact.form.email')}</span>
                    <input
                      type="email"
                      name="email"
                      placeholder="email@example.com"
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </label>
                  <label>
                    <span>{t('home.contact.form.organization')}</span>
                    <input
                      type="text"
                      name="organization"
                      placeholder={t('home.contact.form.organizationPlaceholder')}
                      autoComplete="organization"
                      maxLength={200}
                    />
                  </label>
                </div>

                <label>
                  <span>{t('home.contact.form.message')}</span>
                  <textarea
                    name="message"
                    rows={5}
                    maxLength={5000}
                    placeholder={t('home.contact.form.messagePlaceholder')}
                    required
                  />
                </label>
                <input type="text" name="_honey" className="careers-form__honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <label className="home-contact__privacy-consent">
                  <input type="checkbox" name="privacy_consent" value="agreed" required />
                  <span>
                    {t('home.contact.form.privacyConsent')}{' '}
                    <Link to="/privacy" state={{ fromContact: true }}>
                      {t('home.contact.form.privacyLink')}
                    </Link>
                  </span>
                </label>
                </fieldset>
                {contactAvailable !== true && <p className="home-contact__status" role="status">{t(contactAvailable === null ? 'forms.checkingAvailability' : 'forms.unavailable')} <a href="mailto:info@mycodx.com">info@mycodx.com</a></p>}
                <div className="home-contact__form-footer">
                  <button type="submit" disabled={!contactAvailable || contactStatus === 'sending'}>
                    {contactStatus === 'sending'
                      ? t('home.contact.form.sending')
                      : contactError === 'DELIVERY_UNCERTAIN' ? t('forms.checkStatus') : t('home.contact.form.submit')}
                  </button>
                  <p
                    className={`home-contact__status ${
                      contactStatus === 'failed' ? 'is-error' : ''
                    }`}
                    aria-live="polite"
                  >
                    {contactStatus === 'sent' && t('forms.accepted')}
                    {contactStatus === 'failed' && t(`forms.errors.${contactError}`, { defaultValue: t('home.contact.form.failed') })}
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
