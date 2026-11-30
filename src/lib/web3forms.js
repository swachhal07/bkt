/* Email delivery for the site's forms through Web3Forms (web3forms.com).
   Set VITE_WEB3FORMS_KEY to the access key from the Web3Forms dashboard, in
   .env.local and on Vercel. The key is designed to be public — it can only
   send to the inbox it was created for. With no key, the forms fall back to
   opening the visitor's email app. */
const ENDPOINT = 'https://api.web3forms.com/submit'
const ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim()

export const mailEnabled = Boolean(ACCESS_KEY)

/**
 * Send one form submission as an email.
 *   subject  — the email's subject line
 *   fromName — the sender name shown in the inbox
 *   replyTo  — the visitor's email, so "Reply" goes straight to them
 *   fields   — ordered { Label: value } pairs that make up the email body
 *   botcheck — the form's honeypot value; Web3Forms drops the email if set
 */
export async function sendMail({ subject, fromName, replyTo, fields, botcheck = '' }) {
  if (!mailEnabled) throw new Error('Email sending is not set up (VITE_WEB3FORMS_KEY is not set).')
  const body = {
    access_key: ACCESS_KEY,
    subject,
    from_name: fromName,
    email: replyTo,
    botcheck,
    ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined && String(v).trim() !== '')),
  }
  let res
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the mail service. Check your connection and try again.')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || `Your message could not be sent (${res.status}).`)
  }
  return data
}
