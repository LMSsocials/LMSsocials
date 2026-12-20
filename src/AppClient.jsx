'use client'

import React, { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import {
  ArrowRight,
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronDown,
  CircleUserRound,
  Globe2,
  Gift,
  Eye,
  EyeOff,
  Instagram,
  LockKeyhole,
  Mail,
  Menu,
  MessageCircle,
  ShieldCheck,
  Snowflake,
  Star,
  TrendingUp,
  UserRound,
  X,
  Zap,
} from 'lucide-react'
import { authClient as supabase } from './lib/auth-client'
import heroImage from '../public/assets/boosting-hero-v3.png'
import logoImage from '../public/assets/lms-logo-clean.png'
import socialOrbitImage from '../public/assets/social-orbit.jpg'

const dashboardChunkRecoveryKey = 'lms-dashboard-chunk-recovery'

const Dashboard = dynamic(() => import('./Dashboard')
  .then((module) => {
    if (typeof window !== 'undefined') window.sessionStorage.removeItem(dashboardChunkRecoveryKey)
    return module
  })
  .catch((error) => {
    const message = String(error?.message || error)
    const isStaleChunk = error?.name === 'ChunkLoadError' || /failed to load chunk|loading chunk/i.test(message)
    if (typeof window !== 'undefined' && isStaleChunk) {
      const lastRecovery = Number(window.sessionStorage.getItem(dashboardChunkRecoveryKey) || 0)
      if (Date.now() - lastRecovery > 15_000) {
        window.sessionStorage.setItem(dashboardChunkRecoveryKey, String(Date.now()))
        window.location.reload()
        return new Promise(() => {})
      }
    }
    throw error
  }), {
  loading: () => <main className="auth-loading"><Logo /><span>Loading your dashboard...</span></main>,
})

const sessionRoutes = new Set(['#login', '#signup', '#admin/login', '#account'])

function routeNeedsSession(route) {
  return sessionRoutes.has(route) || route.startsWith('#account/')
}

const services = [
  {
    icon: TrendingUp,
    tag: 'BOOSTING',
    title: 'Social Boosting',
    description: 'Build momentum with reliable engagement made for creators, brands and growing businesses.',
    metric: 'Fast delivery',
    className: 'service-lime',
  },
  {
    icon: CircleUserRound,
    tag: 'ACCOUNTS',
    title: 'Quality Logs',
    description: 'Find carefully sourced digital accounts with clear details and responsive support.',
    metric: 'Verified quality',
    className: 'service-violet',
  },
  {
    icon: Globe2,
    tag: 'GLOBAL',
    title: 'Foreign Numbers',
    description: 'Get access to international numbers across popular regions, ready when you need them.',
    metric: 'Multiple countries',
    className: 'service-orange',
  },
]

const countries = [
  { flag: '🇺🇸', name: 'United States', code: '+1' },
  { flag: '🇬🇧', name: 'United Kingdom', code: '+44' },
  { flag: '🇨🇦', name: 'Canada', code: '+1' },
  { flag: '🇩🇪', name: 'Germany', code: '+49' },
]

function Logo() {
  return (
    <a className="logo" href="#top" aria-label="LMS Socials home">
      <span className="logo-mark">
        <span className="santa-hat" aria-hidden="true"><i /></span>
        <Image src={logoImage} alt="" sizes="74px" />
      </span>
      <span className="logo-word">SOCIALS</span>
    </a>
  )
}

const snowflakes = Array.from({ length: 14 }, (_, index) => index)

function ChristmasDecor() {
  return (
    <div className="christmas-decor" aria-hidden="true">
      <div className="snowfall">
        {snowflakes.map((flake) => (
          <i key={flake} style={{ '--left': `${(flake * 7.15 + 2) % 100}%`, '--delay': `${flake * -0.85}s`, '--duration': `${8 + (flake % 5) * 1.4}s` }} />
        ))}
      </div>
    </div>
  )
}

function AuthPage({ route }) {
  const isSignup = route === '#signup'
  const isAdminLogin = route === '#admin/login' || route === '#account/admin'
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)

  useEffect(() => {
    setEmail('')
    setMessage('')
    setRecoveryMode(false)
  }, [route])

  const switchMode = (mode) => {
    setEmail('')
    setMessage('')
    setRecoveryMode(false)
    window.location.hash = mode
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const formData = new FormData(event.currentTarget)
    const password = formData.get('password')

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: formData.get('name') },
            emailRedirectTo: window.location.origin + '/#login',
          },
        })
        if (error) throw error
        if (data.session) {
          window.location.hash = '#account'
        } else {
          setMessage('Account created. Check your email to confirm your address, then sign in.')
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw new Error('Invalid email or password.')
        if (isAdminLogin && !data.session?.user?.isAdmin) {
          await supabase.auth.signOut()
          throw new Error('This account does not have administrator access.')
        }
        window.location.hash = isAdminLogin ? '#account/admin' : '#account'
      }
    } catch (error) {
      setMessage(error.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordReset = async (event) => {
    event.preventDefault()
    if (!email) {
      setMessage('Enter the email address on your account.')
      return
    }
    setLoading(true)
    setMessage('')
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email)
      if (error) throw error
      setMessage(data.message)
    } catch (error) {
      setMessage(error.message || 'Password recovery is temporarily unavailable. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page christmas-auth">
      <section className="auth-shell shell">
        <div className="auth-form-panel">
          <div className="auth-card-top">
            <Logo />
            <a className="auth-back" href="#top"><ArrowLeft size={16} /> Back home</a>
          </div>
          {!recoveryMode && !isAdminLogin && <div className="auth-mode-tabs" role="tablist" aria-label="Account access">
            <button type="button" role="tab" aria-selected={!isSignup} className={!isSignup ? 'active' : ''} onClick={() => switchMode('#login')}>Sign In</button>
            <button type="button" role="tab" aria-selected={isSignup} className={isSignup ? 'active' : ''} onClick={() => switchMode('#signup')}>Create Account</button>
          </div>}
          <div className="auth-form-head">
            <span>{recoveryMode ? 'PASSWORD RECOVERY' : isSignup ? 'CREATE YOUR ACCOUNT' : isAdminLogin ? 'ADMINISTRATION' : 'WELCOME BACK'}</span>
            <h2>{recoveryMode ? 'Reset your password' : isSignup ? 'Create your account' : isAdminLogin ? 'Admin sign in' : 'Welcome back'}</h2>
            {recoveryMode
              ? <p>Remembered it? <button type="button" onClick={() => { setRecoveryMode(false); setMessage('') }}>Back to sign in</button></p>
              : <p>{isSignup ? 'Create your LMS Socials account and manage every service from one dashboard.' : 'Sign in to access your dashboard and manage your services.'}</p>}
          </div>

          <form className="auth-form" onSubmit={recoveryMode ? handlePasswordReset : handleSubmit}>
            {recoveryMode && <p className="auth-recovery-note">Enter the email address used for your LMS Socials account. We will send a secure link that expires after 30 minutes.</p>}
            {isSignup && !recoveryMode && (
              <div className="auth-field">
                <label className="auth-field-head" htmlFor="auth-name">Full name</label>
                <div className="auth-input"><UserRound /><input id="auth-name" name="name" type="text" placeholder="Your full name" autoComplete="name" required /></div>
              </div>
            )}
            <div className="auth-field">
              <label className="auth-field-head" htmlFor="auth-email">Email address</label>
              <div className="auth-input"><Mail /><input id="auth-email" name="email" type="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></div>
            </div>
            {!recoveryMode && <div className="auth-field">
              <div className="auth-field-head"><label htmlFor="auth-password">Password</label>{!isSignup && <button type="button" onClick={() => { setRecoveryMode(true); setMessage('') }}>Forgot?</button>}</div>
              <div className="auth-input"><LockKeyhole /><input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} minLength={8} autoComplete={isSignup ? 'new-password' : 'current-password'} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</button></div>
            </div>}
            {!recoveryMode && <div className="auth-options">
              <label className="auth-check"><input type="checkbox" required={isSignup} /><span>{isSignup ? 'I agree to the terms and privacy policy' : 'Remember me'}</span></label>
            </div>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : recoveryMode ? 'Send reset link' : isSignup ? 'Create my account' : 'Sign in'} {!loading && <ArrowRight size={18} />}</button>
            {message && <div className={`auth-message ${message === 'Invalid email or password.' ? 'error' : ''}`} role="status" aria-live="polite"><Check size={16} /> {message}</div>}
          </form>
          {!recoveryMode && isAdminLogin && <p className="auth-account-switch">Customer account? <button type="button" onClick={() => switchMode('#login')}>Customer login</button></p>}
          {!isAdminLogin && <p className="auth-security"><ShieldCheck size={14} /> Encrypted sign-in <span aria-hidden="true">•</span> Private account access</p>}
        </div>
      </section>
    </main>
  )
}

