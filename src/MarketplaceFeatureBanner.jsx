'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, Download, FileText, Layers3, Link2, QrCode, Sparkles, Wifi, Zap } from 'lucide-react'
import bentoReferenceImage from '../public/assets/bento-reference.jpg'
import picturesBannerImage from '../public/assets/working-pictures-banner.jpg'
import socialOrbitImage from '../public/assets/social-orbit.jpg'
import toolsBannerImage from '../public/assets/working-tools-banner.jpg'

const content = {
  pictures: {
    eyebrow: 'VISUALS THAT WORK',
    title: 'The right picture changes everything.',
    description: 'Preview polished, ready-to-use visuals and unlock the full-quality file the moment you buy.',
    action: 'Explore pictures',
    targetId: 'pictures-catalog',
    DetailIcon: Layers3,
    image: picturesBannerImage,
    status: 'Full quality',
  },
  tools: {
    eyebrow: 'TOOLS THAT DELIVER',
    title: 'Better tools. Smoother work.',
    description: 'Browse curated working websites, unlock private access and keep every purchased tool close.',
    action: 'Explore tools',
    targetId: 'tools-catalog',
    DetailIcon: Link2,
    image: toolsBannerImage,
    status: 'Private access',
  },
  esim: {
    eyebrow: 'CONNECTION WITHOUT BORDERS',
    title: 'Stay connected. Wherever you land.',
    description: 'Choose the duration that fits your trip, pay securely and receive your eSIM QR code through our assisted delivery flow.',
    action: 'View eSIM plans',
    targetId: 'esim-catalog',
    MainIcon: Wifi,
    DetailIcon: QrCode,
    status: 'QR delivery',
  },
  format: {
    eyebrow: 'READY-TO-USE RESOURCES',
    title: 'The right format, ready when you are.',
    description: 'Browse practical PDF and text resources, purchase securely and keep every unlocked file in your private library.',
    action: 'Browse formats',
    targetId: 'format-catalog',
    MainIcon: FileText,
    DetailIcon: Download,
    status: 'Instant download',
  },
}

const pictureSlides = [
  content.pictures,
  {
    ...content.pictures,
    eyebrow: 'STOP-SCROLLING ENERGY',
    title: 'Visuals made to get noticed.',
    description: 'Fresh social-ready artwork with the polish to make your next post feel impossible to ignore.',
    image: socialOrbitImage,
    status: 'Social ready',
  },
  {
    ...content.pictures,
    eyebrow: 'DESIGNED TO CONVERT',
    title: 'Big ideas. Ready to post.',
    description: 'Explore sharp layouts and expressive visuals built to make every campaign feel more intentional.',
    image: bentoReferenceImage,
    status: 'Curated daily',
  },
]

function FeatureSlide({ item, index }) {
  const { MainIcon, DetailIcon } = item
  return <article className={`marketplace-feature-slide feature-slide-${index}`}>
    <div className='marketplace-feature-copy'>
      <span><Sparkles /> {item.eyebrow}</span>
      <h2>{item.title}</h2>
      <p>{item.description}</p>
      <button type='button' onClick={() => document.getElementById(item.targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{item.action}<ArrowRight /></button>
    </div>
    <div className='marketplace-feature-art' aria-hidden='true'>
      <i className='feature-orbit orbit-one' /><i className='feature-orbit orbit-two' />
      <span className='feature-spark spark-one' /><span className='feature-spark spark-two' />
      {item.image
        ? <div className='marketplace-feature-photo'><span>{String(index + 1).padStart(2, '0')} / CURATED</span><Image src={item.image} alt='' sizes='(max-width: 720px) 210px, 260px' /></div>
        : <div className='feature-tile main'><MainIcon /></div>}
      <div className='feature-tile detail'><DetailIcon /></div>
      <div className='feature-live-pill'><i /><span><small>READY NOW</small><b>{item.status}</b></span><Zap /></div>
    </div>
  </article>
}

export default function MarketplaceFeatureBanner({ variant }) {
  const item = content[variant]
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    if (variant !== 'pictures') return undefined
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % pictureSlides.length), 3200)
    return () => window.clearInterval(timer)
  }, [variant])

  if (variant === 'pictures') return <section className='marketplace-feature-banner marketplace-feature-pictures marketplace-feature-carousel' aria-label='Working pictures highlights' aria-roledescription='carousel'>
    <div className='marketplace-feature-track' style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
      {pictureSlides.map((slide, index) => <FeatureSlide key={slide.eyebrow} item={slide} index={index} />)}
    </div>
    <button className='marketplace-feature-arrow previous' type='button' aria-label='Previous picture highlight' onClick={() => setActiveSlide((current) => (current - 1 + pictureSlides.length) % pictureSlides.length)}><ArrowLeft /></button>
    <button className='marketplace-feature-arrow next' type='button' aria-label='Next picture highlight' onClick={() => setActiveSlide((current) => (current + 1) % pictureSlides.length)}><ArrowRight /></button>
    <div className='marketplace-feature-dots' role='tablist' aria-label='Choose picture highlight'>{pictureSlides.map((slide, index) => <button key={slide.eyebrow} type='button' role='tab' aria-selected={index === activeSlide} aria-label={`Show highlight ${index + 1}`} className={index === activeSlide ? 'active' : ''} onClick={() => setActiveSlide(index)} />)}</div>
    <span className='marketplace-feature-progress' aria-hidden='true' key={`progress-${activeSlide}`} />
  </section>

  return <section className={`marketplace-feature-banner marketplace-feature-${variant}`} aria-label={`${variant} marketplace introduction`}><FeatureSlide item={item} index={0} /></section>
}
