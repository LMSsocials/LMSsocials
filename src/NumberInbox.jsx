import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Check, CheckCircle2, Clock3, Copy, Globe2, Info, LoaderCircle, MessageSquareText, RefreshCw, Trash2, X } from 'lucide-react'

const money = (kobo) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(Number(kobo || 0) / 100)
const labels = { active: 'Waiting for SMS', completed: 'Code received', refunded: 'Refunded', cancel_pending: 'Cancellation pending', cancel_confirmed: 'Refund processing', submission_review: 'Awaiting confirmation', debit_reserved: 'Reserving your number' }

export function displayPhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('1')) return `+1 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  return digits ? '+' + digits : 'Confirming your number…'
}

export default function NumberInbox({ refreshKey, view = 'active' }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [messageTone, setMessageTone] = useState('info')
  const [busyId, setBusyId] = useState('')
  const [copied, setCopied] = useState('')
  const [now, setNow] = useState(Date.now())
  const [showAll, setShowAll] = useState(false)
  const [confirmOrder, setConfirmOrder] = useState(null)
  const responseVersion = useRef(0)
  const cancelBusy = useRef(false)

  const loadOrders = useCallback(async (signal) => {
    if (cancelBusy.current) return
    const version = ++responseVersion.current
    try {
      const response = await fetch('/api/number-orders', { cache: 'no-store', signal })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || 'Unable to load your numbers')
      if (version !== responseVersion.current || signal?.aborted) return
      setOrders(payload.orders || [])
      setError('')
      if (typeof payload.balance === 'number') window.dispatchEvent(new CustomEvent('wallet-balance', { detail: payload.balance }))
    } catch (err) {
      if (err.name !== 'AbortError' && version === responseVersion.current) setError(err.message || 'Unable to refresh your numbers. Try again shortly.')
    } finally { if (!signal?.aborted) setLoading(false) }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let timer
    async function poll() {
      if (!document.hidden) await loadOrders(controller.signal)
      if (!controller.signal.aborted) timer = window.setTimeout(poll, 5000)
    }
    poll()
    const clock = window.setInterval(() => setNow(Date.now()), 1000)
    return () => { controller.abort(); window.clearTimeout(timer); window.clearInterval(clock) }
  }, [loadOrders, refreshKey])

  async function copy(value, key) {
    try { await navigator.clipboard.writeText(value); setCopied(key) }
    catch { setMessage('Copy is unavailable in this browser. Select and copy the number or code below.') }
  }

  async function cancelOrder(order) {
    if (cancelBusy.current) return
    cancelBusy.current = true
    setConfirmOrder(null)
    ++responseVersion.current
    setBusyId(order._id)
    setMessage('')
    setMessageTone('info')
    try {
      const response = await fetch('/api/number-orders', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order._id, action: 'cancel' }),
      })
      const payload = await response.json()
      if (payload.order) setOrders((current) => current.map((item) => item._id === payload.order._id ? payload.order : item))
      if (typeof payload.balance === 'number') window.dispatchEvent(new CustomEvent('wallet-balance', { detail: payload.balance }))
      if (!response.ok) throw new Error(payload.message || 'Unable to cancel this number')
      setMessage(payload.message)
      setMessageTone(payload.order?.status === 'refunded' ? 'success' : 'info')
    } catch (err) {
      setMessage(err.message || 'Cancellation could not be confirmed. Check the order status before trying again.')
      setMessageTone('error')
    }
    finally { cancelBusy.current = false; setBusyId(''); await loadOrders() }
  }

  const active = orders.filter((order) => !['completed', 'refunded'].includes(order.status))
  const past = orders.filter((order) => ['completed', 'refunded'].includes(order.status))
  const received = past.filter((order) => order.status === 'completed' && order.smsCode)
  const visible = view === 'history' ? (showAll ? past : past.slice(0, 10)) : [...active, ...received.slice(0, 5)]
  const emptyMessage = view === 'history' ? 'Completed and canceled numbers will appear here.' : 'Your active number and its SMS code will appear here after purchase.'

  return <section className='number-inbox' aria-labelledby='number-inbox-title'>
    <header><div><span>YOUR NUMBERS</span><h3 id='number-inbox-title'>Numbers & SMS codes</h3><p>Your orders stay here when you refresh. SMS status updates automatically.</p></div><button type='button' onClick={() => loadOrders()} disabled={Boolean(busyId)} aria-label='Refresh number status'><RefreshCw /> Refresh</button></header>
    {loading && <p role='status'><LoaderCircle className='spin' /> Loading your numbers…</p>}
    {error && <p className='number-notice error' role='alert'>{error}</p>}
    {message && <div className={'number-alert ' + messageTone} role={messageTone === 'error' ? 'alert' : 'status'}>{messageTone === 'success' ? <CheckCircle2 /> : messageTone === 'error' ? <MessageSquareText /> : <Info />}<span>{message}</span><button type='button' aria-label='Dismiss notification' onClick={() => setMessage('')}><X /></button></div>}
    {!loading && !visible.length && !error && <div className='number-inbox-empty'><MessageSquareText /><p>{emptyMessage}</p></div>}
    {view === 'active' && visible.length > 0 && <div className='number-inbox-group-title'><span>NUMBERS & RECEIVED CODES</span><small><i /> Checking for new SMS</small></div>}
    {view === 'active' && active.some((order) => order.status === 'active') && <div className='number-alert info' role='status'><Info /><span><strong>Your number is ready.</strong> Please allow up to 10 minutes for the SMS code; cancellation is available after 10 minutes if it does not arrive.</span></div>}
    {view === 'active' && received.length > 0 && <div className='number-alert success' role='status'><CheckCircle2 /><span><strong>Your received OTPs stay visible below.</strong> They are also saved in Order History.</span><a className='number-alert-action' href='#account/orders'>Go to Order History</a></div>}
    <div className='number-inbox-list'>{visible.map((order) => {
      const cancelAt = new Date(order.cancelAvailableAt).getTime()
      const seconds = Number.isFinite(cancelAt) ? Math.max(0, Math.ceil((cancelAt - now) / 1000)) : 0
      const countdown = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
      const phone = '+' + String(order.phoneNumber).replace(/\D/g, '')
      const isActive = !['completed', 'refunded'].includes(order.status)
      const copyKey = order._id + '-code'
      return <article key={order._id} className={'number-receipt ' + order.status}>
        <div className='number-receipt-heading'><strong>{isActive ? 'Active number' : 'Number order'}</strong><span><i /> {labels[order.status] || 'Checking status'}</span></div>
        <div className='number-receipt-value'>
          <span className='number-country-mark' aria-hidden='true'><Globe2 /></span>
          <div><strong>{displayPhone(order.phoneNumber)}</strong><small>{order.serviceName || order.serviceCode}{order.countryName && <> · {order.countryName}</>}</small></div>
          {order.phoneNumber && <button className='number-copy-phone' type='button' aria-label={`Copy number ${displayPhone(order.phoneNumber)}`} onClick={() => copy(phone, order._id + '-phone')}>{copied === order._id + '-phone' ? <Check /> : <Copy />}</button>}
        </div>
        <div className={'number-sms-box ' + (order.smsCode ? 'received' : '')} aria-live='polite'>
          <small>{order.smsCode ? 'YOUR OTP CODE' : 'SMS INBOX'}</small>
          <strong>{order.smsCode || (order.status === 'refunded' ? 'Canceled — no code received' : 'Waiting for SMS…')}</strong>
          {!order.smsCode && isActive && <span>We’ll place the code here automatically as soon as it arrives.</span>}
        </div>
        {order.statusMessage && <p className='number-notice'>{order.statusMessage}</p>}
        {order.status === 'submission_review' && <p>Your reservation is awaiting confirmation. Contact support using the reference under Order details.</p>}
        {isActive && <div className='number-wait-timer'><Clock3 /><span>{seconds > 0 ? countdown : 'Ready to cancel'}</span></div>}
        {isActive && <div className='number-card-actions'>
          <button className='number-copy-otp' type='button' disabled={!order.smsCode} onClick={() => copy(order.smsCode, copyKey)}>{copied === copyKey ? <Check /> : <Copy />} {copied === copyKey ? 'OTP copied' : 'Copy OTP'}</button>
          {order.canCancel && <button className='number-cancel-button' type='button' disabled={seconds > 0 || Boolean(busyId)} onClick={() => setConfirmOrder(order)}>{busyId === order._id ? <><LoaderCircle className='spin' /> Canceling…</> : <><Trash2 /> Cancel</>}</button>}
        </div>}
        {!isActive && order.smsCode && <div className='number-card-actions number-history-actions'><button className='number-copy-otp' type='button' onClick={() => copy(order.smsCode, copyKey)}>{copied === copyKey ? <Check /> : <Copy />} {copied === copyKey ? 'OTP copied' : 'Copy OTP'}</button></div>}
        {order.canCancel && <p className='number-cancel-help'>{seconds > 0 ? 'You can cancel if no SMS arrives when the timer ends.' : 'Cancel now for a full wallet refund once the cancellation is confirmed.'}</p>}
        {order.status === 'refunded' && <p className='number-refund-note'>{money(order.sellingPriceKobo)} returned to your wallet.</p>}
        <details><summary>Order details</summary><dl><div><dt>Order reference</dt><dd>{order._id}</dd></div><div><dt>Paid</dt><dd>{money(order.sellingPriceKobo)}</dd></div><div><dt>Purchased</dt><dd>{new Date(order.createdAt).toLocaleString()}</dd></div></dl></details>
      </article>
    })}</div>
    {view === 'history' && past.length > 10 && <button className='number-history-toggle' type='button' onClick={() => setShowAll((value) => !value)}>{showAll ? 'Show fewer past orders' : 'Show all recent orders'}</button>}
    {confirmOrder && <div className='number-confirm-backdrop' role='presentation' onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmOrder(null) }}>
      <div className='number-confirm-dialog' role='alertdialog' aria-modal='true' aria-labelledby='number-confirm-title' aria-describedby='number-confirm-description' onKeyDown={(event) => { if (event.key === 'Escape') setConfirmOrder(null) }}>
        <span className='number-confirm-icon'><Trash2 /></span>
        <h4 id='number-confirm-title'>Cancel this number?</h4>
        <p id='number-confirm-description'>Are you sure you want to cancel <strong>{displayPhone(confirmOrder.phoneNumber)}</strong>? You will no longer receive an SMS on it. Your wallet will be refunded after cancellation is confirmed.</p>
        <div><button type='button' autoFocus onClick={() => setConfirmOrder(null)}>Keep number</button><button className='confirm-cancel' type='button' onClick={() => cancelOrder(confirmOrder)}><Trash2 /> Yes, cancel number</button></div>
      </div>
    </div>}
  </section>
}
