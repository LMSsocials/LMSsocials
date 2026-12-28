import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUp, BadgeCheck, Copy, CircleUserRound, LoaderCircle, Minus, PackageOpen, Plus, Search, Send, ShoppingBag, X } from 'lucide-react'
import SocialIcon from './SocialIcon'
import { formatDeliveredCredential, isVpnDelivery } from '../lib/delivery-credentials'
import logoImage from '../public/assets/lms-logo-clean.png'
import editorialRed from '../public/assets/logs-editorial-red-v2.png'
import editorialLight from '../public/assets/logs-editorial-light-v2.png'

const carouselSlides = [
  {
    image: editorialRed,
    theme: 'red',
    eyebrow: 'LMS LOGS · VERSION 1.5',
    title: <>Premium logs.<br />Ready when you are.</>,
    description: 'Quality social accounts, simple checkout and instant delivery—all in one place.',
    cta: 'Browse the collection',
  },
  {
    image: editorialLight,
    theme: 'light',
    eyebrow: 'CUSTOMER CARE · ALWAYS CLOSE',
    title: <>Real support.<br />Right when you need it.</>,
    description: 'Questions before or after your order? Talk directly with LMS customer care on Telegram.',
    cta: 'Chat on Telegram',
    href: 'https://t.me/lurdmorrestsupport',
  },
]

