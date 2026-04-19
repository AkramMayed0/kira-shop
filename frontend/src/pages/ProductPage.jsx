import { useState, useEffect, useRef } from 'react'
import { fetchProduct, fetchProducts, fetchReviews, createReview } from '../api'
import { useCustomerAuth } from '../context/CustomerAuthContext'
import styles from './ProductPage.module.css'

function Stars({ rating, size = 13 }) {
  return (
    <span className={styles.starsWrap}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            fill={i <= Math.round(rating) ? 'var(--accent)' : 'none'} stroke="var(--accent)" strokeWidth="2"/>
        </svg>
      ))}
    </span>
  )
}

function StarPicker({ value, onChange }) {
  const [hov, setHov] = useState(0)
  return (
    <span className={styles.starPicker}>
      {[1,2,3,4,5].map(i => (
        <button key={i} type="button" className={styles.starPickBtn}
          onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(0)} onClick={() => onChange(i)}>
          <svg width="24" height="24" viewBox="0 0 24 24">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
              fill={(hov || value) >= i ? 'var(--accent)' : 'none'}
              stroke={(value >= i || hov >= i) ? 'var(--accent)' : 'var(--text-muted)'}
              strokeWidth="2"/>
          </svg>
        </button>
      ))}
    </span>
  )
}

