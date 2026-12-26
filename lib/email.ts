type EmailMessage = {
  to: string
  subject: string
  text: string
  html: string
}

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY)
}

/**
 * Sends a transactional email through Resend when RESEND_API_KEY is configured.
 * Returns false when email delivery is unavailable so callers can fall back
 * to showing the code or link in non-production environments.
 */
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false

  const from = process.env.RESEND_FROM_EMAIL?.trim() || process.env.EMAIL_FROM?.trim() || 'WhatNow <onboarding@resend.dev>'

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
      cache: 'no-store',
    })

    if (!response.ok) {
      console.error('[email] Resend rejected the message with status', response.status)
      return false
    }

    return true
  } catch (error) {
    console.error('[email] Failed to send message', error instanceof Error ? error.message : error)
    return false
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
