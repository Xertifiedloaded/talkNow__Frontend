export const CATEGORIES = [
  'General',
  'Money & Banking',
  'Housing',
  'Education',
  'Jobs & Careers',
  'Tech',
  'Government & ID',
  'Health',
  'Transport',
] as const

export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_BLURBS: Record<Category, string> = {
  General: 'Everything else worth asking.',
  'Money & Banking': 'Fees, transfers, savings, and tricks to watch for.',
  Housing: 'Rent, landlords, agents, and moving.',
  Education: 'School, exams, scholarships, and applications.',
  'Jobs & Careers': 'Applications, interviews, offers, and pay.',
  Tech: 'Phones, SIMs, apps, and getting things fixed.',
  'Government & ID': 'Passports, permits, registrations, and paperwork.',
  Health: 'Clinics, pharmacies, HMOs, and costs.',
  Transport: 'Buses, flights, deliveries, and routes.',
}

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}
