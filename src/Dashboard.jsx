import React, { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import {
  ArrowLeft, ArrowRight, Bell, BriefcaseBusiness, Building2, Check, CircleUserRound, Clock3, Copy, Eye, EyeOff, FileText, Globe2, Grid2X2, ImageIcon,
  Gem, History, LoaderCircle, LogOut, Menu, PackageCheck, Plus, ReceiptText, Send, ShieldCheck, Snowflake, Sparkles, TrendingUp, WalletCards, Wifi, Wrench, X,
} from 'lucide-react'
import logoImage from '../public/assets/lms-logo-clean.png'
import { formatDeliveredCredential } from '../lib/delivery-credentials'

const MarketplaceLoading = () => <section className='dash-catalog'><div className='fund-loading'><LoaderCircle className='spin' /><span>Loading marketplace...</span></div></section>
const LogsMarketplace = dynamic(() => import('./LogsMarketplace'), { loading: MarketplaceLoading })
const BoostMarketplace = dynamic(() => import('./BoostMarketplace'), { loading: MarketplaceLoading })
const NumbersMarketplace = dynamic(() => import('./NumbersMarketplace'), { loading: MarketplaceLoading })
const FormatMarketplace = dynamic(() => import('./FormatMarketplace'), { loading: MarketplaceLoading })
const EsimMarketplace = dynamic(() => import('./EsimMarketplace'), { loading: MarketplaceLoading })
const ToolsMarketplace = dynamic(() => import('./ToolsMarketplace'), { loading: MarketplaceLoading })
const PicturesMarketplace = dynamic(() => import('./PicturesMarketplace'), { loading: MarketplaceLoading })
const AdminPanel = dynamic(() => import('./AdminPanel'), { loading: MarketplaceLoading })

const catalog = {
  boosting: [
    ['Instagram Growth', 'Followers package', '$4.50', '+248%'],
    ['TikTok Momentum', 'Views and likes', '$3.20', 'Fast'],
    ['YouTube Reach', 'High-retention views', '$6.00', 'Stable'],
  ],
  logs: [
    ['Instagram Account', 'Aged profile', '$18.00', 'Verified'],
    ['Facebook Account', 'Marketplace ready', '$22.00', 'Limited'],
    ['Gmail Account', 'Fresh setup', '$3.50', 'New'],
  ],
  format: [],
  esim: [
    ['1 Month', 'Short-term eSIM access', '', 'Flexible'],
    ['3 Months', 'Extended eSIM access', '', 'Popular'],
    ['6 Months', 'Long-term eSIM access', '', 'Best value'],
  ],
  tools: [],
  pictures: [],
  numbers: [
    ['United States', '+1 private number', '$8.50', 'Live'],
    ['United Kingdom', '+44 private number', '$9.00', 'Live'],
    ['Canada', '+1 private number', '$8.00', 'Live'],
  ],
}

const serviceMeta = {
  boosting: { label: 'Boost account', icon: TrendingUp },
  logs: { label: 'Buy logs', icon: CircleUserRound },
  numbers: { label: 'Foreign number', icon: Globe2 },
  format: { label: 'Buy format', icon: BriefcaseBusiness },
  esim: { label: 'Buy eSIM', icon: Wifi },
  tools: { label: 'Working Tools', icon: Wrench, hideMeta: true },
  pictures: { label: 'Working Pictures', icon: ImageIcon, hideMeta: true },
  admin: { label: 'Admin uploads', icon: ShieldCheck },
}
const serviceOrder = ['logs', 'boosting', 'numbers', 'format', 'esim', 'tools', 'pictures']
const festiveServiceCopy = {
  boosting: ['BOOSTING', 'Social Boosting', 'Build momentum with reliable engagement.', 'Fast delivery'],
  logs: ['ACCOUNTS', 'Quality Logs', 'Find carefully sourced digital accounts.', 'Verified quality'],
  numbers: ['GLOBAL', 'Foreign Numbers', 'Get access to international numbers.', 'Multiple countries'],
  format: ['FILES', 'Buy Format', 'Get ready-to-use digital files.', 'Instant delivery'],
  esim: ['CONNECTIVITY', 'eSIM Plans', 'Stay connected with flexible eSIM access.', 'Flexible plans'],
  tools: ['TOOLS', 'Working Tools', 'Useful tools for your everyday workflow.', 'Ready to use'],
  pictures: ['CREATIVE', 'Working Pictures', 'Explore useful visual assets and pictures.', 'Quality assets'],
}
const deliveredStatuses = new Set(['delivered', 'completed'])
const notificationKey = (order) => order ? `${order.type}:${order.id}:${order.status}` : ''
const noop = () => {}

const orderSources = [
  ['/api/voucher-orders', (payload) => payload.orders || []],
  ['/api/format-orders', (payload) => payload.orders || []],
  ['/api/number-orders', (payload) => payload.orders || []],
  ['/api/boosting-orders', (payload) => payload.orders || []],
  ['/api/esim-orders', (payload) => payload.orders || []],
  ['/api/tools', (payload) => payload.orders || []],
  ['/api/pictures', (payload) => payload.orders || []],
]

function orderDate(value) {
  if (!value) return 'Recently'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Recently' : date.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })
}

const orderStatus = (value) => String(value || 'processing').replaceAll('_', ' ')
const numberHistoryStatus = (order) => {
  if (order.smsCode || order.status === 'completed') return 'OTP received'
  if (order.status === 'refunded') return 'OTP not received'
  if (String(order.status).startsWith('cancel_')) return 'Cancellation pending'
  if (order.status === 'active') return 'Waiting for OTP'
  return 'Processing'
}

const fullNaira = (value) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(value || 0))