export default function ProductPage({ productId, onBack }) {
  const { customer } = useCustomerAuth()

  const [product,  setProduct]  = useState(null)
  const [related,  setRelated]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [imgIndex, setImgIndex] = useState(0)
  const [imgLoaded,setImgLoaded]= useState(false)
  const [copied,   setCopied]   = useState(false)

  // Reviews
  const [reviews,    setReviews]    = useState([])
  const [showAll,    setShowAll]    = useState(false)
  const [sort,       setSort]       = useState('highest')
  const [showForm,   setShowForm]   = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitDone, setSubmitDone] = useState(false)
  const [formError,  setFormError]  = useState('')
  const [form,       setForm]       = useState({ rating: 0, comment: '' })
  const reviewsRef = useRef(null)

  async function load(id) {
    setLoading(true); setImgLoaded(false); setImgIndex(0)
    setShowAll(false); setShowForm(false); setSubmitDone(false)
    try {
      const p = await fetchProduct(id)
      setProduct(p)
      const [all, revs] = await Promise.all([
        fetchProducts().catch(() => []),
        fetchReviews(id).catch(() => [])
      ])
      setRelated(all.filter(r => r.category === p.category && r._id !== id).slice(0, 4))
      setReviews(revs)
    } catch { setProduct(null) }
    finally { setLoading(false) }
  }

  useEffect(() => { load(productId) }, [productId])
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])
  useEffect(() => {
    const fn = e => { if (e.key === 'Escape') onBack() }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onBack])

  function share() {
    navigator.clipboard?.writeText(`${window.location.origin}/#product-${productId}`)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  // Called when user clicks "اكتب تقييمك"
  function handleReviewClick() {
    if (!customer) {
      window.location.href = '/profile'
    } else {
      setShowForm(v => !v)
      setSubmitDone(false)
    }
  }

  async function submitReview(e) {
    e.preventDefault(); setFormError('')
    if (!form.rating)         { setFormError('الرجاء اختيار تقييم بالنجوم'); return }
    if (!form.comment.trim()) { setFormError('الرجاء كتابة تعليقك'); return }
    setSubmitting(true)
    try {
      const r = await createReview(productId, { rating: form.rating, comment: form.comment })
      setReviews(prev => [r, ...prev])
      setSubmitDone(true); setShowForm(false)
      setForm({ rating: 0, comment: '' })
    } catch (err) { setFormError(err.message) }
    finally { setSubmitting(false) }
  }

  const sorted = [...reviews].sort((a, b) =>
    sort === 'highest' ? b.rating - a.rating :
    sort === 'lowest'  ? a.rating - b.rating :
    new Date(b.createdAt) - new Date(a.createdAt)
  )
  const displayed = showAll ? sorted : sorted.slice(0, 3)

  const images = product?.image ? [product.image] : []
  const wa = product
    ? `https://wa.me/+967733262227?text=${encodeURIComponent(`مرحبا، أريد طلب: ${product.name} — ${product.type} — السعر ${product.price} ريال`)}`
    : 'https://wa.me/+967733262227'
  const cats = { tshirt: 'تيشرت', hoodie: 'هودي', case: 'كفر موبايل', boots: 'بواتي', art: 'لوحات فنية', gift: 'هدايا' }
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null

  // Check if current customer already reviewed this product
  const alreadyReviewed = customer && reviews.some(r => r.customerEmail === customer.email)

  const SORT_OPTIONS = [
    { key: 'highest', icon: '↑', label: 'الأعلى تقييماً' },
    { key: 'lowest',  icon: '↓', label: 'الأدنى تقييماً' },
    { key: 'newest',  icon: '⊙', label: 'الأحدث' },
  ]

  return (
      <div className={styles.backdrop} onClick={e => e.target === e.currentTarget && onBack()}>
        <div className={styles.panel}>

          {/* TOP BAR */}
          <div className={styles.topBar}>
            <nav className={styles.breadcrumb}>
              <button className={styles.breadcrumbLink} onClick={onBack}>المتجر</button>
              {product && <>
                <span className={styles.breadcrumbSep}>›</span>
                <button className={styles.breadcrumbLink} onClick={onBack}>{cats[product.category] || product.type}</button>
                <span className={styles.breadcrumbSep}>›</span>
                <span className={styles.breadcrumbCurrent}>{product.name}</span>
              </>}
            </nav>
            <div className={styles.topActions}>
              <button className={styles.iconBtn} onClick={share}>
                {copied
                  ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="var(--teal)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  : <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth="1.6"/><circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth="1.6"/><circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth="1.6"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" stroke="currentColor" strokeWidth="1.6"/></svg>}
              </button>
              <button className={styles.closeIconBtn} onClick={onBack}>
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </button>
            </div>
          </div>

          {loading ? <div className={styles.loadingState}><div className={styles.spinner}/></div>
          : !product ? (
            <div className={styles.errorState}>
              <p>المنتج غير موجود</p>
              <button onClick={onBack} className={styles.btnPrimary}><span className={styles.btnText}>العودة للمتجر</span></button>
            </div>
          ) : (
            <div className={styles.scrollBody}>
              <div className={styles.mainGrid}>

                {/* GALLERY */}
                <div className={styles.galleryCol}>
                  <div className={styles.imageFrame}>
                    {product.badge && (
                      <span className={`${styles.badge}${product.badgeType === 'art' ? ' ' + styles.badgeArt : product.badgeType === 'sale' ? ' ' + styles.badgeSale : ''}`}>
                        {product.badge}
                      </span>
                    )}
                    <div className={styles.mainImageWrap}>
                      {images.length > 0
                        ? <img key={imgIndex} src={images[imgIndex]} alt={product.name}
                            className={`${styles.mainImage}${imgLoaded ? ' ' + styles.imgIn : ''}`}
                            onLoad={() => setImgLoaded(true)}/>
                        : <div className={styles.emojiDisplay} style={{ background: product.bgGradient }}>
                            <span>{product.emoji}</span>
                          </div>}
                    </div>
                    <span className={`${styles.corner} ${styles.c1}`}/>
                    <span className={`${styles.corner} ${styles.c2}`}/>
                    <span className={`${styles.corner} ${styles.c3}`}/>
                    <span className={`${styles.corner} ${styles.c4}`}/>
                  </div>
                  <div className={styles.galleryFooter}>
                    <div className={styles.dots}>
                      {images.length > 1
                        ? images.map((_, i) => (
                            <button key={i} className={`${styles.dot}${i === imgIndex ? ' ' + styles.dotActive : ''}`}
                              onClick={() => { setImgLoaded(false); setImgIndex(i) }}/>
                          ))
                        : <span className={styles.dotSingle}/>}
                    </div>
                    <a href={`https://wa.me/+967733262227?text=${encodeURIComponent(`مرحبا، أريد تصميم مشابه لـ: ${product.name}`)}`}
                      target="_blank" rel="noreferrer" className={styles.findSimilar}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.8"/>
                        <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                      </svg>
                      طلب تصميم مشابه
                    </a>
                  </div>
                </div>

                {/* INFO */}
                <div className={styles.infoCol}>
                  <h1 className={styles.productName}>{product.name}</h1>

                  {avg && (
                    <button className={styles.ratingPill}
                      onClick={() => reviewsRef.current?.scrollIntoView({ behavior: 'smooth' })}>
                      <Stars rating={parseFloat(avg)} size={12}/>
                      <span>{avg}</span>
                      <span className={styles.ratingCount}>({reviews.length} تقييم)</span>
                    </button>
                  )}

                  <div className={styles.priceRow}>
                    <span className={styles.price}>{product.price.toLocaleString()}</span>
                    <span className={styles.priceCurrency}>ريال يمني</span>
                  </div>

                  <div className={styles.ctaRow}>
                    <a href={wa} target="_blank" rel="noreferrer" className={styles.btnPrimary}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" className={styles.btnIcon}>
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      <span className={styles.btnText}>اطلب الآن</span>
                    </a>
                    <a href="https://instagram.com/kirastore.ye" target="_blank" rel="noreferrer" className={styles.btnSecondary}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className={styles.btnIcon}>
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                      <span>تواصل معنا</span>
                    </a>
                  </div>

                  <div className={styles.tagsRow}>
                    <span className={styles.tag}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="7" y1="7" x2="7.01" y2="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                      {cats[product.category] || product.type}
                    </span>
                    {product.badge && (
                      <span className={`${styles.tag} ${styles.tagAccent}`}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        {product.badge}
                      </span>
                    )}
                    <span className={styles.tag}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      صنع بحب
                    </span>
                    <span className={styles.tag}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><rect x="1" y="3" width="15" height="13" rx="1" stroke="currentColor" strokeWidth="2"/><path d="M16 8h4l3 3v5h-7V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="5.5" cy="18.5" r="2.5" stroke="currentColor" strokeWidth="2"/><circle cx="18.5" cy="18.5" r="2.5" stroke="currentColor" strokeWidth="2"/></svg>
                      توصيل متاح
                    </span>
                  </div>

                  {product.description && <p className={styles.description}>{product.description}</p>}
                </div>
              </div>

              {/* ════ REVIEWS ════ */}
              <div className={styles.reviewsSection} ref={reviewsRef}>
                <div className={styles.reviewsHeader}>
                  <div className={styles.reviewsTitleRow}>
                    <h2 className={styles.reviewsTitle}>
                      <span className={styles.relatedLine}/>آراء العملاء
                      {reviews.length > 0 && <span className={styles.reviewsCount}>{reviews.length}</span>}
                    </h2>
                    {avg && (
                      <div className={styles.avgBlock}>
                        <span className={styles.avgNumber}>{avg}</span>
                        <Stars rating={parseFloat(avg)} size={14}/>
                      </div>
                    )}
                  </div>

                  {/* Write review button — gated by auth */}
                  {alreadyReviewed ? (
                    <span className={styles.alreadyReviewed}>✓ قيّمت هذا المنتج</span>
                  ) : (
                    <button className={styles.writeReviewBtn} onClick={handleReviewClick}>
                      {showForm ? 'إلغاء' : '+ اكتب تقييمك'}
                    </button>
                  )}
                </div>

                {/* Sort */}
                {reviews.length > 1 && (
                  <div className={styles.sortControl}>
                    <span className={styles.sortLabel}>ترتيب:</span>
                    <div className={styles.sortSegment}>
                      {SORT_OPTIONS.map(s => (
                        <button key={s.key}
                          className={`${styles.sortSeg}${sort === s.key ? ' ' + styles.sortSegActive : ''}`}
                          onClick={() => setSort(s.key)}>
                          <span className={styles.sortIcon}>{s.icon}</span>
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Auth gate banner — show when not logged in and tried to review */}
                {!customer && (
                  <div className={styles.authGate}>
                    <div className={styles.authGateText}>
                      <span className={styles.authGateIcon}>✦</span>
                      <div>
                        <p className={styles.authGateTitle}>شاركنا تجربتك مع هذا المنتج</p>
                        <p className={styles.authGateSub}>سجّل دخولك أو أنشئ حساباً مجانياً لكتابة تقييمك</p>
                      </div>
                    </div>
                    <div className={styles.authGateBtns}>
                      <a href="/profile" className={styles.authGateLogin}>دخول</a>
                      <a href="/profile" className={styles.authGateRegister}>حساب جديد</a>
                    </div>
                  </div>
                )}

                {/* Review form — only for logged-in customers */}
                {showForm && customer && (
                  <form className={styles.reviewForm} onSubmit={submitReview}>
                    <div className={styles.reviewFormWho}>
                      <span className={styles.reviewFormAvatar}>{customer.name.charAt(0)}</span>
                      <span className={styles.reviewFormName}>تقييم بواسطة <strong>{customer.name}</strong></span>
                    </div>
                    <div className={styles.formStarRow}>
                      <span className={styles.formStarLabel}>تقييمك:</span>
                      <StarPicker value={form.rating} onChange={r => setForm(f => ({ ...f, rating: r }))}/>
                    </div>
                    <textarea className={styles.formTextarea}
                      placeholder="شاركنا رأيك في المنتج..."
                      value={form.comment}
                      onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                      rows={3} maxLength={500}/>
                    {formError && <p className={styles.formError}>⚠ {formError}</p>}
                    <button type="submit" className={styles.formSubmit} disabled={submitting}>
                      {submitting ? <span className={styles.spinnerSm}/> : 'إرسال التقييم'}
                    </button>
                  </form>
                )}

                {submitDone && <div className={styles.submitSuccess}>✓ شكراً {customer?.name}! تم إضافة تقييمك بنجاح</div>}

                {reviews.length === 0 ? (
                  <p className={styles.noReviews}>لا توجد تقييمات بعد — كن أول من يقيّم!</p>
                ) : (
                  <>
                    <div className={styles.reviewsList}>
                      {displayed.map(r => (
                        <div key={r._id} className={styles.reviewCard}>
                          <div className={styles.reviewTop}>
                            <div className={styles.reviewerAvatar}>{r.name.charAt(0).toUpperCase()}</div>
                            <div className={styles.reviewerInfo}>
                              <span className={styles.reviewerName}>{r.name}</span>
                              <Stars rating={r.rating} size={12}/>
                            </div>
                            <span className={styles.reviewDate}>
                              {new Date(r.createdAt).toLocaleDateString('ar-YE', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <p className={styles.reviewComment}>{r.comment}</p>
                        </div>
                      ))}
                    </div>
                    {reviews.length > 3 && (
                      <button className={styles.viewAllBtn} onClick={() => setShowAll(v => !v)}>
                        {showAll ? 'عرض أقل ↑' : `عرض كل التقييمات (${reviews.length}) ↓`}
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* RELATED */}
              {related.length > 0 && (
                <div className={styles.relatedSection}>
                  <h2 className={styles.relatedTitle}><span className={styles.relatedLine}/>قد يعجبك أيضاً</h2>
                  <div className={styles.relatedGrid}>
                    {related.map(r => (
                      <button key={r._id} className={styles.relatedCard}
                        onClick={() => { setProduct(null); load(r._id); window.history.replaceState({ productId: r._id }, '', `#product-${r._id}`) }}>
                        <div className={styles.relatedImg} style={{ background: r.image ? 'transparent' : r.bgGradient }}>
                          {r.image ? <img src={r.image} alt={r.name}/> : <span>{r.emoji}</span>}
                          {r.badge && <span className={`${styles.relatedBadge}${r.badgeType === 'sale' ? ' ' + styles.badgeSale : r.badgeType === 'art' ? ' ' + styles.badgeArt : ''}`}>{r.badge}</span>}
                        </div>
                        <div className={styles.relatedInfo}>
                          <span className={styles.relatedName}>{r.name}</span>
                          <span className={styles.relatedPrice}>{r.price} ريال</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
  )
}