import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { upload } from '@vercel/blob/client'
import { Ban, CircleUserRound, ExternalLink, FileText, ImageIcon, Layers3, LoaderCircle, PackagePlus, Pencil, Search, ShieldCheck, SlidersHorizontal, Trash2, UploadCloud, UserCheck, Users, Wifi, Wrench } from 'lucide-react'
import SocialIcon from './SocialIcon'

const money = (kobo) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(kobo || 0) / 100)
const pricingSource = (source) => ({ managed: 'LMS inventory', bulkacc: 'BulkAcc', sujan: 'Sujan Department', boosting: 'Boosting', number: 'Numbers' }[source] || source)
const MANAGEABLE_ADMIN_EMAIL = '404peaceolowosagba@gmail.com'
const PRICING_SECTIONS = [
  { id: 'logs', label: 'Logs', sources: ['managed', 'bulkacc', 'sujan', 'goodluckstore'] },
  { id: 'number', label: 'Numbers', sources: ['number'] },
  { id: 'boosting', label: 'Boosting', sources: ['boosting'] },
]
const formatType = (file) => {
  const name = String(file?.name || '').toLowerCase()
  if (name.endsWith('.txt') && (!file?.type || file.type === 'text/plain')) return 'TXT'
  if (name.endsWith('.pdf') && (!file?.type || file.type === 'application/pdf')) return 'PDF'
  return ''
}

