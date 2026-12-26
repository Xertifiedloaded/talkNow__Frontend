import { Analytics } from '@vercel/analytics/next'
import { Manrope, Plus_Jakarta_Sans } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://whatnow.vercel.app'),
  title: {
    default: 'WhatNow — Real answers from people who have been there',
    template: '%s · WhatNow',
  },
  description:
    'WhatNow is a Nigerian community question-and-answer forum. Ask the question you have been searching at midnight and get practical answers from members who have already been through it.',
  applicationName: 'WhatNow',
  keywords: ['Nigeria', 'community', 'questions and answers', 'advice', 'forum', 'WhatNow'],
  openGraph: {
    title: 'WhatNow — Real answers from people who have been there',
    description:
      'Ask the question you have been searching at midnight. Get practical answers from Nigerians who have already been through it.',
    siteName: 'WhatNow',
    type: 'website',
    locale: 'en_NG',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WhatNow — Real answers from people who have been there',
    description: 'Ask plainly. Get real answers. Pass it on.',
  },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f1f4ee',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${manrope.variable} ${jakarta.variable} bg-background`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