const money = (kobo) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(kobo || 0) / 100)
const requestId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`

function categoryLabel(item) {
  if (item === 'All') return 'All available logs'
  if (item === 'Facebook Dating') return 'Facebook Dating'
  if (item === 'Streaming & Entertainment') return 'Streaming & Entertainment'
  if (['Netflix', 'Prime Video', 'Apple Music', 'Live Match'].includes(item)) return item
  if (item === 'Proxy') return 'Mobile Proxies'
  if (item === 'Google Voice') return 'Google Voice Accounts'
  if (/accounts?|proxies/i.test(item)) return item
  return `${item} Accounts`
}

const socialMediaCategories = new Set(['facebook', 'facebook dating', 'instagram', 'tiktok', 'discord'])

function categoryDisplayPriority(category) {
  const normalizedCategory = String(category || '').trim().toLowerCase()
  if (normalizedCategory === 'apple id') return 2
  return socialMediaCategories.has(normalizedCategory) ? 0 : 1
}

function compareCategories(first, second) {
  return categoryDisplayPriority(first) - categoryDisplayPriority(second) || first.localeCompare(second)
}

function compareProducts(first, second) {
  const firstCategory = String(first.category || '')
  const secondCategory = String(second.category || '')
  const priorityDifference = categoryDisplayPriority(firstCategory) - categoryDisplayPriority(secondCategory)
  if (priorityDifference) return priorityDifference
  if (categoryDisplayPriority(firstCategory) === 0) {
    const socialCategoryDifference = firstCategory.localeCompare(secondCategory)
    if (socialCategoryDifference) return socialCategoryDifference
  }
  return Number(first.priceKobo) - Number(second.priceKobo) || first.title.localeCompare(second.title)
}

export default function LogsMarketplace() {
  const [products, setProducts] = useState([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [state, setState] = useState('loading')
  const [buying, setBuying] = useState('')
  const [message, setMessage] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [checkoutError, setCheckoutError] = useState('')
  const [completedOrder, setCompletedOrder] = useState(null)
  const [deliveryCopied, setDeliveryCopied] = useState(false)
  const [directoryOpen, setDirectoryOpen] = useState(true)
  const [activeSlide, setActiveSlide] = useState(0)
  const [carouselPaused, setCarouselPaused] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const checkoutCloseRef = useRef(null)
  const checkoutReturnFocusRef = useRef(null)

  const load = async () => {
    setState('loading')
    try {
      const productsResponse = await fetch('/api/voucher-products')
      const productsPayload = await productsResponse.json()
      if (!productsResponse.ok) throw new Error(productsPayload.message || 'Unable to load logs')
      setProducts(productsPayload.products || [])
      setState('ready')
    } catch (error) {
      setMessage(error.message)
      setState('error')
    }
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    const updateScrollTopVisibility = () => setShowScrollTop(window.scrollY > 520)
    updateScrollTopVisibility()
    window.addEventListener('scroll', updateScrollTopVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollTopVisibility)
  }, [])

  useEffect(() => {
    if (carouselPaused) return undefined
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % carouselSlides.length), 6500)
    return () => window.clearInterval(timer)
  }, [carouselPaused])

  useEffect(() => {
    if (!selectedProduct) return undefined
    const previous = { overflow: document.body.style.overflow, position: document.body.style.position, top: document.body.style.top, width: document.body.style.width }
    const scrollY = window.scrollY
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'
    const focusFrame = window.requestAnimationFrame(() => checkoutCloseRef.current?.focus())
    return () => {
      window.cancelAnimationFrame(focusFrame)
      document.body.style.overflow = previous.overflow
      document.body.style.position = previous.position
      document.body.style.top = previous.top
      document.body.style.width = previous.width
      window.scrollTo(0, scrollY)
      checkoutReturnFocusRef.current?.focus?.()
    }
  }, [selectedProduct])

  useEffect(() => {
    if (!selectedProduct) return undefined
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape' || buying) return
      setSelectedProduct(null)
      setCheckoutError('')
      setCompletedOrder(null)
      setDeliveryCopied(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [selectedProduct, buying])

  const catalogueProducts = useMemo(() => products.filter((product) => String(product.category).toLowerCase() !== 'instagram' || Number(product.stockCount) > 0), [products])
  const categories = useMemo(() => Array.from(new Set(catalogueProducts.map((product) => product.category).filter(Boolean))).sort(compareCategories), [catalogueProducts])
  const visibleProducts = catalogueProducts.filter((product) => {
    const search = query.trim().toLowerCase()
    const matchesSearch = !search || `${product.title} ${product.brand} ${product.description}`.toLowerCase().includes(search)
    const matchesCategory = category === 'All' || product.category === category
    return matchesSearch && matchesCategory
  }).sort(compareProducts)
  const productSections = [{ label: '', products: visibleProducts }]
  const browsingProducts = !directoryOpen || Boolean(query.trim())

  const pendingOrderId = completedOrder?.status === 'processing' && !completedOrder.code ? completedOrder._id : ''
  const completedDelivery = completedOrder?.code ? formatDeliveredCredential({
    code: completedOrder.code,
    productTitle: completedOrder.productTitle || selectedProduct?.title,
    brand: completedOrder.brand || selectedProduct?.category,
    source: completedOrder.source,
  }) : ''
  const completedVpn = completedOrder?.source !== 'bulkacc' && isVpnDelivery({
    productTitle: completedOrder?.productTitle || selectedProduct?.title,
    brand: completedOrder?.brand || selectedProduct?.category,
  })
  useEffect(() => {
    if (!pendingOrderId) return undefined
    let cancelled = false
    const refreshDelivery = async () => {
      try {
        const response = await fetch('/api/voucher-orders')
        const payload = await response.json()
        if (!response.ok || cancelled) return
        const refreshedOrder = (payload.orders || []).find((order) => order._id === pendingOrderId)
        if (!refreshedOrder) return
        if (refreshedOrder.code) setCompletedOrder(refreshedOrder)
      } catch { /* The next automatic refresh will retry. */ }
    }
    refreshDelivery()
    const timer = window.setInterval(refreshDelivery, 4000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [pendingOrderId])

  function openCheckout(product) {
    if (!product.stockCount || buying) return
    checkoutReturnFocusRef.current = document.activeElement
    setSelectedProduct(product)
    setQuantity(1)
    setCheckoutError('')
    setCompletedOrder(null)
    setDeliveryCopied(false)
  }

  function closeCheckout() {
    if (buying) return
    setSelectedProduct(null)
    setCheckoutError('')
    setCompletedOrder(null)
    setDeliveryCopied(false)
  }

  async function purchase(product, purchaseQuantity) {
    if (!product.stockCount || buying) return
    setBuying(product._id)
    setMessage('')
    setCheckoutError('')
    try {
      const response = await fetch('/api/voucher-orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product._id, quantity: purchaseQuantity, requestId: requestId() }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Purchase failed')
      setProducts((current) => current.map((item) => item._id === product._id ? { ...item, stockCount: Math.max(0, item.stockCount - purchaseQuantity) } : item))
      setMessage('')
      setCompletedOrder(payload.order)
      window.dispatchEvent(new CustomEvent('wallet-balance', { detail: payload.balance }))
    } catch (error) { setCheckoutError(error.message) }
    finally { setBuying('') }
  }

  async function copyCode(code) {
    await navigator.clipboard.writeText(code)
    setDeliveryCopied(true)
    setMessage('Access code copied.')
  }

  return (
    <section className='logs-market voucher-market'>
      <section className='logs-carousel logs-carousel-v2' aria-roledescription='carousel' aria-label='LMS Logs highlights' onMouseEnter={() => setCarouselPaused(true)} onMouseLeave={() => setCarouselPaused(false)} onFocusCapture={() => setCarouselPaused(true)} onBlurCapture={() => setCarouselPaused(false)}>
        <div className='logs-carousel-track' style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
          {carouselSlides.map((slide, index) => {
            const action = slide.href
              ? <a className='logs-carousel-cta telegram' href={slide.href} target='_blank' rel='noreferrer' tabIndex={index === activeSlide ? 0 : -1}><Send /> {slide.cta}</a>
              : <button className='logs-carousel-cta' type='button' tabIndex={index === activeSlide ? 0 : -1} onClick={() => document.getElementById('logs-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{slide.cta} <ArrowRight /></button>
            return <article key={slide.theme} className={`logs-carousel-slide logs-slide-${slide.theme} ${index === activeSlide ? 'active' : ''}`} aria-hidden={index !== activeSlide}>
              <Image className='logs-carousel-art' src={slide.image} alt='' fill preload={index === 0} quality={60} sizes='(max-width: 720px) 100vw, 1100px' />
              <div className='logs-carousel-copy'>
                <span className='logs-carousel-brand'><Image src={logoImage} alt='' sizes='54px' /> <b>SOCIALS</b></span>
                <small>{slide.eyebrow}</small>
                <h2>{slide.title}</h2>
                <p>{slide.description}</p>
                {action}
              </div>
            </article>
          })}
        </div>
        <button className='logs-carousel-arrow previous' type='button' aria-label='Previous promotion' onClick={() => setActiveSlide((current) => (current - 1 + carouselSlides.length) % carouselSlides.length)}><ArrowLeft /></button>
        <button className='logs-carousel-arrow next' type='button' aria-label='Next promotion' onClick={() => setActiveSlide((current) => (current + 1) % carouselSlides.length)}><ArrowRight /></button>
        <div className='logs-carousel-dots' role='tablist' aria-label='Choose promotion'>
          {carouselSlides.map((slide, index) => <button key={slide.theme} type='button' className={index === activeSlide ? 'active' : ''} aria-label={`Show promotion ${index + 1}`} aria-selected={index === activeSlide} role='tab' onClick={() => setActiveSlide(index)} />)}
        </div>
      </section>
      <header className='logs-head logs-directory-head' id='logs-catalog'>
        <div><span>BUY LOGS</span><h2>{browsingProducts ? categoryLabel(category) : 'Choose a service'}</h2><p>{browsingProducts ? 'Choose a listing and receive your details securely after purchase.' : 'Select a category to view its products and current availability.'}</p></div>
        <div className='voucher-trust'><BadgeCheck /><span><strong>Secure delivery</strong><small>Codes stay private until purchase</small></span></div>
      </header>

      <div className='voucher-tools'>
        <label><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder='Search services or products...' /></label>
        {browsingProducts && <div className='logs-browser-bar'><button type='button' onClick={() => { setCategory('All'); setQuery(''); setDirectoryOpen(true) }}><ArrowLeft /> All services</button><span>{visibleProducts.length} product{visibleProducts.length === 1 ? '' : 's'} found</span></div>}
      </div>

      {message && <div className='voucher-message'>{message}</div>}
      {state === 'loading' ? <div className='logs-empty'><LoaderCircle className='spin' /><strong>Loading logs</strong></div> : !browsingProducts ? <div className='log-category-grid'>
        {categories.map((item) => {
          const count = catalogueProducts.filter((product) => product.category === item).length
          const categorySlug = item.toLowerCase().replace(/[^a-z0-9]+/g, '-')
          return <button className={`log-category-card log-category-card-${categorySlug}`} key={item} type='button' onClick={() => { setCategory(item); setDirectoryOpen(false) }}>
            <i className={`log-category-icon log-category-${categorySlug}`}><SocialIcon category={item} /></i>
            <span><em><i /> Available now</em><strong>{categoryLabel(item)}</strong><small>{count} product{count === 1 ? '' : 's'} in this collection</small></span>
            <b><ArrowRight /></b>
          </button>
        })}
      </div> : <div className='logs-product-sections'>
        {productSections.map((section) => <section key={section.label || 'all'} className='logs-product-section'>
          {section.label && <header><span>{category}</span><h3>{section.label} <small>{section.products.length}</small></h3></header>}
          <div className='voucher-products'>{section.products.map((product) => (
          <article key={product._id}>
            <div className='voucher-image'>{product.imageUrl ? <img src={product.imageUrl} alt='' /> : <SocialIcon category={product.category} title={product.title} />}</div>
            <div className='voucher-card-copy'><h3>{product.title}</h3><p>{product.description || 'Digital product delivered after checkout.'}{product.quantity > 1 ? ` Includes ${product.quantity} accounts.` : ''}</p></div>
            <div className='voucher-stock'><PackageOpen /><span><strong>{product.stockCount}</strong><small>available</small></span></div>
            <footer><strong>{money(product.priceKobo)}</strong><button disabled={!product.stockCount || Boolean(buying)} onClick={() => openCheckout(product)}><ShoppingBag />{product.stockCount ? 'Buy now' : 'Sold out'} <ArrowRight /></button></footer>
          </article>
          ))}</div>
        </section>)}
        {!visibleProducts.length && <div className='logs-empty'><CircleUserRound /><strong>No logs found</strong><span>Try another search or category.</span></div>}
      </div>}

      {selectedProduct && createPortal(<div className='log-checkout-backdrop' role='presentation' onMouseDown={(event) => { if (event.target === event.currentTarget) closeCheckout() }}>
        <section className='log-checkout' role='dialog' aria-modal='true' aria-labelledby='log-checkout-title'>
          <header>
            <div><span>{completedOrder ? 'PURCHASE COMPLETE' : 'PURCHASE CONFIGURATION'}</span><h2 id='log-checkout-title'>{completedOrder?.productTitle || selectedProduct.title}</h2><p>{completedOrder ? `${completedOrder.quantity || quantity} ${(completedOrder.quantity || quantity) === 1 ? 'log' : 'logs'} purchased · ${money(completedOrder.priceKobo)}` : `${money(selectedProduct.priceKobo)} per log · ${selectedProduct.stockCount} available`}</p></div>
            <button ref={checkoutCloseRef} type='button' onClick={closeCheckout} aria-label='Close checkout'><X /></button>
          </header>
          {completedOrder ? <div className='log-delivery-body'>
            <div className='log-delivery-success'><BadgeCheck /><div><h3>Purchase successful</h3><p>Your purchased login details are displayed immediately below.</p></div></div>
            {completedDelivery ? <div className={'log-delivery-details' + (completedVpn ? ' vpn-delivery-details' : '')}>
              <span>{completedVpn ? 'YOUR VPN LOGIN' : 'YOUR LOG DETAILS'}</span>
              <pre>{completedDelivery}</pre>
              <button type='button' onClick={() => copyCode(completedDelivery)}><Copy />{deliveryCopied ? 'Copied' : completedVpn ? 'Copy login' : 'Copy all details'}</button>
            </div> : <div className='log-delivery-processing'><LoaderCircle className='spin' /><div><strong>Preparing your log details</strong><p>Keep this checkout open. Your details will appear here automatically as soon as delivery completes.</p></div></div>}
            {completedOrder.source === 'bulkacc' && completedOrder.code && <details className='log-login-guide log-delivery-guide' open>
              <summary>How to log in</summary>
              <ol>{(completedOrder.loginInstructions || []).map((instruction) => <li key={instruction}>{instruction}</li>)}</ol>
              <p>The account information above is shown exactly as BulkAcc delivered it, including any supplier-specific notes.</p>
            </details>}
            <button className='log-delivery-done' type='button' onClick={closeCheckout}>Close</button>
          </div> : <div className='log-checkout-body'>
            <div className='log-checkout-product'>
              <div className='log-checkout-product-image'>{selectedProduct.imageUrl ? <img src={selectedProduct.imageUrl} alt='' /> : <SocialIcon category={selectedProduct.category} title={selectedProduct.title} />}</div>
              <div><h3>{selectedProduct.title}</h3><p><span>{selectedProduct.stockCount} in stock</span><strong>{money(selectedProduct.priceKobo)}</strong></p></div>
            </div>
            <div className='log-checkout-description'>
              <span>DELIVERY DETAILS</span>
              <div><BadgeCheck /><p><strong>Secure delivery after purchase</strong><small>{selectedProduct.description || 'Your purchased item will appear securely in your order history.'}</small></p></div>
            </div>
            <label>Quantity</label>
            <div className='log-quantity-picker'>
              <button type='button' onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={quantity <= 1 || Boolean(buying)} aria-label='Decrease quantity'><Minus /></button>
              <input type='number' min='1' max={Math.min(100, selectedProduct.stockCount)} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(100, selectedProduct.stockCount, Number(event.target.value) || 1)))} aria-label='Quantity' />
              <button type='button' onClick={() => setQuantity((current) => Math.min(100, selectedProduct.stockCount, current + 1))} disabled={quantity >= Math.min(100, selectedProduct.stockCount) || Boolean(buying)} aria-label='Increase quantity'><Plus /></button>
            </div>
            <div className='log-checkout-summary'>
              <p><span>Subtotal</span><strong>{money(selectedProduct.priceKobo * quantity)}</strong></p>
              <p><span>Service fee</span><strong>{money(0)}</strong></p>
              <p className='total'><span>Total</span><strong>{money(selectedProduct.priceKobo * quantity)}</strong></p>
            </div>
            {checkoutError && <p className='log-checkout-error'>{checkoutError}</p>}
            <button className='log-confirm-purchase' type='button' disabled={Boolean(buying)} onClick={() => purchase(selectedProduct, quantity)}>{buying ? <LoaderCircle className='spin' /> : <ShoppingBag />} {buying ? 'Completing purchase…' : `Buy now · ${money(selectedProduct.priceKobo * quantity)}`}</button>
          </div>}
        </section>
      </div>, document.body)}

      {showScrollTop && <button className='logs-scroll-top' type='button' aria-label='Back to top' title='Back to top' onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp /></button>}
    </section>
  )
}
