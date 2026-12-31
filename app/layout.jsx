import '../src/styles.css'
import { DM_Sans, Manrope } from 'next/font/google'

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL('https://lmssocials.com'),
  title: 'LMS Socials | Social Media Services & Growth',
  description: 'Grow your social media presence with LMS Socials. Access reliable social media marketing services, boost engagement and manage your growth with ease.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'LMS Socials | Social Media Services & Growth',
    description: 'Grow your social media presence with LMS Socials. Access reliable social media marketing services, boost engagement and manage your growth with ease.',
    siteName: 'LMS Socials',
    url: 'https://lmssocials.com/',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'LMS Socials | Social Media Services & Growth',
    description: 'Grow your social media presence with LMS Socials. Access reliable social media marketing services, boost engagement and manage your growth with ease.',
  },
}

export default function RootLayout({ children }) {
  return <html lang='en' className={`${dmSans.variable} ${manrope.variable}`}><body>{children}</body></html>
}