export default function Dashboard({ route, session, onSignOut, showWelcomeOffer = false, onCloseWelcomeOffer = noop }) {
  const page = route.startsWith('#account/') ? route.slice('#account/'.length) : 'overview'
  const activeService = serviceMeta[page] ? page : null
  const isOrdersPage = page === 'orders'
  const isFundingPage = page === 'fund'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mobileMenuToggleRef = useRef(null)
  const mobileMenuRef = useRef(null)
  const mobileMenuWasOpenRef = useRef(false)
  const user = session.user
  const [balance, setBalance] = useState(Number(user.balance || 0))
  const [balanceVisible, setBalanceVisible] = useState(true)
  const [fundState, setFundState] = useState('idle')
  const [fundMessage, setFundMessage] = useState('')
  const [fundAccount, setFundAccount] = useState(null)
  const [accountCopied, setAccountCopied] = useState(false)
  const [fundGuideOpen, setFundGuideOpen] = useState(false)
  const [insufficientBalanceOpen, setInsufficientBalanceOpen] = useState(false)
  const [orders, setOrders] = useState([])
  const [ordersState, setOrdersState] = useState('idle')
  const orderRequestRef = useRef(null)
  const [copiedOrderId, setCopiedOrderId] = useState('')
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [offerSeconds, setOfferSeconds] = useState(5 * 60)
  const [seenNotificationKeys, setSeenNotificationKeys] = useState(() => {
    const storageKey = `lms-notifications-seen:${user.id}`
    try {
      const stored = localStorage.getItem(storageKey)
      if (!stored) return []
      const parsed = JSON.parse(stored)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      try {
        const legacyKey = localStorage.getItem(storageKey)
        return legacyKey ? [legacyKey] : []
      } catch { return [] }
    }
  })
  const name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Customer'
  const firstName = name.trim().split(/\s+/)[0]
  const ActiveIcon = activeService ? serviceMeta[activeService].icon : TrendingUp
  const loadOrders = useCallback(async ({ quiet = false } = {}) => {
    orderRequestRef.current?.abort()
    const controller = new AbortController()
    orderRequestRef.current = controller
    if (!quiet) setOrdersState('loading')
    try {
      const results = await Promise.allSettled(orderSources.map(async ([url, selectItems]) => {
        const response = await fetch(url, { cache: 'no-store', signal: controller.signal })
        const payload = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(payload.message || 'Unable to load orders')
        return selectItems(payload)
      }))
      if (controller.signal.aborted) return
      if (results.every((result) => result.status === 'rejected')) throw new Error('Unable to load orders')
      const [logs, files, numbers, boosts, esims, tools, pictures] = results.map((result) => result.status === 'fulfilled' ? result.value : [])
      const combined = [
        ...logs.map((order) => ({ id: order._id, type: 'Log', item: order.productTitle || order.brand || 'Log product', status: order.status || 'processing', createdAt: order.createdAt, code: formatDeliveredCredential({ code: order.code, productTitle: order.productTitle, brand: order.brand, source: order.source }), quantity: order.quantity || 1, brand: order.brand || 'Marketplace', source: order.source || 'managed', loginInstructions: order.loginInstructions || [] })),
        ...files.map((order) => ({ id: order._id, type: 'File', item: order.title || order.fileName || 'Download', status: order.status || 'delivered', createdAt: order.createdAt })),
        ...numbers.map((order) => ({ id: order._id, type: 'Number', item: order.phoneNumber || 'Confirming number', status: order.status || 'processing', createdAt: order.createdAt, phoneNumber: order.phoneNumber || '', serviceName: order.serviceName || order.serviceCode || 'Virtual number', countryName: order.countryName || '', smsCode: order.smsCode || '', priceKobo: order.sellingPriceKobo || 0 })),
        ...boosts.map((order) => ({ id: order._id, type: 'Boosting', item: order.serviceName || 'Social media boost', status: order.status || 'pending', createdAt: order.createdAt })),
        ...esims.map((order) => ({ id: order._id, type: 'eSIM', item: `${order.planName || 'Plan'} eSIM`, status: order.status || 'awaiting_code', createdAt: order.createdAt })),
        ...tools.map((order) => ({ id: order._id, type: 'Tool', item: order.name || 'Working tool', status: order.status || 'delivered', createdAt: order.createdAt })),
        ...pictures.map((order) => ({ id: order._id, type: 'Picture', item: order.title || 'Working picture', status: order.status || 'delivered', createdAt: order.createdAt })),
      ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      setOrders(combined)
      setOrdersState('success')
    } catch {
      if (controller.signal.aborted) return
      setOrdersState('error')
    } finally {
      if (orderRequestRef.current === controller) orderRequestRef.current = null
    }
  }, [])

  const loadFundingAccount = useCallback(async () => {
    setFundState('loading')
    setFundMessage('')
    try {
      const response = await fetch('/api/payments/pocketfi/account', { cache: 'no-store' })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Unable to load account details')
      if (payload.account) {
        setFundAccount(payload.account)
        setFundState('idle')
        return
      }
      const createResponse = await fetch('/api/payments/pocketfi/account', { method: 'POST' })
      const created = await createResponse.json().catch(() => ({}))
      if (!createResponse.ok) throw new Error(created.message || 'Unable to generate account')
      setFundAccount(created.account)
      setFundState('success')
    } catch (error) {
      setFundState('error')
      setFundMessage(error instanceof Error ? error.message : 'Unable to load account details')
    }
  }, [])

  useEffect(() => {
    if (!showWelcomeOffer) return undefined
    setOfferSeconds(5 * 60)
    const timer = window.setInterval(() => setOfferSeconds((current) => {
      if (current <= 1) {
        window.clearInterval(timer)
        onCloseWelcomeOffer()
        return 0
      }
      return current - 1
    }), 1000)
    return () => window.clearInterval(timer)
  }, [showWelcomeOffer, onCloseWelcomeOffer])

  useEffect(() => {
    if (isFundingPage) setFundGuideOpen(true)
  }, [isFundingPage])

  function openOrderHistory() {
    setMobileMenuOpen(false)
    setNotificationOpen(false)
    window.location.hash = '#account/orders'
  }

  function updateMobileDrawerPosition() {
    const nav = mobileMenuToggleRef.current?.closest('.dash-nav')
    if (!nav || !mobileMenuRef.current) return
    const navBounds = nav.getBoundingClientRect()
    nav.style.setProperty('--mobile-nav-top', `${Math.round(navBounds.top)}px`)
    nav.style.setProperty('--mobile-nav-left', `${Math.round(navBounds.left)}px`)
    nav.style.setProperty('--mobile-nav-width', `${Math.round(navBounds.width)}px`)
    nav.style.setProperty('--mobile-nav-height', `${Math.round(navBounds.height)}px`)
    mobileMenuRef.current.style.setProperty('--mobile-drawer-top', `${Math.ceil(navBounds.bottom)}px`)
  }

  useEffect(() => {
    const closeMenu = (event) => {
      if (event.key !== 'Escape') return
      setMobileMenuOpen(false)
      setNotificationOpen(false)
      if (showWelcomeOffer) onCloseWelcomeOffer()
    }
    window.addEventListener('keydown', closeMenu)
    return () => window.removeEventListener('keydown', closeMenu)
  }, [showWelcomeOffer, onCloseWelcomeOffer])

  useEffect(() => {
    if (!mobileMenuOpen) {
      if (mobileMenuWasOpenRef.current) mobileMenuToggleRef.current?.focus({ preventScroll: true })
      mobileMenuWasOpenRef.current = false
      return undefined
    }

    mobileMenuWasOpenRef.current = true
    const menu = mobileMenuRef.current
    if (!menu) return undefined

    const focusableElements = Array.from(menu.querySelectorAll('a[href], button:not(:disabled)'))
    menu.querySelector('[aria-label="Close menu"]')?.focus()

    const trapFocus = (event) => {
      if (event.key !== 'Tab' || focusableElements.length === 0) return
      const firstFocusable = focusableElements[0]
      const lastFocusable = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && (document.activeElement === firstFocusable || !menu.contains(document.activeElement))) {
        event.preventDefault()
        lastFocusable.focus()
      } else if (!event.shiftKey && (document.activeElement === lastFocusable || !menu.contains(document.activeElement))) {
        event.preventDefault()
        firstFocusable.focus()
      }
    }

    document.addEventListener('keydown', trapFocus)
    return () => document.removeEventListener('keydown', trapFocus)
  }, [mobileMenuOpen])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    updateMobileDrawerPosition()
    window.addEventListener('resize', updateMobileDrawerPosition)
    return () => window.removeEventListener('resize', updateMobileDrawerPosition)
  }, [mobileMenuOpen])

  useEffect(() => {
    const updateBalance = (event) => setBalance(Number(event.detail || 0))
    const updateActivity = () => loadOrders({ quiet: true })
    window.addEventListener('wallet-balance', updateBalance)
    window.addEventListener('wallet-balance', updateActivity)
    return () => {
      window.removeEventListener('wallet-balance', updateBalance)
      window.removeEventListener('wallet-balance', updateActivity)
    }
  }, [loadOrders])

  useEffect(() => {
    const originalFetch = window.fetch
    const walletAwareFetch = async (...args) => {
      const response = await originalFetch(...args)
      if (response.status === 402) setInsufficientBalanceOpen(true)
      return response
    }
    window.fetch = walletAwareFetch
    return () => {
      if (window.fetch === walletAwareFetch) window.fetch = originalFetch
    }
  }, [])

  useEffect(() => {
    const overlayOpen = notificationOpen || fundGuideOpen || insufficientBalanceOpen || showWelcomeOffer || mobileMenuOpen
    if (!overlayOpen) return undefined
    const scrollY = window.scrollY
    const previous = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    }
    const closeOnEscape = (event) => { if (event.key === 'Escape') setInsufficientBalanceOpen(false) }
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'
    if (insufficientBalanceOpen) window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previous.overflow
      document.body.style.position = previous.position
      document.body.style.top = previous.top
      document.body.style.width = previous.width
      if (insufficientBalanceOpen) window.removeEventListener('keydown', closeOnEscape)
      window.scrollTo(0, scrollY)
    }
  }, [notificationOpen, fundGuideOpen, insufficientBalanceOpen, showWelcomeOffer, mobileMenuOpen])

  useEffect(() => {
    if ((activeService && !isOrdersPage) || isFundingPage) {
      orderRequestRef.current?.abort()
      return undefined
    }
    let cancelled = false
    const beginInitialLoad = () => {
      if (!cancelled && !orderRequestRef.current) loadOrders()
    }
    const initialTimer = isOrdersPage ? null : window.setTimeout(beginInitialLoad, 1200)
    if (isOrdersPage) beginInitialLoad()
    const refresh = () => { if (!document.hidden) loadOrders({ quiet: true }) }
    const timer = window.setInterval(refresh, 120_000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      cancelled = true
      if (initialTimer) window.clearTimeout(initialTimer)
      orderRequestRef.current?.abort()
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [activeService, isFundingPage, isOrdersPage, loadOrders])

  useEffect(() => {
    if (!isFundingPage || fundAccount || fundState !== 'idle') return
    loadFundingAccount()
  }, [fundAccount, fundState, isFundingPage, loadFundingAccount])

  const notificationOrders = orders.slice(0, 5)
  const unreadNotificationCount = orders.filter((order) => !seenNotificationKeys.includes(notificationKey(order))).length
  const hasUnreadNotifications = unreadNotificationCount > 0
  function toggleNotifications() {
    const nextOpen = !notificationOpen
    setNotificationOpen(nextOpen)
    setMobileMenuOpen(false)
    if (nextOpen && ordersState === 'idle') loadOrders()
    if (!nextOpen || !orders.length) return
    const currentKeys = orders.map(notificationKey).filter(Boolean)
    const nextSeenKeys = [...new Set([...seenNotificationKeys, ...currentKeys])].slice(-250)
    setSeenNotificationKeys(nextSeenKeys)
    try { localStorage.setItem(`lms-notifications-seen:${user.id}`, JSON.stringify(nextSeenKeys)) } catch { return }
  }

  function openFunding() {
    setMobileMenuOpen(false)
    setNotificationOpen(false)
    setFundGuideOpen(true)
    window.location.hash = '#account/fund'
  }

  function fundFromWelcome() {
    onCloseWelcomeOffer()
    openFunding()
  }

  async function copyAccountNumber() {
    await navigator.clipboard.writeText(fundAccount.accountNumber)
    setAccountCopied(true)
    window.setTimeout(() => setAccountCopied(false), 1800)
  }

  async function copyOrderCode(order) {
    if (!order.code) return
    await navigator.clipboard.writeText(order.code)
    setCopiedOrderId(order.id)
    window.setTimeout(() => setCopiedOrderId((current) => current === order.id ? '' : current), 1800)
  }

  return (
    <main className={'dash-page christmas-dashboard ' + (mobileMenuOpen ? 'mobile-menu-open' : '')}>
      <section className='dash-frame' id='dashboard'>
        <div className='dash-holiday-strip'><span><Snowflake /> LMS Christmas season</span><strong>Grow merry. Sell bright.</strong><i aria-hidden='true'>✦</i></div>
        <nav className='dash-nav'>
          <button ref={mobileMenuToggleRef} type='button' className='dash-menu-toggle' aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-controls='mobile-dashboard-menu' aria-expanded={mobileMenuOpen} onClick={() => { if (!mobileMenuOpen) updateMobileDrawerPosition(); setMobileMenuOpen((isOpen) => !isOpen) }}>{mobileMenuOpen ? <X /> : <Menu />}</button>
          <a className='logo dash-brand' href='#top' aria-label='LMS Socials home'><span className='logo-mark'><span className='santa-hat' aria-hidden='true'><i /></span><Image src={logoImage} alt='' sizes='43px' /></span><span className='logo-word'>SOCIALS</span></a>
          <div ref={mobileMenuRef} className={'dash-nav-links ' + (mobileMenuOpen ? 'open' : '')} id='mobile-dashboard-menu' role={mobileMenuOpen ? 'dialog' : undefined} aria-modal={mobileMenuOpen ? 'true' : undefined} aria-label={mobileMenuOpen ? 'Dashboard navigation' : undefined}>
            <div className='dash-mobile-menu-head'>
              <a className='logo' href='#top' onClick={() => setMobileMenuOpen(false)}><span className='logo-mark'><span className='santa-hat' aria-hidden='true'><i /></span><Image src={logoImage} alt='' sizes='43px' /></span><span className='logo-word'>SOCIALS</span></a>
              <button type='button' aria-label='Close menu' onClick={() => setMobileMenuOpen(false)}><X /></button>
            </div>
            <div className='dash-mobile-profile'>
              <span>{name.charAt(0).toUpperCase()}</span>
              <div><strong>{name}</strong><small>{user.email}</small></div>
            </div>
            <div className='dash-mobile-menu-scroll'>
              <button className={!activeService && !isOrdersPage && !isFundingPage ? 'active' : ''} onClick={() => { window.location.hash = '#account'; setMobileMenuOpen(false) }}><Grid2X2 /> Dashboard</button>
              <button className={'fund-wallet-link ' + (isFundingPage ? 'active' : '')} onClick={openFunding}><WalletCards /> Fund wallet</button>
              <div className='dash-menu-group'>SERVICES</div>
              <button className={activeService === 'logs' ? 'active' : ''} onClick={() => { window.location.hash = '#account/logs'; setMobileMenuOpen(false) }}><CircleUserRound /> Buy logs</button>
              <button onClick={() => { window.location.hash = '#account/boosting'; setMobileMenuOpen(false) }}><TrendingUp /> Boost account</button>
              <button className={activeService === 'numbers' ? 'active' : ''} onClick={() => { window.location.hash = '#account/numbers'; setMobileMenuOpen(false) }}><Globe2 /> Foreign numbers</button>
              <button className={activeService === 'format' ? 'active' : ''} onClick={() => { window.location.hash = '#account/format'; setMobileMenuOpen(false) }}><FileText /> Buy format</button>
              <button className={activeService === 'esim' ? 'active' : ''} onClick={() => { window.location.hash = '#account/esim'; setMobileMenuOpen(false) }}><Wifi /> Buy eSIM</button>
              <button className={activeService === 'tools' ? 'active' : ''} onClick={() => { window.location.hash = '#account/tools'; setMobileMenuOpen(false) }}><Wrench /> Working Tools</button>
              <button className={activeService === 'pictures' ? 'active' : ''} onClick={() => { window.location.hash = '#account/pictures'; setMobileMenuOpen(false) }}><ImageIcon /> Working Pictures</button>
              <div className='dash-menu-group'>ACCOUNT</div>
              <button className={isOrdersPage ? 'active' : ''} onClick={openOrderHistory}><ReceiptText /> Order history</button>
              <a className='dash-support-link' href='https://t.me/lurdmorrestsupport' target='_blank' rel='noreferrer' onClick={() => setMobileMenuOpen(false)}><i><Send /></i><span><strong>Customer care</strong><small>Chat with LMS support</small></span><ArrowRight /></a>
              {user.isAdmin && <button className={activeService === 'admin' ? 'active' : ''} onClick={() => { window.location.hash = '#account/admin'; setMobileMenuOpen(false) }}><ShieldCheck /> Admin uploads</button>}
              <button className='mobile-signout' onClick={onSignOut}><LogOut /> Sign out</button>
            </div>
          </div>
          <div className='dash-actions'>
            <button className='notification-trigger' aria-label={hasUnreadNotifications ? `${unreadNotificationCount} unread notifications` : 'Notifications'} aria-controls='dashboard-notifications' aria-expanded={notificationOpen} onClick={toggleNotifications}><Bell />{hasUnreadNotifications && <span className='notification-count'>{unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}</span>}</button>
            <button className='dash-avatar' title={user.email}>{name.charAt(0).toUpperCase()}</button>
            <button aria-label='Sign out' onClick={onSignOut}><LogOut /></button>
          </div>
        </nav>
        <div className='dash-nav-spacer' aria-hidden='true' />
        {!activeService && !isOrdersPage && !isFundingPage && <a className='dashboard-notice-ticker' href='https://t.me/lurdmorrestsupport' target='_blank' rel='noreferrer' aria-label='Contact LMS Social on Telegram about prices or stock'>
          <span className='dashboard-notice-label'><Send /> LMS LIVE</span>
          <span className='dashboard-notice-window'>
            <span className='dashboard-notice-track'>
              <span>Welcome to LMS Social. Have any issues with prices or stock? Please kindly text us on Telegram.</span>
              <span aria-hidden='true'>Welcome to LMS Social. Have any issues with prices or stock? Please kindly text us on Telegram.</span>
            </span>
          </span>
          <span className='dashboard-notice-action'>Open Telegram <ArrowRight /></span>
        </a>}
        {notificationOpen && <><button className='notification-backdrop' aria-label='Close notifications' onClick={() => setNotificationOpen(false)} /><section className='notification-panel' id='dashboard-notifications' role='dialog' aria-modal='true' aria-labelledby='notification-title'>
          <header><div><small>ACTIVITY</small><h2 id='notification-title'>Notifications</h2></div><button type='button' aria-label='Close notifications' onClick={() => setNotificationOpen(false)}><X /></button></header>
          <div className='notification-list'>
            {ordersState === 'loading' && <p><LoaderCircle className='spin' /> Loading notifications...</p>}
            {ordersState === 'error' && <p>Notifications could not be loaded. Refresh to try again.</p>}
            {ordersState === 'success' && !notificationOrders.length && <p><Bell /> You have no notifications yet.</p>}
            {ordersState === 'success' && notificationOrders.map((order) => <article key={`${order.type}-${order.id}`}><i>{deliveredStatuses.has(String(order.status).toLowerCase()) ? <PackageCheck /> : <Clock3 />}</i><span><strong>{order.type}: {order.item}</strong><small>{orderStatus(order.status)} · {orderDate(order.createdAt)}</small></span></article>)}
          </div>
          {notificationOrders.length > 0 && <button className='notification-history' type='button' onClick={openOrderHistory}>View order history <ArrowRight /></button>}
        </section></>}
        {mobileMenuOpen && <button className='dash-menu-backdrop' aria-label='Close menu' onClick={() => setMobileMenuOpen(false)} />}
        {showWelcomeOffer && <div className='welcome-offer-backdrop' role='presentation' onMouseDown={(event) => { if (event.target === event.currentTarget) onCloseWelcomeOffer() }}><section className='welcome-offer' role='dialog' aria-modal='true' aria-labelledby='welcome-offer-title'>
          <button className='welcome-offer-close' type='button' aria-label='Close welcome message' onClick={onCloseWelcomeOffer}><X /></button>
          <span className='welcome-offer-icon'><Gem /></span>
          <small>MERRY CHRISTMAS FROM LMS</small>
          <h2 id='welcome-offer-title'>Welcome back, {firstName}!</h2>
          <p>Your account is ready. Add money to your wallet and start ordering any service in just a few taps.</p>
          <div className='welcome-offer-balance'><span><Sparkles /> AVAILABLE BALANCE</span><strong>{fullNaira(balance)}</strong><small>Secure funding through your dedicated bank account</small></div>
          <button className='welcome-offer-cta' type='button' onClick={fundFromWelcome}><Plus /> Add Money</button>
          <button className='welcome-offer-later' type='button' onClick={onCloseWelcomeOffer}>Maybe later</button>
          <div className='welcome-offer-timer'>AUTO CLOSES IN <b>{String(Math.floor(offerSeconds / 60)).padStart(2, '0')}:{String(offerSeconds % 60).padStart(2, '0')}</b></div>
        </section></div>}
        {isFundingPage ? <header className='dash-service-hero fund-page-hero'>
          <button className='dash-back-button' onClick={() => { window.location.hash = '#account' }}><ArrowLeft /> Back to dashboard</button>
          <span>YOUR LMS WALLET</span>
          <h1>Add money</h1>
          <p>Fund your wallet securely by transferring to your personal LMS account.</p>
        </header> : isOrdersPage ? <header className='dash-service-hero'>
          <button className='dash-back-button' onClick={() => { window.location.hash = '#account' }}><ArrowLeft /> Back to dashboard</button>
          <span>YOUR ACCOUNT</span>
          <h1>Order history</h1>
          <p>Review every purchase and follow its latest delivery status.</p>
        </header> : !activeService ? <><header className='dash-head'>
          <div><h1>Welcome back, {firstName}.</h1><p>Your dashboard is ready. Choose a service and keep growing.</p></div>
          <div className={'dash-head-stats ' + (balance >= 1000000 ? 'balance-expanded' : '')}>
            <div className='balance-stat'><div className='stat-label'><i><WalletCards /></i><small>Available balance</small><button className='balance-visibility' type='button' aria-label={balanceVisible ? 'Hide balance' : 'Show balance'} onClick={() => setBalanceVisible((visible) => !visible)}>{balanceVisible ? <Eye /> : <EyeOff />}</button></div><strong>{balanceVisible ? fullNaira(balance) : '••••••'}</strong><span>Ready to spend across every service</span><div className='balance-sim-visual' aria-hidden='true'><div className='balance-sim-chip'><i /><i /><i /><i /></div><div className='balance-contactless'><i /><i /><i /></div></div><div className='wallet-actions'><button type='button' onClick={openFunding}><Plus /> Add Money</button><button type='button' onClick={openOrderHistory}><History /> History</button></div></div>
          </div>
        </header></> : <header className='dash-service-hero'>
          <button className='dash-back-button' onClick={() => { window.location.hash = '#account' }}><ArrowLeft /> Back to dashboard</button>
          <span>SERVICE MARKETPLACE</span>
          <h1>{serviceMeta[activeService].label}</h1>
          <p>Browse available options and choose the package that fits what you need.</p>
        </header>}

        <section className={'dash-layout ' + (isFundingPage ? 'funding-page' : isOrdersPage ? 'orders-page' : !activeService ? 'overview' : 'service-page')}>
          {!activeService && !isOrdersPage && !isFundingPage && <section className='dashboard-christmas-hub' aria-labelledby='dashboard-christmas-title'>
            <div className='dashboard-christmas-copy'><span><Gem /> YOUR CHRISTMAS HUB</span><h2 id='dashboard-christmas-title'>Make this season your brightest yet.</h2><p>Jump into today&apos;s festive picks or explore every LMS service from your dashboard.</p><button type='button' onClick={() => { window.location.hash = '#account/logs' }}>Explore festive pick <ArrowRight /></button></div>
            <div className='dashboard-festive-actions'>
              {['logs', 'boosting', 'numbers'].map((key) => {
                const Icon = serviceMeta[key].icon
                const [eyebrow, title, description, footer] = festiveServiceCopy[key]
                return <button key={key} className={`festive-${key}`} type='button' onClick={() => { window.location.hash = '#account/' + key }}><Icon /><span><small>{eyebrow}</small><strong>{title}</strong><em>{description}</em><b>{footer}</b></span><ArrowRight /></button>
              })}
            </div>
          </section>}
          {isFundingPage && <section className='fund-page' aria-labelledby='fund-page-account-title'>
            <article className='fund-balance-card'>
              {fundAccount?.accountName && <div className='fund-balance-account-name'><span>ACCOUNT NAME</span><strong>{fundAccount.accountName}</strong></div>}
              <div>
                <span><WalletCards /> AVAILABLE BALANCE</span>
                <strong>{fullNaira(balance)}</strong>
                <small>Ready to spend across every LMS service</small>
              </div>
              <i><Sparkles /></i>
            </article>
            <div className='fund-page-grid'>
              <article className='fund-transfer-card'>
                <div className='fund-card-heading'><span><Building2 /></span><div><small>INSTANT BANK TRANSFER</small><h2 id='fund-page-account-title'>Your dedicated account</h2><p>Transfer any amount from your banking app. This account belongs only to you.</p></div></div>
                {fundState === 'loading' && !fundAccount ? <div className='fund-page-loading'><LoaderCircle className='spin' /><strong>Preparing your account</strong><span>This should only take a moment.</span></div> : fundAccount ? <div className='fund-page-account'>
                  <div className='fund-bank-row'><span><Building2 /></span><div><small>BANK NAME</small><strong>{fundAccount.bankName}</strong></div><em>ACTIVE</em></div>
                  <div className='fund-number-block'><small>ACCOUNT NUMBER</small><strong>{fundAccount.accountNumber}</strong><button type='button' onClick={copyAccountNumber}>{accountCopied ? <Check /> : <Copy />}{accountCopied ? 'Copied' : 'Copy number'}</button></div>
                  <div className='fund-name-row'><span>ACCOUNT NAME</span><strong>{fundAccount.accountName}</strong></div>
                  {fundState === 'success' && <p className='fund-page-success'><Check /> Your dedicated account is ready to receive transfers.</p>}
                </div> : <div className='fund-page-error'><strong>We couldn&apos;t prepare your account.</strong><span>{fundMessage || 'Please try again in a moment.'}</span><button type='button' onClick={loadFundingAccount}>Try again</button></div>}
                <div className='fund-transfer-note'><ShieldCheck /><span><strong>Secure wallet funding</strong><small>Only transfers confirmed by our payment partner are credited.</small></span></div>
              </article>
              <button className='fund-guide-trigger' type='button' onClick={() => setFundGuideOpen(true)}>
                <span><Sparkles /> HOW IT WORKS</span><strong>Money in. Ready to go.</strong><small>See the 3 simple steps to fund your wallet.</small><ArrowRight />
              </button>
            </div>
            {fundGuideOpen && <div className='fund-guide-backdrop' role='presentation' onMouseDown={(event) => { if (event.target === event.currentTarget) setFundGuideOpen(false) }}>
              <aside className='fund-guide-card fund-guide-carousel' role='dialog' aria-modal='true' aria-labelledby='fund-guide-title'>
                <div className='fund-carousel-glow' aria-hidden='true' />
                <button className='fund-guide-close' type='button' aria-label='Close how it works' onClick={() => setFundGuideOpen(false)}><X /></button>
                <small>HOW IT WORKS</small>
                <h2 id='fund-guide-title'>Money in. Ready to go.</h2>
                <div className='fund-steps'>
                  <div><b>01</b><span><strong>Copy your account</strong><small>Use the dedicated account number shown here.</small></span></div>
                  <div><b>02</b><span><strong>Make a bank transfer</strong><small>Send any amount from a Nigerian banking app.</small></span></div>
                  <div><b>03</b><span><strong>Get credited automatically</strong><small>Your LMS balance updates after payment confirmation.</small></span></div>
                </div>
                <div className='fund-help-card'><Send /><span><strong>Need help with a transfer?</strong><small>Customer care is available on Telegram.</small></span><a href='https://t.me/lurdmorrestsupport' target='_blank' rel='noreferrer'>Chat now <ArrowRight /></a></div>
              </aside>
            </div>}
          </section>}

          {!activeService && !isOrdersPage && !isFundingPage && <aside className='dash-services' id='services'>
            <div className='dash-section-title'><div><span>SERVICES</span><h2>Quick actions</h2></div><small>{String(serviceOrder.length).padStart(2, '0')}</small></div>
            {serviceOrder.map((key) => {
              const item = serviceMeta[key]
              const Icon = item.icon
              return <button key={key} className={`quick-action quick-action-${key}`} onClick={() => { window.location.hash = '#account/' + key }}><i className='quick-action-icon' aria-hidden='true'><Icon /></i><span><strong>{item.label}</strong><small>{!item.hideMeta && <b>{catalog[key].length} offers</b>}<em>Tap to open</em></small></span><ArrowRight /></button>
            })}
            <div className='dash-help' id='support'><span className='telegram-support-logo'><Send /></span><div><strong>Need some help?</strong><small>Our LMS customer care team is ready on Telegram.</small></div><a href='https://t.me/lurdmorrestsupport' target='_blank' rel='noreferrer'>Chat with support</a></div>
          </aside>}

          {activeService === 'logs' ? <LogsMarketplace /> : activeService === 'boosting' ? <BoostMarketplace /> : activeService === 'numbers' ? <NumbersMarketplace key={user.id} userId={user.id} /> : activeService === 'format' ? <FormatMarketplace /> : activeService === 'esim' ? <EsimMarketplace /> : activeService === 'tools' ? <ToolsMarketplace /> : activeService === 'pictures' ? <PicturesMarketplace /> : activeService === 'admin' && user.isAdmin ? <AdminPanel /> : activeService ? <section className='dash-catalog'>
            <div className='dash-section-title'><div><span>LIVE CATALOG</span><h2>{serviceMeta[activeService].label}</h2></div><small className='live'><i /> Available now</small></div>
            <div className='dash-product-grid'>
              {catalog[activeService].map(([title, meta, price, badge], index) => (
                <article key={title}>
                  <div className='product-top'><i><ActiveIcon /></i><span>0{index + 1}</span></div>
                  <small>{badge}</small><h3>{title}</h3><p>{meta}</p>
                  <div><strong>{price}</strong><button onClick={() => window.alert(title + ' ordering is coming next.')}>Select <ArrowRight /></button></div>
                </article>
              ))}
            </div>
          </section> : null}

          {isOrdersPage && <aside className='dash-activity order-history-page' id='orders'>
            <div className='activity-head'><div><span>ALL ORDERS</span><h2>{orders.length ? `${orders.length} purchase${orders.length === 1 ? '' : 's'}` : 'Activity starts here'}</h2></div></div>
            <p>{ordersState === 'error' ? 'We could not load your orders. Refresh to try again.' : orders.length ? 'Your latest purchases appear first.' : 'Completed and active orders will appear here.'}</p>
            <div className='activity-list'>
              {ordersState === 'loading' && <div className='activity-empty'><LoaderCircle className='spin' /><strong>Loading orders</strong><span>Checking your latest activity.</span></div>}
              {ordersState === 'success' && orders.map((order) => <article className={`${order.code ? 'has-access-code' : ''} ${order.type === 'Number' ? 'number-history-row' : ''}`} key={`${order.type}-${order.id}`}><i className={deliveredStatuses.has(String(order.status).toLowerCase()) ? 'delivered' : 'pending'}>{deliveredStatuses.has(String(order.status).toLowerCase()) ? <PackageCheck /> : <Clock3 />}</i><span><b>{order.type === 'Number' ? `${order.serviceName}${order.countryName ? ` (${order.countryName})` : ''}` : `${order.type}: ${order.item}`}</b>{order.type === 'Number' && <strong className='number-history-value'>{order.phoneNumber ? `+${String(order.phoneNumber).replace(/\D/g, '')}` : 'Number is being confirmed'}</strong>}<small><em className={`order-status-pill status-${String(order.status).toLowerCase().replaceAll('_', '-')}`}>{order.type === 'Number' ? numberHistoryStatus(order) : orderStatus(order.status)}</em> · {orderDate(order.createdAt)}{order.type === 'Log' ? ` · Qty ${order.quantity}` : ''}</small>{order.type === 'Number' && order.smsCode && <div className='number-history-otp'><span>OTP code</span><code>{order.smsCode}</code></div>}{order.code && <div className='order-history-access'><em>YOUR ACCESS DETAILS</em><code>{order.code}</code><button type='button' onClick={() => copyOrderCode(order)}>{copiedOrderId === order.id ? <Check /> : <Copy />}{copiedOrderId === order.id ? 'Copied' : 'Copy'}</button></div>}{order.type === 'Log' && order.source === 'bulkacc' && order.code && <details className='log-login-guide'><summary>How to log in</summary><ol>{order.loginInstructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ol><p>BulkAcc&apos;s delivered account information is preserved above exactly as received.</p></details>}</span></article>)}
              {ordersState === 'success' && !orders.length && <div className='activity-empty'><Clock3 /><strong>No orders yet</strong><span>Your purchases will appear here.</span></div>}
              {ordersState === 'error' && <div className='activity-empty'><Clock3 /><strong>Orders unavailable</strong><span>Please refresh the page to try again.</span></div>}
            </div>
          </aside>}
        </section>
        <a className='dashboard-support-fab' href='https://t.me/lurdmorrestsupport' target='_blank' rel='noreferrer' aria-label='Open LMS customer care on Telegram'><Send /></a>
      </section>
      {insufficientBalanceOpen && <div className='wallet-alert-backdrop' role='presentation' onMouseDown={(event) => { if (event.target === event.currentTarget) setInsufficientBalanceOpen(false) }}>
        <section className='wallet-alert-dialog' role='alertdialog' aria-modal='true' aria-labelledby='wallet-alert-title' aria-describedby='wallet-alert-description'>
          <button className='wallet-alert-close' type='button' aria-label='Close insufficient balance message' onClick={() => setInsufficientBalanceOpen(false)}><X /></button>
          <span className='wallet-alert-icon'><WalletCards /></span>
          <small>PAYMENT NOT COMPLETED</small>
          <h2 id='wallet-alert-title'>Insufficient balance</h2>
          <p id='wallet-alert-description'><strong>Your wallet does not have enough funds for this purchase.</strong> Add money to your wallet, then try again.</p>
          <div className='wallet-alert-actions'>
            <button type='button' onClick={() => setInsufficientBalanceOpen(false)}>Not now</button>
            <button type='button' onClick={() => { setInsufficientBalanceOpen(false); window.location.hash = '#account/fund' }}><WalletCards /> Fund wallet</button>
          </div>
        </section>
      </div>}
    </main>
  )
}
