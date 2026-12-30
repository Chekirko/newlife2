'use client'

import { useEffect, useRef, useState } from 'react'
import { submitContact } from '../actions'
import { CONTACT_LIMITS, type ContactResult, type ContactValues } from '../form-model'

const topics = ['Молитовна підтримка', 'Загальні питання']
const emptyForm: ContactValues = { name: '', email: '', subject: '', message: '' }
const inputClass = 'w-full px-4 py-3 rounded-lg border border-gray-600 bg-white text-[1rem] leading-[1.4286] text-gray-800 placeholder:text-gray-500 focus:border-primary-text focus:ring-2 focus:ring-primary-text transition-colors aria-invalid:border-danger'
const labelClass = 'block text-sm font-medium text-gray-800 mb-1.5'

export function ContactForm({ email }: { email: string }) {
  const [formData, setFormData] = useState(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<ContactResult | null>(null)
  const [keepSubject, setKeepSubject] = useState(false)
  const noticeRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const submitting = useRef(false)

  useEffect(() => {
    if (isSubmitting || !result) return
    if (!result.fieldErrors) {
      noticeRef.current?.focus()
      return
    }
    const field = Object.keys(result.fieldErrors)[0]
    formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus()
  }, [result, isSubmitting])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.target.name === 'subject') setKeepSubject(false)
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setResult(null)
  }

  const chooseTopic = (subject: string) => {
    const custom = !!formData.subject.trim() && !topics.includes(formData.subject)
    setKeepSubject(custom)
    setResult(null)
    if (custom) {
      formRef.current?.querySelector<HTMLInputElement>('#contact-subject')?.select()
      return
    }
    setFormData(prev => ({ ...prev, subject }))
    formRef.current?.querySelector<HTMLTextAreaElement>('#contact-message')?.focus()
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting.current) return
    submitting.current = true
    const data = new FormData(e.currentTarget)
    setIsSubmitting(true)
    setKeepSubject(false)
    setResult(null)

    try {
      const response = await submitContact(data)
      setResult(response)
      if (response.status === 'success') {
        setFormData(emptyForm)
      }
    } catch {
      setResult({ status: 'error', message: 'Не вдалося надіслати повідомлення. Перевірте з’єднання та спробуйте ще раз.' })
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <div>
        <h2 className="section-title mb-4 md:max-w-[9em]">Зв’язатися з нами</h2>
        <p className="section-intro mb-0">Якщо у вас є запитання чи потреба в молитві, напишіть нам.</p>
        <div
          role="group" aria-label="Підставити тему звернення"
          className="contact-topics mt-[18px] flex flex-wrap gap-x-4 md:flex-col md:items-start [@media(scripting:none)]:hidden"
        >
          {topics.map(topic => (
            <button
              key={topic} type="button" disabled={isSubmitting}
              aria-pressed={formData.subject === topic} onClick={() => chooseTopic(topic)}
            >
              {topic}<span aria-hidden="true">{formData.subject === topic ? '✓' : '→'}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <noscript>
          <p className="text-gray-800">
            Для надсилання форми потрібен JavaScript. Напишіть нам на{' '}
            <a href={`mailto:${email}`} className="text-primary-text underline wrap-anywhere">{email}</a>.
          </p>
        </noscript>
        <p className="mb-4 [@media(scripting:none)]:hidden">Усі поля обов’язкові.</p>
        <div ref={noticeRef} tabIndex={result && !result.fieldErrors ? -1 : undefined}>
          <div role="status" aria-live="polite" aria-atomic="true">
            {keepSubject && <p>Вашу тему збережено. За потреби змініть її в полі «Тема».</p>}
            {result?.status === 'success' && (
              <p className="mb-6 px-4 py-3 rounded-lg text-sm font-medium bg-gray-100 text-primary-text border border-primary-text">
                {result.message}
              </p>
            )}
          </div>
          <div role="alert" aria-live="assertive" aria-atomic="true">
            {result?.status === 'error' && (
              <p className="mb-6 px-4 py-3 rounded-lg text-sm text-gray-800 border border-danger">
                {result.message}
              </p>
            )}
          </div>
        </div>

        <form ref={formRef} method="post" onSubmit={handleSubmit} className="space-y-4 [@media(scripting:none)]:hidden" aria-busy={isSubmitting}>
          <fieldset disabled={isSubmitting} className="space-y-4">
            <legend className="sr-only">Ваше звернення</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className={labelClass}>Ваше ім’я</label>
                <input
                  id="contact-name" type="text" name="name" autoComplete="name"
                  value={formData.name} onChange={handleChange}
                  required maxLength={CONTACT_LIMITS.name} className={inputClass}
                  aria-invalid={!!result?.fieldErrors?.name}
                  aria-describedby={result?.fieldErrors?.name ? 'contact-name-error' : undefined}
                />
                {result?.fieldErrors?.name && <p id="contact-name-error" className="mt-1 text-sm text-gray-800">{result.fieldErrors.name}</p>}
              </div>
              <div>
                <label htmlFor="contact-email" className={labelClass}>E-mail</label>
                <input
                  id="contact-email" type="email" name="email" autoComplete="email"
                  value={formData.email} onChange={handleChange}
                  required maxLength={CONTACT_LIMITS.email} className={inputClass}
                  aria-invalid={!!result?.fieldErrors?.email}
                  aria-describedby={result?.fieldErrors?.email ? 'contact-email-error' : undefined}
                />
                {result?.fieldErrors?.email && <p id="contact-email-error" className="mt-1 text-sm text-gray-800">{result.fieldErrors.email}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className={labelClass}>Тема</label>
              <input
                id="contact-subject" type="text" name="subject"
                value={formData.subject} onChange={handleChange}
                required maxLength={CONTACT_LIMITS.subject} className={inputClass}
                aria-invalid={!!result?.fieldErrors?.subject}
                aria-describedby={result?.fieldErrors?.subject ? 'contact-subject-error' : undefined}
              />
              {result?.fieldErrors?.subject && <p id="contact-subject-error" className="mt-1 text-sm text-gray-800">{result.fieldErrors.subject}</p>}
            </div>

            <div>
              <label htmlFor="contact-message" className={labelClass}>Ваше повідомлення</label>
              <textarea
                id="contact-message" name="message" value={formData.message} onChange={handleChange}
                rows={6} required maxLength={CONTACT_LIMITS.message} className={`${inputClass} resize-y`}
                aria-invalid={!!result?.fieldErrors?.message}
                aria-describedby={result?.fieldErrors?.message ? 'contact-message-error' : undefined}
              />
              {result?.fieldErrors?.message && <p id="contact-message-error" className="mt-1 text-sm text-gray-800">{result.fieldErrors.message}</p>}
            </div>

            <div hidden aria-hidden="true">
              <label htmlFor="contact-website">Залиште це поле порожнім</label>
              <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" maxLength={200} />
            </div>

            <p className="text-[.875rem] leading-normal text-gray-600">
              Ваше ім’я, email і повідомлення будуть передані церкві для відповіді на звернення.
            </p>

            <button type="submit" disabled={isSubmitting}
              className="btn btn-grad max-md:w-full whitespace-normal py-3 text-base font-semibold disabled:opacity-60 disabled:cursor-not-allowed">
              {isSubmitting ? 'Надсилається...' : 'Надіслати повідомлення'}
            </button>
          </fieldset>
        </form>
      </div>
    </>
  )
}
