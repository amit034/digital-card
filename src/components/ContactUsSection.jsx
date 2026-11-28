import { useState } from 'react'
import './ContactUsSection.css'

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'

function ContactUsSection({ accessKey, cardName }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: ''
  })
  const [honeypot, setHoneypot] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const name = formData.name.trim()
    const phone = formData.phone.trim()
    const email = formData.email.trim()
    const message = formData.message.trim()
    const phoneDigits = phone.replace(/\D/g, '')

    if (!name || !phone) {
      setError('נא למלא שם ומספר טלפון')
      return
    }

    if (phoneDigits.length < 9) {
      setError('נא להזין מספר טלפון תקין')
      return
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('נא להזין כתובת אימייל תקינה')
      return
    }

    // Bots that fill the hidden field get a fake success and nothing is sent.
    if (honeypot) {
      setIsSubmitted(true)
      return
    }

    if (!accessKey) {
      setError('שליחת הפרטים עדיין לא הוגדרה')
      return
    }

    setIsSubmitting(true)

    const payload = {
      access_key: accessKey,
      subject: `ליד חדש מהכרטיס הדיגיטלי — ${cardName}`,
      from_name: `כרטיס דיגיטלי — ${cardName}`,
      name,
      phone,
      card: cardName
    }

    if (email) {
      payload.email = email
      payload.replyto = email
    }

    if (message) {
      payload.message = message
    }

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json().catch(() => ({}))
      const apiMessage = result.message || result.body?.message || ''

      if (response.ok && result.success !== false) {
        setIsSubmitted(true)
        setFormData({ name: '', phone: '', email: '', message: '' })
      } else if (/access key/i.test(apiMessage)) {
        setError('שליחת הפרטים עדיין לא הוגדרה')
      } else {
        setError('לא הצלחנו לשלוח. נסו שוב בעוד רגע')
      }
    } catch (err) {
      console.error('Error submitting lead form:', err)
      setError('לא הצלחנו לשלוח. נסו שוב בעוד רגע')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <section className="dc-contact-us dc-contact-us--success" aria-live="polite">
        <div className="dc-contact-us__success-state">
          <div className="dc-contact-us__icon">
            <i className="fas fa-check"></i>
          </div>
          <h2 className="dc-contact-us__title">הפרטים התקבלו</h2>
          <p className="dc-contact-us__subtitle">נחזור אליכם בהקדם.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="dc-contact-us" id="leave-details">
      <div className="dc-contact-us__header">
        <span className="dc-contact-us__badge">נחזור אליכם</span>
        <div className="dc-contact-us__icon">
          <i className="fas fa-user-plus"></i>
        </div>
        <h2 className="dc-contact-us__title">השאירו פרטים</h2>
        <p className="dc-contact-us__subtitle">שם וטלפון מספיקים. נחזור אליכם בהקדם.</p>
      </div>

      <form className="dc-contact-us__form" onSubmit={handleSubmit} noValidate>
        <div className="dc-contact-us__honeypot" aria-hidden="true">
          <label htmlFor="contact-botcheck">אל תמלאו שדה זה</label>
          <input
            type="text"
            id="contact-botcheck"
            name="botcheck"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="dc-contact-us__field">
          <label htmlFor="contact-name">שם מלא</label>
          <input
            type="text"
            id="contact-name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="הכניסו שם מלא"
            autoComplete="name"
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="dc-contact-us__field">
          <label htmlFor="contact-phone">מספר טלפון</label>
          <input
            type="tel"
            id="contact-phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="050-0000000"
            autoComplete="tel"
            inputMode="tel"
            dir="ltr"
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="dc-contact-us__field">
          <label htmlFor="contact-email">
            אימייל <span className="dc-contact-us__optional">לא חובה</span>
          </label>
          <input
            type="email"
            id="contact-email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="name@email.com"
            autoComplete="email"
            inputMode="email"
            dir="ltr"
            disabled={isSubmitting}
          />
        </div>

        <div className="dc-contact-us__field">
          <label htmlFor="contact-message">
            במה נוכל לעזור <span className="dc-contact-us__optional">לא חובה</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="כמה מילים על מה שחשוב לכם..."
            rows={3}
            disabled={isSubmitting}
          />
        </div>

        {error && (
          <div className="dc-contact-us__error" role="alert">
            <i className="fas fa-exclamation-circle"></i>
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="dc-contact-us__submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <i className="fas fa-spinner fa-spin"></i>
              שולח...
            </>
          ) : (
            <>
              <i className="fas fa-paper-plane"></i>
              חזרו אליי
            </>
          )}
        </button>
      </form>

      <div className="dc-contact-us__footer">
        <i className="fas fa-shield-alt"></i>
        <span>הפרטים נשלחים רק אלינו, לצורך חזרה אליכם</span>
      </div>
    </section>
  )
}

export default ContactUsSection
