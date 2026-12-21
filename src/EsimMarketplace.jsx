import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Clock3, LoaderCircle, MessageCircle, ShieldCheck, ShoppingBag, WalletCards, Wifi, X } from 'lucide-react'
import MarketplaceFeatureBanner from './MarketplaceFeatureBanner'

const money = (kobo) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(kobo || 0) / 100)
const requestId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`

export default function EsimMarketplace() {
  const [plans, setPlans] = useState([])
  const [orders, setOrders] = useState([])
  const [state, setState] = useState('loading')
  const [buying, setBuying] = useState('')
  const [message, setMessage] = useState('')
  const [confirmingPlan, setConfirmingPlan] = useState(null)

  useEffect(() => {
    if (!confirmingPlan) return undefined
    const scrollY = window.scrollY
    const previous = {
      htmlOverflow: document.documentElement.style.overflow,
      bodyOverflow: document.body.style.overflow,
      bodyPosition: document.body.style.position,
      bodyTop: document.body.style.top,
      bodyWidth: document.body.style.width,
    }
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'
    return () => {
      document.documentElement.style.overflow = previous.htmlOverflow
      document.body.style.overflow = previous.bodyOverflow
      document.body.style.position = previous.bodyPosition
      document.body.style.top = previous.bodyTop
      document.body.style.width = previous.bodyWidth
      window.scrollTo(0, scrollY)
    }
  }, [confirmingPlan])

  async function load() {
    setState('loading')
    try {
      const [plansResponse, ordersResponse] = await Promise.all([fetch('/api/esim-plans'), fetch('/api/esim-orders')])
      const plansPayload = await plansResponse.json().catch(() => ({}))
      const ordersPayload = await ordersResponse.json().catch(() => ({}))
      if (!plansResponse.ok) throw new Error(plansPayload.message || 'Unable to load eSIM plans')
      if (!ordersResponse.ok) throw new Error(ordersPayload.message || 'Unable to load eSIM orders')
      setPlans(plansPayload.plans || [])
      setOrders(ordersPayload.orders || [])
      setState('ready')
    } catch (error) {
      setMessage(error.message)
      setState('error')
    }
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    if (!confirmingPlan) return undefined
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event) => { if (event.key === 'Escape' && !buying) setConfirmingPlan(null) }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [buying, confirmingPlan])

  async function purchase(plan) {
    if (!plan.priceKobo || buying) return
    setBuying(plan.id)
    setMessage('')
    try {
      const response = await fetch('/api/esim-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: plan.id, requestId: requestId() }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Purchase failed')
      setOrders((current) => [payload.order, ...current])
      window.dispatchEvent(new CustomEvent('wallet-balance', { detail: payload.balance }))
      setMessage('Payment successful. Your order is ready below—select Message admin to request your eSIM QR code.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBuying('')
      setConfirmingPlan(null)
    }
  }

  return <section className='logs-market esim-market'>
    <MarketplaceFeatureBanner variant='esim' />
    <header className='logs-head' id='esim-catalog'>
      <div><span>eSIM PLANS</span><h2>Stay connected for longer.</h2><p>Choose a duration and pay securely from your wallet. After payment, contact the admin on WhatsApp to receive your eSIM QR code.</p></div>
      <div className='voucher-trust'><ShieldCheck /><span><strong>Purchase protected</strong><small>Contact unlocks after payment</small></span></div>
    </header>

    {message && <div className='voucher-message'>{message}</div>}
    {state === 'loading' ? <div className='logs-empty'><LoaderCircle className='spin' /><strong>Loading eSIM plans</strong></div> : <div className='esim-plan-grid'>
      {plans.map((plan, index) => <article key={plan.id} className={index === 1 ? 'featured' : ''}>
        <div className='esim-plan-icon'><Wifi /></div>
        <span>{index === 1 ? 'MOST POPULAR' : 'FLEXIBLE ACCESS'}</span>
        <h3>{plan.name}</h3>
        <p>{plan.description}</p>
        <strong>{plan.priceKobo ? money(plan.priceKobo) : 'Coming soon'}</strong>
        <button type='button' disabled={!plan.priceKobo || Boolean(buying)} onClick={() => setConfirmingPlan(plan)}>
          {buying === plan.id ? <LoaderCircle className='spin' /> : <ShoppingBag />}
          {plan.priceKobo ? 'Purchase plan' : 'Price not set'}
        </button>
      </article>)}
    </div>}

    {orders.length > 0 && <section className='esim-orders'>
      <div className='dash-section-title'><div><span>PAID ORDERS</span><h2>Request your eSIM QR code</h2></div><small>{orders.length}</small></div>
      <div>{orders.map((order) => <article key={order._id}>
        <i><Check /></i>
        <span><strong>{order.planName} eSIM</strong><small>{money(order.priceKobo)} · {new Date(order.createdAt).toLocaleDateString()} · Ref {order._id.slice(-8).toUpperCase()}</small></span>
        {order.contactUrl ? <a href={order.contactUrl} target='_blank' rel='noreferrer'><MessageCircle /> Message admin</a> : <em><Clock3 /> Support unavailable</em>}
      </article>)}</div>
    </section>}
    {confirmingPlan && createPortal(<div className='esim-confirm-backdrop' role='presentation' onMouseDown={(event) => { if (event.target === event.currentTarget && !buying) setConfirmingPlan(null) }}>
      <section className='esim-confirm-dialog' role='alertdialog' aria-modal='true' aria-labelledby='esim-confirm-title' aria-describedby='esim-confirm-description'>
        <button className='esim-confirm-close' type='button' aria-label='Close purchase confirmation' disabled={Boolean(buying)} onClick={() => setConfirmingPlan(null)}><X /></button>
        <span className='esim-confirm-icon'><WalletCards /></span>
        <small>SECURE WALLET CHECKOUT</small>
        <h2 id='esim-confirm-title'>Confirm your eSIM purchase</h2>
        <p id='esim-confirm-description'>Review your selection before completing payment. Your wallet will only be charged after you confirm below.</p>
        <div className='esim-confirm-summary'>
          <div><span>Selected plan</span><strong>{confirmingPlan.name} eSIM</strong></div>
          <div><span>Total charge</span><strong>{money(confirmingPlan.priceKobo)}</strong></div>
        </div>
        <div className='esim-confirm-note'><ShieldCheck /><p><strong>What happens next?</strong><span>Your paid order will appear immediately below. Use Message admin to request your eSIM QR code.</span></p></div>
        <footer>
          <button type='button' disabled={Boolean(buying)} onClick={() => setConfirmingPlan(null)}>Not now</button>
          <button type='button' disabled={Boolean(buying)} onClick={() => purchase(confirmingPlan)} autoFocus>{buying ? <LoaderCircle className='spin' /> : <ShoppingBag />}{buying ? 'Processing payment…' : `Confirm payment · ${money(confirmingPlan.priceKobo)}`}</button>
        </footer>
      </section>
    </div>, document.body)}
  </section>
}