export default function AdminPanel() {
  const [tab, setTab] = useState('vouchers')
  const [assets, setAssets] = useState([])
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [userTotals, setUserTotals] = useState({ users: 0, orders: 0 })
  const [pricingServices, setPricingServices] = useState([])
  const [pricingLoadedSections, setPricingLoadedSections] = useState([])
  const [pricingSection, setPricingSection] = useState('logs')
  const [pricingSearch, setPricingSearch] = useState('')
  const [visiblePricingCount, setVisiblePricingCount] = useState(10000)
  const [editingPricingId, setEditingPricingId] = useState('')
  const [editingPricingPrice, setEditingPricingPrice] = useState('')
  const [boostingAdjustmentPercent, setBoostingAdjustmentPercent] = useState('0')
  const [numberMarkupPercent, setNumberMarkupPercent] = useState({ '1': '30', '2': '45', '3': '60' })
  const [numberCountryId, setNumberCountryId] = useState('')
  const [numberServiceCode, setNumberServiceCode] = useState('')
  const [editingNumberPrices, setEditingNumberPrices] = useState(false)
  const [numberTierPrices, setNumberTierPrices] = useState({})
  const [esimPlans, setEsimPlans] = useState([])
  const [esimPrices, setEsimPrices] = useState({})
  const [tools, setTools] = useState([])
  const [editingTool, setEditingTool] = useState(null)
  const [pictures, setPictures] = useState([])
  const [editingPicture, setEditingPicture] = useState(null)
  const [userSearch, setUserSearch] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')
  const [state, setState] = useState('idle')
  const [message, setMessage] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [editingAssetId, setEditingAssetId] = useState('')
  const [assetPrice, setAssetPrice] = useState('')
  const [editingProductId, setEditingProductId] = useState('')
  const [productPrice, setProductPrice] = useState('')

  const loadData = useCallback(async (selectedTab = tab) => {
    const routes = {
      vouchers: '/api/admin/vouchers', pricing: '/api/admin/pricing?section=logs', esim: '/api/admin/esim',
      tools: '/api/admin/tools', pictures: '/api/admin/pictures', files: '/api/admin/assets', users: '/api/admin/users',
    }
    const response = await fetch(routes[selectedTab], { cache: 'no-store' })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(payload.message || 'Unable to load this admin section')
    if (selectedTab === 'files') setAssets(payload.assets || [])
    if (selectedTab === 'vouchers') setProducts(payload.products || [])
    if (selectedTab === 'users') { setUsers(payload.users || []); setUserTotals(payload.totals || { users: 0, orders: 0 }) }
    if (selectedTab === 'pricing') {
      const services = payload.services || []
      setPricingServices(services)
      setPricingLoadedSections(['logs'])
      setBoostingAdjustmentPercent(String(payload.boostingAdjustmentPercent ?? 0))
      setNumberMarkupPercent(Object.fromEntries(Object.entries(payload.numberMarkupPercent || { '1': 30, '2': 45, '3': 60 }).map(([key, value]) => [key, String(value)])))
    }
    if (selectedTab === 'esim') {
      const plans = payload.plans || []
      setEsimPlans(plans)
      setEsimPrices(Object.fromEntries(plans.map((plan) => [plan.id, plan.priceKobo ? String(plan.priceKobo / 100) : ''])))
    }
    if (selectedTab === 'tools') setTools(payload.tools || [])
    if (selectedTab === 'pictures') setPictures(payload.pictures || [])
  }, [tab])

  useEffect(() => { loadData().catch((error) => setMessage(error.message)) }, [loadData])

  const replacePricingServices = (sectionId, services) => {
    const sources = PRICING_SECTIONS.find((section) => section.id === sectionId)?.sources || []
    setPricingServices((current) => [...current.filter((service) => !sources.includes(service.source)), ...services])
  }

  const loadPricingSection = async (sectionId) => {
    setState('loading'); setMessage('')
    const response = await fetch(`/api/admin/pricing?section=${encodeURIComponent(sectionId)}`, { cache: 'no-store' })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || 'Unable to load pricing'); return }
    replacePricingServices(sectionId, payload.services || [])
    setPricingLoadedSections((current) => current.includes(sectionId) ? current : [...current, sectionId])
    setBoostingAdjustmentPercent(String(payload.boostingAdjustmentPercent ?? 0))
    setNumberMarkupPercent(Object.fromEntries(Object.entries(payload.numberMarkupPercent || { '1': 30, '2': 45, '3': 60 }).map(([key, value]) => [key, String(value)])))
    setState('idle')
  }

  async function postVoucher(body, form) {
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/vouchers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || 'Request failed'); return }
    form.reset(); setState('success')
    setMessage(body.action === 'createProduct' ? 'Log product published.' : `${payload.insertedCount} unique delivery codes added${payload.skippedCount ? `; ${payload.skippedCount} duplicates skipped` : ''}.`)
    await loadData()
  }

  const createProduct = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const image = formData.get('image')
    setState('loading'); setMessage('')
    try {
      let imageUrl = ''
      if (image instanceof File && image.size) {
        const imageData = new FormData()
        imageData.set('image', image)
        const imageResponse = await fetch('/api/admin/voucher-images', { method: 'POST', body: imageData })
        const imagePayload = await imageResponse.json().catch(() => ({}))
        if (!imageResponse.ok) throw new Error(imagePayload.message || 'Image upload failed')
        imageUrl = imagePayload.imageUrl
      }
      const data = Object.fromEntries(formData)
      delete data.image
      await postVoucher({ action: 'createProduct', ...data, imageUrl }, form)
    } catch (error) {
      setState('error'); setMessage(error.message || 'Unable to create product')
    }
  }

  const addInventory = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    await postVoucher({ action: 'addInventory', ...Object.fromEntries(new FormData(form)) }, form)
  }

  const uploadAsset = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const file = formData.get('file')
    setState('loading'); setMessage(''); setUploadProgress(0)
    try {
      if (!(file instanceof File) || !file.size) throw new Error('Choose a file to upload')
      if (file.size > 100 * 1024 * 1024) throw new Error('Files must be 100 MB or smaller')
      if (!['PDF', 'TXT'].includes(formatType(file))) throw new Error('Choose a PDF or TXT file')
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
      const blob = await upload(`formats/${Date.now()}-${safeName}`, file, {
        access: 'private',
        handleUploadUrl: '/api/admin/assets/upload',
        contentType: file.type || undefined,
        multipart: file.size > 10 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => setUploadProgress(Math.round(percentage)),
      })
      const response = await fetch('/api/admin/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.get('title'), description: formData.get('description'),
          category: formData.get('category'), price: formData.get('price'),
          fileName: file.name, blobUrl: blob.url,
        }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Upload failed')
      form.reset(); setState('success'); setMessage(`${formatType(file)} published and available in the Format library.`); await loadData()
    } catch (error) {
      setState('error'); setMessage(error.message || 'Upload failed')
    } finally {
      setUploadProgress(0)
    }
  }

  const editAssetPrice = (asset) => {
    setEditingAssetId(asset._id)
    setAssetPrice(String(Number(asset.priceKobo || 0) / 100))
    setMessage('')
  }

  const saveAssetPrice = async (assetId) => {
    setState('loading'); setMessage('')
    try {
      const response = await fetch('/api/admin/assets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId, price: assetPrice }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Unable to update price')
      setAssets((current) => current.map((asset) => asset._id === assetId ? { ...asset, priceKobo: payload.asset.priceKobo } : asset))
      setEditingAssetId(''); setAssetPrice(''); setState('success'); setMessage('Format price updated.')
    } catch (error) {
      setState('error'); setMessage(error.message || 'Unable to update price')
    }
  }

  const editProductPrice = (product) => {
    setEditingProductId(product._id)
    setProductPrice(String(Number(product.priceKobo || 0) / 100))
    setMessage('')
  }

  const saveProductPrice = async (productId) => {
    setState('loading'); setMessage('')
    try {
      const response = await fetch('/api/admin/vouchers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, price: productPrice }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Unable to update price')
      setProducts((current) => current.map((product) => product._id === productId ? { ...product, priceKobo: payload.product.priceKobo } : product))
      setEditingProductId(''); setProductPrice(''); setState('success'); setMessage('Log product price updated.')
    } catch (error) {
      setState('error'); setMessage(error.message || 'Unable to update price')
    }
  }

  const toggleProductPublication = async (product) => {
    const isPublished = !product.isPublished
    if (!isPublished && !window.confirm(`Move ${product.title} to draft? It will disappear from the customer logs marketplace.`)) return
    setState('loading'); setMessage('')
    try {
      const response = await fetch('/api/admin/vouchers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product._id, isPublished }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Unable to update publication status')
      setProducts((current) => current.map((item) => item._id === product._id ? { ...item, isPublished: payload.product.isPublished } : item))
      setState('success'); setMessage(isPublished ? 'Log product is live in the marketplace.' : 'Log product moved to draft.')
    } catch (error) {
      setState('error'); setMessage(error.message || 'Unable to update publication status')
    }
  }

  const toggleBan = async (user) => {
    const action = user.isBanned ? 'unban' : 'ban'
    if (!window.confirm(`${action === 'ban' ? 'Ban' : 'Unban'} ${user.email}?`)) return
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/users', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, isBanned: !user.isBanned }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || `Unable to ${action} user`); return }
    setUsers((current) => current.map((item) => item.id === user.id ? { ...item, isBanned: !user.isBanned } : item))
    setState('success'); setMessage(`${user.email} has been ${action === 'ban' ? 'banned' : 'unbanned'}.`)
  }

  const toggleAdmin = async (user) => {
    const appointing = !user.isAdmin
    const action = appointing ? 'appoint as an administrator' : 'remove administrator access from'
    if (!window.confirm(`${appointing ? 'Appoint' : 'Remove'} ${user.email} ${appointing ? 'as an administrator' : 'from the administrator team'}?`)) return
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/users', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, isAdmin: appointing }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || `Unable to ${action} this user`); return }
    setUsers((current) => current.map((item) => item.id === user.id ? { ...item, isAdmin: payload.isAdmin } : item))
    setState('success'); setMessage(appointing ? `${user.email} is now an administrator.` : `${user.email} no longer has administrator access.`)
  }

  const deleteUser = async (user) => {
    if (user.isProtectedAdmin || user.isCurrentAdmin) return
    if (!window.confirm(`Permanently delete ${user.email} and all of their purchase history? This cannot be undone.`)) return
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/users', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: user.id }) })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || 'Unable to delete user'); return }
    setUsers((current) => current.filter((item) => item.id !== user.id))
    setSelectedUserId(''); setState('success'); setMessage(`${user.email} and their account data were permanently deleted.`)
  }

  const editServicePrice = (service) => {
    setEditingPricingId(service.id)
    setEditingPricingPrice(String(Number(service.priceKobo || 0) / 100))
    setMessage('')
  }

  const saveServicePrice = async (serviceId) => {
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/pricing', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prices: { [serviceId]: editingPricingPrice }, mode: 'merge', section: pricingSection }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || 'Unable to update pricing'); return }
    const services = payload.services || []
    replacePricingServices(pricingSection, services)
    setEditingPricingId(''); setEditingPricingPrice('')
    setState('success'); setMessage('Service price updated. The new catalog and checkout price is now active.')
  }

  const saveBoostingAdjustment = async (event) => {
    event.preventDefault()
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/pricing', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ boostingAdjustmentPercent, section: 'boosting' }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || 'Unable to update boosting prices'); return }
    replacePricingServices('boosting', payload.services || [])
    setBoostingAdjustmentPercent(String(payload.boostingAdjustmentPercent ?? 0))
    setState('success'); setMessage('Boosting percentage saved. Fixed boosting overrides were cleared and all prices were recalculated.')
  }

  const saveNumberMarkup = async (event) => {
    event.preventDefault()
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/pricing', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ numberMarkupPercent, section: 'number' }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || 'Unable to update number percentages'); return }
    replacePricingServices('number', payload.services || [])
    setNumberMarkupPercent(Object.fromEntries(Object.entries(payload.numberMarkupPercent || {}).map(([key, value]) => [key, String(value)])))
    setState('success'); setMessage('Budget, Silver, and Gold percentages saved. Live catalog and checkout prices are now updated.')
  }

  const editNumberTierPrices = (tiers) => {
    setNumberTierPrices(Object.fromEntries(tiers.map((tier) => [tier.id, String(Number(tier.priceKobo || 0) / 100)])))
    setEditingNumberPrices(true)
    setMessage('')
  }

  const saveNumberTierPrices = async () => {
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/pricing', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prices: numberTierPrices, mode: 'merge', section: 'number' }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || 'Unable to update number prices'); return }
    replacePricingServices('number', payload.services || [])
    setEditingNumberPrices(false); setNumberTierPrices({})
    setState('success'); setMessage('Budget, Silver, and Gold fixed prices saved. These prices now override the percentage calculation for this service.')
  }

  const saveEsimPricing = async (event) => {
    event.preventDefault()
    setState('loading'); setMessage('')
    const response = await fetch('/api/admin/esim', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prices: esimPrices }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) { setState('error'); setMessage(payload.message || 'Unable to update eSIM prices'); return }
    const plans = payload.plans || []
    setEsimPlans(plans)
    setEsimPrices(Object.fromEntries(plans.map((plan) => [plan.id, plan.priceKobo ? String(plan.priceKobo / 100) : ''])))
    setState('success'); setMessage('eSIM prices saved. Priced plans are now available for purchase.')
  }

  const saveTool = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    setState('loading'); setMessage('')
    try {
      const response = await fetch('/api/admin/tools', {
        method: editingTool ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingTool ? { ...values, toolId: editingTool._id } : values),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Unable to save tool')
      form.reset(); setEditingTool(null); setState('success'); setMessage(editingTool ? 'Tool updated.' : 'Tool added to Quick Actions.'); await loadData()
    } catch (error) {
      setState('error'); setMessage(error.message || 'Unable to save tool')
    }
  }

  const deleteTool = async (tool) => {
    if (!window.confirm(`Remove ${tool.name} from the Tools page?`)) return
    setState('loading'); setMessage('')
    try {
      const response = await fetch('/api/admin/tools', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ toolId: tool._id }) })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Unable to remove tool')
      setTools((current) => current.filter((item) => item._id !== tool._id)); setEditingTool(null); setState('success'); setMessage('Tool removed.')
    } catch (error) {
      setState('error'); setMessage(error.message || 'Unable to remove tool')
    }
  }

  const savePicture = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const image = formData.get('previewImage')
    const values = Object.fromEntries(formData)
    delete values.previewImage
    setState('loading'); setMessage('')
    try {
      let previewUrl = editingPicture?.previewUrl || ''
      if (image instanceof File && image.size) {
        const imageData = new FormData()
        imageData.set('image', image)
        const imageResponse = await fetch('/api/admin/picture-previews', { method: 'POST', body: imageData })
        const imagePayload = await imageResponse.json().catch(() => ({}))
        if (!imageResponse.ok) throw new Error(imagePayload.message || 'Preview upload failed')
        previewUrl = imagePayload.previewUrl
      }
      if (!previewUrl) throw new Error('Choose a preview image')
      const response = await fetch('/api/admin/pictures', {
        method: editingPicture ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPicture ? { ...values, previewUrl, pictureId: editingPicture._id } : { ...values, previewUrl }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Unable to save picture')
      form.reset(); setEditingPicture(null); setState('success'); setMessage(editingPicture ? 'Picture updated.' : 'Picture added to Working Pictures.'); await loadData()
    } catch (error) {
      setState('error'); setMessage(error.message || 'Unable to save picture')
    }
  }

  const deletePicture = async (picture) => {
    if (!window.confirm(`Remove ${picture.title} from Working Pictures? Existing order records will remain.`)) return
    setState('loading'); setMessage('')
    try {
      const response = await fetch('/api/admin/pictures', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pictureId: picture._id }) })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Unable to remove picture')
      setPictures((current) => current.filter((item) => item._id !== picture._id)); setEditingPicture(null); setState('success'); setMessage('Picture removed.')
    } catch (error) {
      setState('error'); setMessage(error.message || 'Unable to remove picture')
    }
  }

  const filteredUsers = users.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(userSearch.trim().toLowerCase()))
  const deferredPricingSearch = useDeferredValue(pricingSearch)
  const pricingSectionCounts = useMemo(() => Object.fromEntries(PRICING_SECTIONS.map((section) => [
    section.id, section.id === 'number'
      ? new Set(pricingServices.filter((service) => service.source === 'number').map((service) => `${service.countryId}:${service.serviceCode}`)).size
      : pricingServices.reduce((total, service) => total + Number(section.sources.includes(service.source)), 0),
  ])), [pricingServices])
  const activePricingSection = PRICING_SECTIONS.find((section) => section.id === pricingSection) || PRICING_SECTIONS[0]
  const sectionPricingServices = useMemo(() => pricingServices.filter((service) => activePricingSection.sources.includes(service.source)), [pricingServices, activePricingSection])
  const filteredPricingServices = useMemo(() => {
    const query = deferredPricingSearch.trim().toLowerCase()
    if (!query) return sectionPricingServices
    return sectionPricingServices.filter((service) => `${service.title} ${service.category} ${service.source}`.toLowerCase().includes(query))
  }, [sectionPricingServices, deferredPricingSearch])
  const visiblePricingServices = filteredPricingServices.slice(0, visiblePricingCount)
  const numberPricingServices = useMemo(() => pricingServices.filter((service) => service.source === 'number'), [pricingServices])
  const numberCountries = useMemo(() => Array.from(new Map(numberPricingServices.map((service) => [service.countryId, service.country])).entries()).sort((left, right) => left[1].localeCompare(right[1])), [numberPricingServices])
  const numberServices = useMemo(() => Array.from(new Map(numberPricingServices.filter((service) => service.countryId === numberCountryId).map((service) => [service.serviceCode, service.service])).entries()).sort((left, right) => left[1].localeCompare(right[1])), [numberPricingServices, numberCountryId])
  const selectedNumberTiers = useMemo(() => numberPricingServices.filter((service) => service.countryId === numberCountryId && service.serviceCode === numberServiceCode).sort((left, right) => Number(left.serverId) - Number(right.serverId)), [numberPricingServices, numberCountryId, numberServiceCode])
  const selectedUser = users.find((user) => user.id === selectedUserId) || filteredUsers[0]

  return <section className='admin-panel'>
    <header><span><ShieldCheck /></span><div><small>ADMIN WORKSPACE</small><h2>Store inventory</h2><p>Create log listings, bulk-load unique delivery codes, and manage downloadable products.</p></div></header>
    <div className='admin-tabs'>
      <button className={tab === 'vouchers' ? 'active' : ''} onClick={() => { setTab('vouchers'); setMessage('') }}><CircleUserRound /> Logs</button>
      <button className={tab === 'pricing' ? 'active' : ''} onClick={() => { setTab('pricing'); setMessage('') }}><SlidersHorizontal /> Pricing</button>
      <button className={tab === 'esim' ? 'active' : ''} onClick={() => { setTab('esim'); setMessage('') }}><Wifi /> eSIM</button>
      <button className={tab === 'tools' ? 'active' : ''} onClick={() => { setTab('tools'); setMessage('') }}><Wrench /> Working Tools</button>
      <button className={tab === 'pictures' ? 'active' : ''} onClick={() => { setTab('pictures'); setMessage('') }}><ImageIcon /> Working Pictures</button>
      <button className={tab === 'files' ? 'active' : ''} onClick={() => { setTab('files'); setMessage('') }}><FileText /> Files & formats</button>
      <button className={tab === 'users' ? 'active' : ''} onClick={() => { setTab('users'); setMessage('') }}><Users /> Users</button>
    </div>
    {message && <p className={'admin-message banner ' + state}>{message}</p>}

    {tab === 'vouchers' ? <>
      <div className='admin-grid voucher-admin-grid'>
        <form onSubmit={createProduct}>
          <div className='admin-form-title'><PackagePlus /><span><strong>Create log product</strong><small>This becomes visible in the customer marketplace.</small></span></div>
          <label>Product title<input name='title' required maxLength='120' placeholder='Premium digital log package' /></label>
          <div className='admin-form-row'><label>Brand<input name='brand' required maxLength='60' placeholder='Product brand' /></label><label>Category<input name='category' maxLength='60' defaultValue='Logs' /></label></div>
          <label>Description<textarea name='description' maxLength='500' placeholder='Product details and delivery information' /></label>
          <label className='admin-product-image'><UploadCloud /><span><strong>Product image</strong><small>JPG, PNG, WebP or GIF · max 3 MB</small></span><input name='image' type='file' accept='.jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif' required /></label>
          <label>Price (NGN)<input name='price' type='number' min='100' step='50' required /></label>
          <button disabled={state === 'loading'}>{state === 'loading' ? <LoaderCircle className='spin' /> : <PackagePlus />} Publish product</button>
        </form>

        <form onSubmit={addInventory}>
          <div className='admin-form-title'><Layers3 /><span><strong>Bulk upload codes</strong><small>One unused delivery code per line. Maximum 500.</small></span></div>
          <label>Log product<select name='productId' required defaultValue=''><option value='' disabled>Select a product</option>{products.map((product) => <option value={product._id} key={product._id}>{product.title} · {product.stockCount} in stock</option>)}</select></label>
          <label>Delivery codes<textarea className='code-textarea' name='codes' required spellCheck='false' placeholder={'CODE-ONE\nCODE-TWO\nCODE-THREE'} /></label>
          <p className='admin-security-note'><ShieldCheck /> Codes are encrypted before storage, deduplicated, and never returned by public product APIs.</p>
          <button disabled={state === 'loading' || !products.length}>{state === 'loading' ? <LoaderCircle className='spin' /> : <UploadCloud />} Add codes to stock</button>
        </form>
      </div>
      <aside className='admin-product-list'><div><span>LOG PRODUCTS</span><strong>{products.length}</strong></div>{products.length ? products.map((product) => <article key={product._id}><SocialIcon category={product.category} title={product.title} /><span><strong>{product.title}</strong><small>{money(product.priceKobo)} · {product.stockCount} available</small></span>{editingProductId === product._id
        ? <div className='admin-asset-price-editor admin-product-price-editor'><input aria-label={`New price for ${product.title}`} type='number' min='100' step='50' value={productPrice} onChange={(event) => setProductPrice(event.target.value)} /><button type='button' disabled={state === 'loading'} onClick={() => saveProductPrice(product._id)}>Save</button><button type='button' onClick={() => { setEditingProductId(''); setProductPrice('') }}>Cancel</button></div>
        : <div className='admin-product-actions'><button className='admin-asset-edit' type='button' onClick={() => editProductPrice(product)}>Edit price</button><button className={`admin-product-publish ${product.isPublished ? 'live' : 'draft'}`} type='button' disabled={state === 'loading'} onClick={() => toggleProductPublication(product)}>{product.isPublished ? 'Move to draft' : 'Publish'}</button></div>}<em className={product.isPublished ? 'live' : 'draft'}>{product.isPublished ? 'live' : 'draft'}</em></article>) : <p>Create your first log product, then add codes to its stock.</p>}</aside>
    </> : tab === 'pricing' ? <section className='admin-pricing admin-service-pricing'>
      <header><SlidersHorizontal /><div><small>LIVE PRICING CONTROL</small><h3>Manage account, number, and boosting prices</h3><p>Use percentage pricing for all numbers or set fixed prices for individual country services. Saved prices apply in both the catalog and checkout.</p></div></header>
      <nav className='admin-pricing-sections' aria-label='Pricing sections'>
        {PRICING_SECTIONS.map((section) => <button type='button' className={pricingSection === section.id ? 'active' : ''} key={section.id} onClick={() => { setPricingSection(section.id); setPricingSearch(''); setVisiblePricingCount(60); setEditingPricingId(''); setEditingPricingPrice(''); setEditingNumberPrices(false); setNumberTierPrices({}); if (!pricingLoadedSections.includes(section.id)) loadPricingSection(section.id).catch((error) => { setState('error'); setMessage(error.message) }) }}>
          <span>{section.label}</span><strong>{pricingLoadedSections.includes(section.id) ? pricingSectionCounts[section.id] || 0 : '…'}</strong>
        </button>)}
      </nav>
      {pricingSection === 'number' ? <div className='admin-number-pricing'>
        <form className='admin-number-tier-panel' onSubmit={saveNumberMarkup}>
          <header><div><small>LIVE SUPPLIER COST + MARKUP</small><h4>Number tier percentages</h4><p>These percentages apply to every country and service in both the customer catalog and checkout.</p></div></header>
          <div className='admin-number-tier-grid'>{[
            ['1', 'Budget', 'Lowest live supplier cost plus your Budget markup'],
            ['2', 'Silver', 'Live supplier cost plus your Silver markup'],
            ['3', 'Gold', 'Live supplier cost plus your Gold markup'],
          ].map(([serverId, tier, note]) => <article key={serverId}>
            <span>OPTION {serverId}</span><h5>{tier}</h5><small>{note}</small>
            <label className='percentage'><input aria-label={`${tier} markup percentage`} type='number' min='0' max='1000' step='0.1' value={numberMarkupPercent[serverId] ?? ''} onChange={(event) => setNumberMarkupPercent((current) => ({ ...current, [serverId]: event.target.value }))} required /><span>%</span></label>
            <em>Supplier cost + {numberMarkupPercent[serverId] || 0}%</em>
          </article>)}</div>
          <div className='admin-number-pricing-note'><SlidersHorizontal /><span><strong>Default live pricing</strong><small>These percentages calculate every number price unless you set a fixed price for a specific country and service below.</small></span></div>
          <footer><button type='submit' disabled={state === 'loading'}>{state === 'loading' ? <LoaderCircle className='spin' /> : <SlidersHorizontal />} Apply all percentages</button></footer>
        </form>
        <div className='admin-number-selectors'>
          <label>Country<select value={numberCountryId} onChange={(event) => { setNumberCountryId(event.target.value); setNumberServiceCode(''); setEditingNumberPrices(false); setNumberTierPrices({}) }}><option value=''>Select countryâ€¦</option>{numberCountries.map(([id, country]) => <option value={id} key={id}>{country}</option>)}</select></label>
          <label>Service<select value={numberServiceCode} disabled={!numberCountryId} onChange={(event) => { setNumberServiceCode(event.target.value); setEditingNumberPrices(false); setNumberTierPrices({}) }}><option value=''>Select serviceâ€¦</option>{numberServices.map(([code, service]) => <option value={code} key={code}>{service}</option>)}</select></label>
        </div>
        {selectedNumberTiers.length ? <section className='admin-number-tier-panel'>
          <header><div><small>FIXED PRICE OVERRIDE</small><h4>{numberCountries.find(([id]) => id === numberCountryId)?.[1]} Â· {numberServices.find(([code]) => code === numberServiceCode)?.[1]}</h4><p>Set exact Budget, Silver, and Gold prices for this service. These override the percentages above.</p></div>{!editingNumberPrices && <button type='button' onClick={() => editNumberTierPrices(selectedNumberTiers)}><Pencil /> Edit all tiers</button>}</header>
          <div className='admin-number-tier-grid'>{selectedNumberTiers.map((tier) => <article key={tier.id}>
            <span>OPTION {tier.serverId}</span><h5>{tier.tier}</h5><small>{tier.serverId === '1' ? 'Budget fixed customer price' : tier.serverId === '2' ? 'Silver fixed customer price' : 'Gold fixed customer price'}</small>
            {editingNumberPrices ? <label><span>â‚¦</span><input aria-label={`${tier.tier} fixed price`} type='number' min='100' max='10000000' step='50' value={numberTierPrices[tier.id] || ''} onChange={(event) => setNumberTierPrices((current) => ({ ...current, [tier.id]: event.target.value }))} /></label> : <strong>{money(tier.priceKobo)}</strong>}
          </article>)}</div>
          {editingNumberPrices && <footer><button type='button' className='secondary' onClick={() => { setEditingNumberPrices(false); setNumberTierPrices({}) }}>Cancel</button><button type='button' disabled={state === 'loading' || selectedNumberTiers.some((tier) => !numberTierPrices[tier.id])} onClick={saveNumberTierPrices}>{state === 'loading' ? <LoaderCircle className='spin' /> : <Pencil />} Save fixed prices</button></footer>}
        </section> : <div className='admin-number-empty'><SlidersHorizontal /><strong>{numberCountryId ? 'Choose a service' : 'Choose a country'}</strong><span>{numberCountryId ? 'Select a service to set exact Budget, Silver, and Gold prices.' : 'Use the selectors to add a fixed-price override.'}</span></div>}
      </div> : <>{pricingSection === 'boosting' && <form className='admin-boosting-adjustment' onSubmit={saveBoostingAdjustment}>
        <label><span>Adjust all calculated boosting prices</span><div><input aria-label='Boosting price percentage adjustment' type='number' min='-90' max='1000' step='0.1' value={boostingAdjustmentPercent} onChange={(event) => setBoostingAdjustmentPercent(event.target.value)} required /><strong>%</strong></div><small>Prices start from the provider API rate converted to naira. Use a positive number to increase prices or a negative number to decrease them.</small></label>
        <div className='admin-boosting-adjustment-preview'><small>CURRENT EFFECT</small><strong>{Number(boostingAdjustmentPercent) > 0 ? `+${boostingAdjustmentPercent}%` : `${boostingAdjustmentPercent || 0}%`}</strong></div>
        <button disabled={state === 'loading'}>{state === 'loading' ? <LoaderCircle className='spin' /> : <SlidersHorizontal />} Apply percentage</button>
      </form>}<label className='admin-pricing-search'><Search /><input value={pricingSearch} onChange={(event) => { setPricingSearch(event.target.value); setVisiblePricingCount(60) }} placeholder={`Search ${activePricingSection.label.toLowerCase()} services`} /></label>
      <div className='admin-service-price-form'>
        <div className='admin-service-price-list'>
          {visiblePricingServices.map((service) => <article key={service.id} className='admin-service-price-row'>
            <span><strong>{service.title}</strong><small>{service.category} · {pricingSource(service.source)}</small></span>
            {editingPricingId === service.id
              ? <div className='admin-service-price-editor'><strong>₦</strong><input autoFocus aria-label={`Price for ${service.title}`} type='number' min='100' max='10000000' step='50' value={editingPricingPrice} onChange={(event) => setEditingPricingPrice(event.target.value)} required /><button type='button' disabled={state === 'loading' || !editingPricingPrice} onClick={() => saveServicePrice(service.id)}>Save</button><button type='button' onClick={() => { setEditingPricingId(''); setEditingPricingPrice('') }}>Cancel</button></div>
              : <div className='admin-service-price-display'><strong>{money(service.priceKobo)}</strong><button type='button' onClick={() => editServicePrice(service)}>Edit price</button></div>}
          </article>)}
          {!filteredPricingServices.length && <p className='admin-service-price-empty'>{sectionPricingServices.length ? 'No services match your search.' : `No ${activePricingSection.label.toLowerCase()} services are available right now.`}</p>}
        </div>
        {visiblePricingServices.length < filteredPricingServices.length && <div className='admin-pricing-load-more'><span>Showing {visiblePricingServices.length} of {filteredPricingServices.length}</span><button type='button' onClick={() => setVisiblePricingCount((count) => count + 60)}>Load 60 more</button></div>}
      </div></>}
    </section> : tab === 'esim' ? <section className='admin-pricing esim-admin-pricing'>
      <header><Wifi /><div><small>eSIM PRICING</small><h3>Set plan prices</h3><p>Leave a price blank to keep that plan unavailable. Customers can only purchase plans with a saved price.</p></div></header>
      <form onSubmit={saveEsimPricing}>
        {esimPlans.map((plan) => <label key={plan.id}><span>{plan.name}</span><div><strong>₦</strong><input type='number' min='100' step='100' value={esimPrices[plan.id] || ''} onChange={(event) => setEsimPrices((current) => ({ ...current, [plan.id]: event.target.value }))} placeholder='Not set' /></div><small>{plan.description}</small></label>)}
        <button disabled={state === 'loading'}>{state === 'loading' ? <LoaderCircle className='spin' /> : <Wifi />} Save eSIM prices</button>
      </form>
    </section> : tab === 'tools' ? <div className='admin-grid tools-admin-grid'>
      <form onSubmit={saveTool} key={editingTool?._id || 'new-tool'}>
        <div className='admin-form-title'><Wrench /><span><strong>{editingTool ? 'Edit website tool' : 'Add website tool'}</strong><small>This appears in the customer Tools page.</small></span></div>
        <label>Tool name<input name='name' required maxLength='120' defaultValue={editingTool?.name || ''} placeholder='Canva Pro' /></label>
        <label>Website link<input name='url' type='text' inputMode='url' required defaultValue={editingTool?.url || ''} placeholder='https://example.com' /></label>
        <label>Price (NGN)<input name='price' type='number' min='0' step='50' required defaultValue={editingTool ? Number(editingTool.priceKobo || 0) / 100 : ''} placeholder='0 for free' /></label>
        <button disabled={state === 'loading'}>{state === 'loading' ? <LoaderCircle className='spin' /> : <Wrench />}{editingTool ? 'Save changes' : 'Add tool'}</button>
        {editingTool && <button className='admin-cancel-tool' type='button' onClick={() => setEditingTool(null)}>Cancel editing</button>}
      </form>
      <aside><div><span>WEBSITE TOOLS</span><strong>{tools.length}</strong></div>{tools.length ? tools.map((tool) => <article className='admin-tool-row' key={tool._id}>
        <ExternalLink />
        <span><strong>{tool.name}</strong><small>{money(tool.priceKobo)} · {tool.url}</small></span>
        <div className='admin-tool-actions'><button type='button' onClick={() => { setEditingTool(tool); setMessage('') }}>Edit</button><button type='button' aria-label={`Remove ${tool.name}`} onClick={() => deleteTool(tool)}><Trash2 /></button></div>
      </article>) : <p>No website tools yet.</p>}</aside>
    </div> : tab === 'pictures' ? <div className='admin-grid pictures-admin-grid'>
      <form onSubmit={savePicture} key={editingPicture?._id || 'new-picture'}>
        <div className='admin-form-title'><ImageIcon /><span><strong>{editingPicture ? 'Edit picture' : 'Add working picture'}</strong><small>Customers see the preview; the download link stays locked until payment.</small></span></div>
        <label>Picture title<input name='title' required maxLength='120' defaultValue={editingPicture?.title || ''} placeholder='Premium workspace portrait' /></label>
        <label>Description<textarea name='description' maxLength='500' defaultValue={editingPicture?.description || ''} placeholder='Describe the picture and what the buyer receives' /></label>
        {editingPicture && <div className='admin-current-preview'><img src={editingPicture.previewUrl} alt='' /><span><strong>Current preview</strong><small>Choose a new file below only if you want to replace it.</small></span></div>}
        <label className='admin-product-image'><UploadCloud /><span><strong>{editingPicture ? 'Replace preview picture' : 'Upload preview picture'}</strong><small>JPG, PNG, WebP or GIF · max 5 MB</small></span><input name='previewImage' type='file' accept='.jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif' required={!editingPicture} /></label>
        <label>Private download link<input name='downloadUrl' type='text' inputMode='url' required defaultValue={editingPicture?.downloadUrl || ''} placeholder='https://drive.example.com/full-quality-file' /></label>
        <label>Price (NGN)<input name='price' type='number' min='0' step='50' required defaultValue={editingPicture ? Number(editingPicture.priceKobo || 0) / 100 : ''} placeholder='2500' /></label>
        <button disabled={state === 'loading'}>{state === 'loading' ? <LoaderCircle className='spin' /> : <ImageIcon />}{editingPicture ? 'Save changes' : 'Publish picture'}</button>
        {editingPicture && <button className='admin-cancel-tool' type='button' onClick={() => setEditingPicture(null)}>Cancel editing</button>}
      </form>
      <aside><div><span>WORKING PICTURES</span><strong>{pictures.length}</strong></div>{pictures.length ? pictures.map((picture) => <article className='admin-tool-row admin-picture-row' key={picture._id}>
        <img src={picture.previewUrl} alt='' loading='lazy' />
        <span><strong>{picture.title}</strong><small>{money(picture.priceKobo)} · Download link protected</small></span>
        <div className='admin-tool-actions'><button type='button' onClick={() => { setEditingPicture(picture); setMessage('') }}>Edit</button><button type='button' aria-label={`Remove ${picture.title}`} onClick={() => deletePicture(picture)}><Trash2 /></button></div>
      </article>) : <p>No pictures yet.</p>}</aside>
    </div> : tab === 'files' ? <div className='admin-grid'>
      <form onSubmit={uploadAsset}>
        <input name='category' type='hidden' value='formats' />
        <label>Title<input name='title' required maxLength='120' placeholder='Product title' /></label>
        <label>Description<textarea name='description' maxLength='500' placeholder='What the customer receives' /></label>
        <label>Price (NGN)<input name='price' type='number' min='1000' step='100' defaultValue='1000' required /></label>
        <label className='admin-file'><UploadCloud /><span><strong>Choose file</strong><small>PDF or TXT · max 100 MB</small></span><input name='file' type='file' accept='.pdf,.txt,application/pdf,text/plain' required /></label>
        <button disabled={state === 'loading'}>{state === 'loading' ? <LoaderCircle className='spin' /> : <UploadCloud />}{state === 'loading' ? `Uploading${uploadProgress ? ` ${uploadProgress}%` : '...'}` : 'Publish file'}</button>
      </form>
      <aside><div><span>UPLOADS</span><strong>{assets.length}</strong></div>{assets.length ? assets.map((asset) => <article className='admin-asset-row' key={asset._id}>
        <FileText />
        <span><strong>{asset.title}</strong><small>{asset.fileName} · {money(asset.priceKobo)}</small></span>
        {editingAssetId === asset._id
          ? <div className='admin-asset-price-editor'><input aria-label={`New price for ${asset.title}`} type='number' min='1000' step='100' value={assetPrice} onChange={(event) => setAssetPrice(event.target.value)} /><button type='button' disabled={state === 'loading'} onClick={() => saveAssetPrice(asset._id)}>Save</button><button type='button' onClick={() => { setEditingAssetId(''); setAssetPrice('') }}>Cancel</button></div>
          : <button className='admin-asset-edit' type='button' onClick={() => editAssetPrice(asset)}>Edit price</button>}
      </article>) : <p>No uploads yet.</p>}</aside>
    </div> : <div className='admin-users'>
      <div className='admin-user-summary'>
        <article><Users /><span><small>USERS</small><strong>{userTotals.users || users.length}</strong></span></article>
        <article><ShieldCheck /><span><small>ADMINS</small><strong>{users.filter((user) => user.isAdmin).length}</strong></span></article>
        <article><Ban /><span><small>BANNED</small><strong>{users.filter((user) => user.isBanned).length}</strong></span></article>
        <article><Layers3 /><span><small>ORDERS</small><strong>{userTotals.orders || users.reduce((sum, user) => sum + user.orderCount, 0)}</strong></span></article>
      </div>
      <div className='admin-user-layout'>
        <aside className='admin-user-list'>
          <label className='admin-user-search'><Search /><input value={userSearch} onChange={(event) => setUserSearch(event.target.value)} placeholder='Search name or email' /></label>
          <div>{filteredUsers.map((user) => <button key={user.id} className={selectedUser?.id === user.id ? 'active' : ''} onClick={() => setSelectedUserId(user.id)}>
            <CircleUserRound /><span><strong>{user.name || 'Unnamed user'}</strong><small>{user.email}</small></span><em className={user.isAdmin ? 'admin' : user.isBanned ? 'banned' : ''}>{user.isAdmin ? 'admin' : user.isBanned ? 'banned' : 'active'}</em>
          </button>)}{!filteredUsers.length && <p>No users match your search.</p>}</div>
        </aside>
        <main className='admin-user-detail'>{selectedUser ? <>
          <header><div><small>{selectedUser.isAdmin ? 'ADMINISTRATOR ACCOUNT' : 'USER ACCOUNT'}</small><h3>{selectedUser.name || 'Unnamed user'}</h3><p>{selectedUser.email}</p></div><div className='admin-user-actions'>{selectedUser.isAdmin && <button className='remove-admin' disabled={selectedUser.isProtectedAdmin || selectedUser.isCurrentAdmin || state === 'loading'} onClick={() => toggleAdmin(selectedUser)}><ShieldCheck />Remove admin</button>}<button className={selectedUser.isBanned ? 'unban' : 'ban'} disabled={selectedUser.isProtectedAdmin || selectedUser.isCurrentAdmin || state === 'loading'} onClick={() => toggleBan(selectedUser)}>{selectedUser.isBanned ? <UserCheck /> : <Ban />}{selectedUser.isBanned ? 'Unban user' : 'Ban user'}</button>{selectedUser.email?.toLowerCase() === MANAGEABLE_ADMIN_EMAIL && <button className='delete-user' disabled={selectedUser.isProtectedAdmin || selectedUser.isCurrentAdmin || state === 'loading'} onClick={() => deleteUser(selectedUser)}><Trash2 />Delete permanently</button>}</div></header>
          <div className='admin-user-meta'><span><small>Wallet</small><strong>{money(selectedUser.balanceKobo)}</strong></span><span><small>Total spent</small><strong>{money(selectedUser.totalSpentKobo)}</strong></span><span><small>Joined</small><strong>{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : '—'}</strong></span></div>
          <h4>Purchase history <span>{selectedUser.orderCount}</span></h4>
          <div className='admin-orders'>{selectedUser.orders.length ? selectedUser.orders.map((order) => <article key={`${order.type}-${order.id}`}>
            <div><span className='admin-order-type'>{order.type}</span><strong>{order.item}</strong><small>{order.createdAt ? new Date(order.createdAt).toLocaleString() : 'Date unavailable'}</small></div>
            <div><strong>{money(order.amountKobo)}</strong><small>Status: {order.status}</small></div>
            <dl><div><dt>Order ID</dt><dd>{order.id}</dd></div><div><dt>Request ID</dt><dd>{order.requestId || '—'}</dd></div>{order.apiOrderId && <div><dt>API order ID</dt><dd>{order.apiOrderId}</dd></div>}</dl>
          </article>) : <p className='admin-empty-orders'>This user has not bought anything yet.</p>}</div>
        </> : <p>Select a user to view their account and purchases.</p>}</main>
      </div>
    </div>}
  </section>
}