function ResetPasswordPage() {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleUpdate = async (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const password = formData.get('password')
    const confirmation = formData.get('confirmation')
    if (password !== confirmation) {
      setMessage('Passwords do not match.')
      return
    }
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Password updated. You can now sign in.')
      window.setTimeout(() => { window.location.hash = '#login' }, 1400)
    }
  }

  return (
    <main className="auth-page reset-page christmas-auth">
      <nav className="auth-nav shell"><Logo /><a className="auth-back" href="#login"><ArrowLeft size={16} /> Back to login</a></nav>
      <section className="reset-card">
        <span><LockKeyhole /></span>
        <small>SECURE RECOVERY</small>
        <h1>Choose a new password.</h1>
        <p>Use at least eight characters and keep it different from passwords used elsewhere.</p>
        <form onSubmit={handleUpdate}>
          <div className="auth-input"><LockKeyhole /><input name="password" type="password" placeholder="New password" minLength={8} required /></div>
          <div className="auth-input"><LockKeyhole /><input name="confirmation" type="password" placeholder="Confirm new password" minLength={8} required /></div>
          <button className="auth-submit" disabled={loading}>{loading ? 'Updating…' : 'Update password'} {!loading && <ArrowRight size={18} />}</button>
          {message && <div className="auth-message">{message}</div>}
        </form>
      </section>
    </main>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [route, setRoute] = useState('')
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [showWelcomeOffer, setShowWelcomeOffer] = useState(false)

  useEffect(() => {
    setRoute(window.location.hash)
    const handleRoute = () => setRoute(window.location.hash)
    window.addEventListener('hashchange', handleRoute)
    window.addEventListener('popstate', handleRoute)
    return () => {
      window.removeEventListener('hashchange', handleRoute)
      window.removeEventListener('popstate', handleRoute)
    }
  }, [])

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setAuthReady(true)
      setShowWelcomeOffer(event === 'SIGNED_IN' && !nextSession?.user?.isAdmin)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!routeNeedsSession(route) || authReady) return

    let cancelled = false
    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return
      setSession(data.session)
      setAuthReady(true)
    })

    return () => { cancelled = true }
  }, [route, authReady])

  const notify = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  const closeMenu = () => setMenuOpen(false)
  const openSignup = () => {
    setMenuOpen(false)
    setRoute('#signup')
    if (window.location.hash !== '#signup') window.history.pushState(null, '', '#signup')
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    const updateScroll = () => {
      const root = document.documentElement
      const y = window.scrollY
      root.style.setProperty('--phone-shift', y * -0.025 + 'px')
      root.style.setProperty('--art-shift', y * 0.035 + 'px')
      root.style.setProperty('--disc-shift', y * -0.035 + 'px')
      root.style.setProperty('--disc-rotate', -7 + y * 0.004 + 'deg')
      root.style.setProperty('--pill-one-shift', y * -0.07 + 'px')
      root.style.setProperty('--pill-two-shift', y * 0.045 + 'px')
      root.style.setProperty('--pill-three-shift', y * -0.025 + 'px')
    }
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  if (route === '#reset-password') {
    return <ResetPasswordPage />
  }

  const accountPage = route.startsWith('#account/') ? route.slice('#account/'.length) : null

  if (route === '#account/admin') {
    if (!authReady) return <main className="auth-loading"><Logo /><span>Loading administrator access...</span></main>
    if (!session?.user?.isAdmin) return <AuthPage route="#account/admin" />
    return <Dashboard route={route} session={session} showWelcomeOffer={false} onCloseWelcomeOffer={() => {}} onSignOut={async () => { await supabase.auth.signOut(); window.location.hash = '#admin/login' }} />
  }

  if (route === '#account' || ['boosting', 'numbers', 'logs', 'format', 'esim', 'tools', 'pictures', 'orders', 'fund'].includes(accountPage)) {
    if (!authReady) return <main className="auth-loading"><Logo /><span>Loading your account…</span></main>
    return session ? <Dashboard route={route} session={session} showWelcomeOffer={showWelcomeOffer} onCloseWelcomeOffer={() => setShowWelcomeOffer(false)} onSignOut={async () => { setShowWelcomeOffer(false); await supabase.auth.signOut(); window.location.hash = '#login' }} /> : <AuthPage route="#login" />
  }

  if (route === '#admin/login') {
    if (!authReady) return <main className="auth-loading"><Logo /><span>Loading administrator access...</span></main>
    if (session?.user?.isAdmin) return <Dashboard route="#account/admin" session={session} showWelcomeOffer={false} onCloseWelcomeOffer={() => {}} onSignOut={async () => { await supabase.auth.signOut(); window.location.hash = '#admin/login' }} />
    return <AuthPage route={route} />
  }

  if (route === '#login' || route === '#signup') {
    if (session) return <Dashboard route={route} session={session} showWelcomeOffer={showWelcomeOffer} onCloseWelcomeOffer={() => setShowWelcomeOffer(false)} onSignOut={async () => { setShowWelcomeOffer(false); await supabase.auth.signOut(); window.location.hash = '#login' }} />
    return <AuthPage route={route} />
  }

  return (
    <main id="top" className="christmas-site">
      <ChristmasDecor />
      <div className="holiday-banner">
        <span><Snowflake size={14} /> Christmas at LMS</span>
        <p>Festive season, serious growth.</p>
        <a href="#services">Unwrap our services <ArrowRight size={14} /></a>
      </div>
      <nav className="nav shell">
        <Logo />
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <a href="#services" onClick={closeMenu}>Services</a>
          <a href="#numbers" onClick={closeMenu}>Countries</a>
          <a href="#why-us" onClick={closeMenu}>Why us</a>
          <a href="#support" onClick={closeMenu}>Support</a>
          <button type="button" className="nav-cta mobile-cta" onClick={openSignup}>Get started <ArrowRight size={16} /></button>
        </div>
        <button type="button" className="nav-cta desktop-cta" onClick={openSignup}>Get started <ArrowRight size={16} /></button>
        <button className="menu-button" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
        <div className="christmas-lights" aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => <i key={index} />)}
        </div>
      </nav>

      <section className="hero shell">
        <div className="eyebrow"><span><Snowflake size={14} /></span> Sleigh your social goals</div>
        <h1>Make your social<br />presence <em>merry & loud.</em></h1>
        <p className="hero-copy">Premium digital services wrapped for the festive season. Powerful boosting, quality logs, and global numbers—all under one merry roof.</p>
        <div className="hero-actions">
          <button type="button" className="button primary" onClick={openSignup}><Gift size={18} /> Unwrap your growth <ArrowRight size={18} /></button>
        </div>
        <div className="trust-row">
          <div><span className="avatars"><i>J</i><i>D</i><i>A</i></span><span><b>2,000+</b> happy customers</span></div>
          <div className="rating"><span>★★★★★</span><b>4.9/5</b> average rating</div>
          <div><ShieldCheck size={19} /><b>Secure</b> & reliable</div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-wreath"><span>LMS</span></div>
          <div className="hero-blob" />
          <Image
            className="hero-person"
            src={heroImage}
            alt=""
            sizes="(max-width: 720px) 380px, 500px"
            quality={75}
            preload
          />
          <div className="hero-arrow">↗</div>
          <div className="hero-chip chip-boost">
            <span><TrendingUp /></span>
            <div><small>Boosting live</small><strong>+248% reach</strong></div>
          </div>
          <div className="hero-chip chip-logs">
            <span><CircleUserRound /></span>
            <div><small>Quality logs</small><strong>Ready to go</strong></div>
            <BadgeCheck />
          </div>
          <div className="hero-chip chip-number">
            <span className="flag">GB</span>
            <div><small>Foreign numbers</small><strong>40+ countries</strong></div>
            <Globe2 />
          </div>
          <div className="mini-social instagram-bubble"><Instagram /></div>
          <div className="mini-social facebook-bubble">
            <svg viewBox="0 0 24 24" role="img" aria-label="Facebook"><path fill="currentColor" d="M14 8.5V7c0-.8.5-1 1-1h2.8V2.1L14.4 2C10.9 2 9 4.1 9 7.7v.8H6v4.4h3V22h5v-9.1h3.4l.6-4.4H14Z" /></svg>
          </div>
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <div className="float-card card-growth">
            <span className="mini-icon"><TrendingUp /></span>
            <div><small>Growth this week</small><strong>+248%</strong></div>
            <span className="up">↗ 18.4%</span>
          </div>
          <div className="float-card card-order">
            <span className="status-dot"><Check size={16} /></span>
            <div><strong>Order complete</strong><small>Instagram • 10k followers</small></div>
          </div>
          <div className="social-art-card"><Image src={socialOrbitImage} alt="" sizes="(max-width: 720px) 190px, 255px" /></div>
          <div className="phone-card">
            <div className="phone-top"><Logo /><span>•••</span></div>
            <div className="phone-balance"><small>Available balance</small><strong>$1,280.50</strong><span>+12.5% this month</span></div>
            <div className="phone-grid">
              <div><TrendingUp /><span>Boost</span></div>
              <div><CircleUserRound /><span>Logs</span></div>
              <div><Globe2 /><span>Numbers</span></div>
            </div>
            <div className="phone-recent"><b>Recent orders</b><span>View all</span></div>
            <div className="phone-order"><Instagram /><div><b>Instagram Boost</b><small>10k followers</small></div><strong>$24.99</strong></div>
            <div className="phone-order"><Globe2 /><div><b>UK Number</b><small>United Kingdom</small></div><strong>$8.50</strong></div>
          </div>
        </div>
      </section>

      <section className="christmas-campaign section shell" aria-labelledby="christmas-campaign-title">
        <div className="campaign-shell">
          <div className="campaign-tree tree-left" aria-hidden="true"><i /><span /><span /><span /><span /></div>
          <div className="campaign-tree tree-right" aria-hidden="true"><i /><span /><span /><span /><span /></div>
          <div className="campaign-copy">
            <span><Gift /> 12 DAYS OF LMS</span>
            <h2 id="christmas-campaign-title">A little more <em>magic</em><br />for every move.</h2>
            <p>Discover festive picks built to help your brand stay visible, connected, and ready for the busiest season of the year.</p>
            <button className="button primary" type="button" onClick={openSignup}>Open your Christmas hub <ArrowRight size={18} /></button>
          </div>
          <div className="festive-picks">
            <article><span><TrendingUp /></span><small>CREATOR GIFT</small><h3>Holiday momentum</h3><p>Keep your festive campaigns moving with reliable social growth.</p></article>
            <article><span><Globe2 /></span><small>GLOBAL GREETINGS</small><h3>Connect worldwide</h3><p>Reach more regions with international numbers ready when needed.</p></article>
            <article><span><CircleUserRound /></span><small>FESTIVE PICK</small><h3>Quality accounts</h3><p>Find clearly listed digital accounts for your seasonal projects.</p></article>
          </div>
        </div>
      </section>

      <section className="scroll-story" aria-label="LMS Socials experience">
        <div className="story-sticky shell">
          <div className="story-copy">
            <h2>One plug.<br /><em>Every platform.</em></h2>
            <p>Your socials shouldn't sit still. Neither should your website.</p>
          </div>
          <div className="story-orbit" aria-hidden="true">
            <div className="story-disc"><Image src={socialOrbitImage} alt="" sizes="(max-width: 720px) 205px, (max-width: 960px) 260px, 330px" /></div>
            <div className="orbit-pill pill-one">Instagram <span>↗</span></div>
            <div className="orbit-pill pill-two">Facebook <span>+24K</span></div>
            <div className="orbit-pill pill-three">Global reach <Globe2 /></div>
          </div>
        </div>
      </section>

      <section className="services section shell" id="services">
        <div className="section-heading">
          <div><span className="kicker">GIFTS THAT KEEP GROWING</span><h2>One platform.<br /><em>Endless possibilities.</em></h2></div>
          <p>From building your online presence to connecting globally, LMS brings the essentials together—simple, fast, and reliable.</p>
        </div>
        <div className="service-grid">
          {services.map(({ icon: Icon, ...service }, index) => (
            <article className={`service-card ${service.className}`} key={service.title}>
              <div className="service-number">0{index + 1}</div>
              <div className="service-icon"><Icon /></div>
              <span className="service-tag">{service.tag}</span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <div className="service-footer"><span><BadgeCheck size={17} /> {service.metric}</span><button onClick={() => notify(`${service.title} catalogue coming next.`)} aria-label={`View ${service.title}`}><ArrowRight /></button></div>
            </article>
          ))}
        </div>
      </section>

      <section className="numbers section shell" id="numbers">
        <div className="number-panel">
          <div className="number-copy">
            <span className="kicker">GO GLOBAL</span>
            <h2>Your number.<br /><em>Anywhere.</em></h2>
            <p>Connect across borders with reliable international numbers for the regions that matter to you.</p>
            <ul><li><Check /> Instant setup</li><li><Check /> Private & secure</li><li><Check /> Helpful support</li></ul>
            <button className="button light" onClick={() => notify('Country catalogue coming next.')}>Browse all countries <ArrowRight size={18} /></button>
          </div>
          <div className="country-stack">
            {countries.map((country, i) => <div className="country-card" style={{ '--i': i }} key={country.name}><span className="flag">{country.flag}</span><div><b>{country.name}</b><small>Virtual number</small></div><strong>{country.code}</strong><ChevronDown /></div>)}
            <div className="available"><span><i /> Available now</span><b>40+ countries</b></div>
          </div>
        </div>
      </section>

      <section className="why section shell" id="why-us">
        <div className="section-heading centered"><div><span className="kicker">WHY LMS SOCIALS</span><h2>Built for <em>speed.</em><br />Backed by trust.</h2></div></div>
        <div className="reason-grid">
          <div><Zap /><h3>Quick delivery</h3><p>No dragging, no stories. Your order gets moving as soon as it lands.</p></div>
          <div><ShieldCheck /><h3>Quality first</h3><p>We prioritize dependable services and clear product information.</p></div>
          <div><MessageCircle /><h3>Real support</h3><p>Need a hand? Speak to a real person who actually wants to help.</p></div>
          <div><Star /><h3>Made to impress</h3><p>A smooth experience from the first click to your completed order.</p></div>
        </div>
      </section>

      <section className="cta-section shell" id="support">
        <div className="cta-inner">
          <span className="kicker">YOUR CHRISTMAS GROWTH STORY</span>
          <h2>Make the season<br /><em>bright & busy.</em></h2>
          <p>Join thousands using LMS Socials to grow faster and connect further.</p>
            <a className="button primary" href="#login">Start your first order <ArrowRight size={18} /></a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main shell">
          <div className="footer-brand">
            <Logo />
            <p>Your reliable plug for social growth, quality digital accounts, and global numbers.</p>
            <a href="mailto:hello@lmssocials.com">hello@lmssocials.com <ArrowRight size={15} /></a>
          </div>
          <div className="footer-column">
            <span>Services</span>
            <a href="#services">Social boosting</a>
            <a href="#services">Quality logs</a>
            <a href="#numbers">Foreign numbers</a>
          </div>
          <div className="footer-column">
            <span>Company</span>
            <a href="#why-us">Why LMS</a>
            <a href="#numbers">Countries</a>
            <a href="#top">Back to top</a>
          </div>
          <div className="footer-promise">
            <ShieldCheck />
            <div><strong>Built around trust.</strong><p>Clear service, secure orders, and real human support.</p></div>
          </div>
        </div>
        <div className="footer-bottom shell">
          <span>© 2026 LMS Socials. All rights reserved.</span>
          <span>Built for growth. Designed for trust.</span>
        </div>
      </footer>
      {toast && <div className="toast"><Check size={17} /> {toast}</div>}
    </main>
  )
}

export default App
