import { lazy, Suspense, useCallback, useLayoutEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Minus, Plus, ShoppingCartSimple } from '@phosphor-icons/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Barcode } from './components/Barcode'
import { money, services } from './data/services'

gsap.registerPlugin(ScrollTrigger)

const ProductStage = lazy(() => import('./components/ProductStage').then((module) => ({ default: module.ProductStage })))

function useReceiptMotion() {
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const context = gsap.context(() => {
      gsap.from('[data-hero-line]', {
        yPercent: 110,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power4.out',
      })
      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 84%', once: true },
        })
      })
    })
    return () => context.revert()
  }, [])
}

function ServicePicker({ selectedId, onSelect, onAdd }) {
  const selected = services.find((service) => service.id === selectedId)

  return (
    <section id="services" className="service-picker" aria-labelledby="services-title">
      <div className="section-heading" data-reveal>
        <p className="eyebrow">Pick from the shelf</p>
        <h2 id="services-title">Four staples. No filler.</h2>
      </div>

      <div className="service-tabs" aria-label="Choose a service">
        {services.map((service) => (
          <button
            key={service.id}
            type="button"
            className={service.id === selectedId ? 'service-tab is-active' : 'service-tab'}
            aria-pressed={service.id === selectedId}
            onClick={() => onSelect(service.id)}
          >
            <span>{service.short}</span>
            <strong>{money.format(service.price)}</strong>
          </button>
        ))}
      </div>

      <div className="service-detail" data-reveal>
        <div>
          <span className="pack-type">{selected.pack}</span>
          <h3>{selected.name}</h3>
          <p>{selected.description}</p>
        </div>
        <ul aria-label={`${selected.name} includes`}>
          {selected.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}
        </ul>
        <div className="service-buy">
          <Barcode code={selected.barcode} compact />
          <button type="button" className="primary-button" onClick={() => onAdd(selected.id)}>
            Add service
            <Plus weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}

function NutritionTable() {
  return (
    <section className="nutrition-section" aria-labelledby="nutrition-title">
      <div className="nutrition-intro" data-reveal>
        <h2 id="nutrition-title">Made with useful ingredients.</h2>
        <p>Every engagement is packed around the problem, then cut to what the launch actually needs.</p>
      </div>
      <div className="nutrition-label" data-reveal>
        <div className="nutrition-title">
          <span>Studio facts</span>
          <strong>Per project</strong>
        </div>
        <table>
          <caption className="sr-only">How Basket Studio runs a project</caption>
          <thead>
            <tr><th scope="col">Ingredient</th><th scope="col">Daily value</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">Senior attention</th><td>Always</td></tr>
            <tr><th scope="row">Useful prototypes</th><td>Early</td></tr>
            <tr><th scope="row">Feedback loops</th><td>Weekly</td></tr>
            <tr><th scope="row">Mystery process</th><td>0g</td></tr>
          </tbody>
        </table>
        <p className="nutrition-footnote">Scope, timing, and deliverables are agreed before the first design round.</p>
      </div>
    </section>
  )
}

function AnalogSection() {
  return (
    <section className="analog-section" aria-labelledby="analog-title">
      <div className="analog-copy" data-reveal>
        <h2 id="analog-title">Pixels meet the checkout belt.</h2>
        <p>We prototype the packaging in 3D, then test the idea as a physical object under unforgiving flash.</p>
      </div>
      <figure className="analog-photo" data-reveal>
        <img
          src="/images/analog-packaging-checkout.jpg"
          width="1536"
          height="1024"
          loading="lazy"
          alt="Four abstract service packages photographed with direct flash on a supermarket checkout belt"
        />
        <figcaption>Analog packaging study for the digital product aisle.</figcaption>
      </figure>
    </section>
  )
}

function Cart({ quantities, onIncrement, onDecrement }) {
  const items = services.filter((service) => quantities[service.id])
  const total = items.reduce((sum, service) => sum + service.price * quantities[service.id], 0)
  const brief = items.map((service) => `${quantities[service.id]} x ${service.name}: ${money.format(service.price * quantities[service.id])}`).join('\n')
  const checkoutHref = `mailto:hello@basket.studio?subject=${encodeURIComponent('Project basket')}&body=${encodeURIComponent(`Hi Basket Studio,\n\nI would like to discuss:\n${brief}\n\nEstimated basket: ${money.format(total)}\n`)}`

  return (
    <section id="cart" className="cart-section" aria-labelledby="cart-title">
      <div className="cart-heading" data-reveal>
        <ShoppingCartSimple weight="bold" aria-hidden="true" />
        <h2 id="cart-title">Your project basket</h2>
        <p>Sample starting prices. Final scope comes after a short call.</p>
      </div>

      <div className="receipt" data-reveal>
        <div className="receipt-brand">
          <strong>BASKET STUDIO</strong>
          <span>CREATIVE GOODS</span>
        </div>
        <div className="receipt-meta">
          <span>ORDER: NEW PROJECT</span>
          <span>TERMS: GOOD IDEAS ONLY</span>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your basket is empty.</p>
            <a href="#services">Browse the shelf <ArrowUpRight aria-hidden="true" /></a>
          </div>
        ) : (
          <ul className="cart-list" aria-label="Services in cart">
            {items.map((service) => (
              <li key={service.id}>
                <div className="cart-item-main">
                  <div>
                    <strong>{service.name}</strong>
                    <span>{service.pack}</span>
                  </div>
                  <data value={service.price * quantities[service.id]}>{money.format(service.price * quantities[service.id])}</data>
                </div>
                <div className="cart-item-tools">
                  <Barcode code={service.barcode} compact />
                  <div className="quantity" aria-label={`${service.name} quantity`}>
                    <button type="button" onClick={() => onDecrement(service.id)} aria-label={`Remove one ${service.name}`}><Minus weight="bold" aria-hidden="true" /></button>
                    <span aria-live="polite">{quantities[service.id]}</span>
                    <button type="button" onClick={() => onIncrement(service.id)} aria-label={`Add one ${service.name}`}><Plus weight="bold" aria-hidden="true" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <dl className="totals">
          <div><dt>Subtotal</dt><dd>{money.format(total)}</dd></div>
          <div><dt>Discovery call</dt><dd>Included</dd></div>
          <div className="grand-total"><dt>Starting total</dt><dd>{money.format(total)}</dd></div>
        </dl>

        {items.length ? (
          <a className="checkout-button" href={checkoutHref}>Send project basket <ArrowUpRight weight="bold" aria-hidden="true" /></a>
        ) : (
          <button type="button" className="checkout-button" disabled>Send project basket</button>
        )}
        <Barcode code="8 60214 20260 6" />
        <p className="receipt-thanks">Thank you for shopping independent.</p>
      </div>
    </section>
  )
}

export default function App() {
  const [selectedId, setSelectedId] = useState(services[0].id)
  const [quantities, setQuantities] = useState({})
  const [announcement, setAnnouncement] = useState('')
  const selected = services.find((service) => service.id === selectedId)
  const cartCount = useMemo(() => Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0), [quantities])
  const selectService = useCallback((id) => setSelectedId(id), [])

  useReceiptMotion()

  const increment = useCallback((id) => {
    setQuantities((current) => ({ ...current, [id]: (current[id] || 0) + 1 }))
    const service = services.find((item) => item.id === id)
    setAnnouncement(`${service.name} added to your project basket.`)
  }, [])

  const decrement = useCallback((id) => {
    setQuantities((current) => {
      const next = Math.max((current[id] || 0) - 1, 0)
      const updated = { ...current, [id]: next }
      if (!next) delete updated[id]
      return updated
    })
    const service = services.find((item) => item.id === id)
    setAnnouncement(`${service.name} quantity reduced.`)
  }, [])

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>

      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Basket Studio home">BASKET*</a>
        <nav aria-label="Primary">
          <a href="#services">Services</a>
          <a href="#studio">Process</a>
          <a href="#cart" className="cart-link">Cart <span aria-label={`${cartCount} items`}>{String(cartCount).padStart(2, '0')}</span></a>
        </nav>
      </header>

      <main id="main-content">
        <section id="top" className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-kicker" data-hero-line>Independent creative agency</p>
            <h1 id="hero-title"><span data-hero-line>Services,</span><span data-hero-line>packaged.</span></h1>
            <p data-hero-line>Brand, web, and motion packed to move from first idea to launch.</p>
            <a className="primary-button hero-button" href="#services" data-hero-line>Shop services <ArrowDownRight weight="bold" aria-hidden="true" /></a>
          </div>
          <div className="hero-product">
            <Suspense fallback={<div className="stage-state" role="status">Opening the product aisle...</div>}>
              <ProductStage services={services} selectedId={selectedId} onSelect={selectService} />
            </Suspense>
            <div className="price-sticker" aria-live="polite">
              <span>{selected.short}</span>
              <strong>{money.format(selected.price)}</strong>
            </div>
          </div>
        </section>

        <ServicePicker selectedId={selectedId} onSelect={selectService} onAdd={increment} />
        <div id="studio"><NutritionTable /></div>
        <AnalogSection />
        <Cart quantities={quantities} onIncrement={increment} onDecrement={decrement} />
      </main>

      <footer className="site-footer">
        <div><strong>BASKET*</strong><span>Creative goods since right now.</span></div>
        <address><a href="mailto:hello@basket.studio">hello@basket.studio</a></address>
        <a href="#top">Back to top <ArrowUpRight aria-hidden="true" /></a>
      </footer>
    </div>
  )
}
