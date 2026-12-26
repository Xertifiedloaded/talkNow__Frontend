import type { ModerationOutcome } from './types'

export type ModerationDecision = {
  commentId: string
  action: ModerationOutcome['action']
  revisedText: string
  reason: string
}

export type LocalComment = { id: string; content: string }

const HIDE_RULES: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /\b(send|share|give|drop|reply with)\b[^.!?\n]{0,40}\b(bvn|otp|pin|card details|password|passcode)\b/i,
    reason: 'Asks another member for sensitive details like a BVN, OTP, or PIN.',
  },
  {
    pattern: /\b(bvn|otp|card details|atm pin|password)\b[^.!?\n]{0,30}\b(send|share|confirm|needed|required)\b/i,
    reason: 'Asks another member for sensitive details like a BVN, OTP, or PIN.',
  },
  {
    pattern: /\b(pay|send)\b[^.!?\n]{0,35}\b(fee|money|deposit)\b[^.!?\n]{0,35}\b(to (get|receive|unlock|release|verify)|for (the )?(job|loan|verification|activation|delivery|prize))\b/i,
    reason: 'Pushes an advance-fee or fake job or loan payment.',
  },
  {
    pattern: /\b(double|triple|multiply) your money\b|\bguaranteed (profit|returns?|returns on investment)\b|\bforex (mentor|signal)\b/i,
    reason: 'Promises guaranteed returns, a common investment scam pattern.',
  },
  {
    pattern: /\b(you have won|you've won|claim your (prize|reward)|gift card|western union|bitcoin giveaway)\b/i,
    reason: 'Matches a prize or money-transfer scam script.',
  },
  {
    pattern: /\b(kill|beat|hurt|deal with) (you|him|her|them)\b|\b(i will|i'll) find you\b/i,
    reason: 'Contains a threat.',
  },
  {
    pattern: /\b(idiot|moron|imbecile|bastard|olodo|dumb|stupid|worthless)\b/i,
    reason: 'Contains an insult directed at a person.',
  },
]

const CONTACT_RULES: { pattern: RegExp; label: string }[] = [
  { pattern: /(?:\+?234|0)[\s-]?[789](?:[\s-]?\d){9}\b/g, label: 'a phone number' },
  { pattern: /(?:\+?\d[\s-]?){10,13}\b/g, label: 'a long number that looks like a phone or account number' },
  { pattern: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, label: 'an email address' },
  { pattern: /\b(?:https?:\/\/|www\.)[^\s]+/gi, label: 'a link' },
  { pattern: /\b[a-z0-9-]+\.(?:com|ng|net|org|io|co|info|xyz|link|shop)(?:\/[^\s]*)?\b/gi, label: 'a link' },
  {
    pattern: /\b(?:acct|account|acc)\s*(?:no\.?|number|#)?\s*[:\-]?\s*\d{8,12}\b/gi,
    label: 'a bank account number',
  },
]

function tidy(text: string): string {
  return text
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/\(\s*\)|\[\s*\]/g, '')
    .replace(/\s*[-–—]\s*(?=[,.!?]|$)/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Deterministic fallback used whenever the AI Gateway is unavailable, so moderation
 * never silently stops working.
 */
export function moderateCommentsLocally(comments: LocalComment[]): ModerationDecision[] {
  return comments.map(comment => moderateOne(comment))
}

function moderateOne(comment: LocalComment): ModerationDecision {
  for (const rule of HIDE_RULES) {
    if (rule.pattern.test(comment.content)) {
      return { commentId: comment.id, action: 'hide', revisedText: '', reason: rule.reason }
    }
  }

  const removed = new Set<string>()
  let cleaned = comment.content
  for (const rule of CONTACT_RULES) {
    if (rule.pattern.test(cleaned)) {
      removed.add(rule.label)
      cleaned = cleaned.replace(rule.pattern, ' ')
    }
    rule.pattern.lastIndex = 0
  }

  if (removed.size === 0) {
    return { commentId: comment.id, action: 'keep', revisedText: '', reason: 'No problems found.' }
  }

  cleaned = tidy(cleaned)
  const words = cleaned.split(/\s+/).filter(Boolean).length

  if (cleaned.length < 25 || words < 5) {
    return {
      commentId: comment.id,
      action: 'hide',
      revisedText: '',
      reason: 'Only contained contact details or links, with no useful guidance left.',
    }
  }

  return {
    commentId: comment.id,
    action: 'sanitize',
    revisedText: cleaned,
    reason: `Removed ${Array.from(removed).join(' and ')} so members are not sent off-platform.`,
  }
}
