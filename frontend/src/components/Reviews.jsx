import { useEffect, useState } from 'react'
import { fetchFeaturedReviews } from '../api'
import styles from './Reviews.module.css'

const DEMO = [
  { _id:'d1', name:'محمد العمري',       rating:5, comment:'جودة استثنائية، الرسمة أجمل من الصور. وصل بسرعة وكان مغلفاً بشكل رائع.', productName:'النباتات الحالمة' },
  { _id:'d2', name:'سارة الزهراني',    rating:5, comment:'اشتريت الهودي وما قدرت أصدق الجودة! التصميم مختلف تماماً عن أي شيء شفته.', productName:'زهرة منتصف الليل' },
  { _id:'d3', name:'خالد المنصور',     rating:5, comment:'الكفر وصل وكأنه لوحة فنية. الألوان واضحة وما انمحت بعد شهرين استخدام.', productName:'سلسلة الفراشة' },
  { _id:'d4', name:'نورا الحربي',      rating:5, comment:'طلبت تصميم خاص وجاء أفضل من توقعاتي. فريق كيرا محترف جداً وسريع.', productName:'طلب خاص' },
  { _id:'d5', name:'عبدالله القحطاني', rating:4, comment:'التيشرت راقي جداً والطباعة ثابتة. سأطلب أكثر قريباً بالتأكيد.', productName:'موجة الهدوء' },
  { _id:'d6', name:'ريم السعدي',       rating:5, comment:'اشتريت طقم هدايا لأختي وانبهرت بالتغليف والتصميم. هدية مثالية ١٠٠٪.', productName:'هدايا كيرا' },
  { _id:'d7', name:'فيصل الدوسري',     rating:5, comment:'الكوتشات جاءت بتصميم أنيق وجودة ممتازة. بالتأكيد سأكرر التجربة.', productName:'كوتشات أصلية' },
  { _id:'d8', name:'هند الشمري',       rating:4, comment:'اللوحة أجمل ما توقعت، الألوان حية وعميقة. شكراً كيرا على الإبداع.', productName:'لوحات فنية' },
]

function Stars({ rating }) {
  return (
    <span className={styles.stars}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width="13" height="13" viewBox="0 0 24 24">
          <polygon
            points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            fill={i <= rating ? 'var(--accent)' : 'none'}
            stroke="var(--accent)" strokeWidth="2"
          />
        </svg>
      ))}
    </span>
  )
}

function Avatar({ name }) {
  const palettes = [
    { bg:'rgba(46,196,182,0.15)',  border:'rgba(46,196,182,0.4)',  color:'#2ec4b6' },
    { bg:'rgba(232,184,109,0.15)', border:'rgba(232,184,109,0.4)', color:'#e8b86d' },
    { bg:'rgba(217,95,95,0.15)',   border:'rgba(217,95,95,0.4)',   color:'#d95f5f' },
    { bg:'rgba(120,160,255,0.15)', border:'rgba(120,160,255,0.4)', color:'#78a0ff' },
    { bg:'rgba(160,120,220,0.15)', border:'rgba(160,120,220,0.4)', color:'#a078dc' },
  ]
  const p = palettes[name.charCodeAt(0) % palettes.length]
  return (
    <div className={styles.avatar}
      style={{ background:p.bg, border:`1px solid ${p.border}`, color:p.color }}>
      {name.charAt(0)}
    </div>
  )
}

export default function Reviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [paused, setPaused]   = useState(false)
  const [isDemo, setIsDemo]   = useState(false)

  useEffect(() => {
    fetchFeaturedReviews()
      .then(data => {
        if (data && data.length > 0) { setReviews(data); setIsDemo(false) }
        else { setReviews(DEMO); setIsDemo(true) }
      })
      .catch(() => { setReviews(DEMO); setIsDemo(true) })
      .finally(() => setLoading(false))
  }, [])

  // ── Ensure enough cards to fill the viewport for seamless loop ──
  // We need the set to be wide enough that -50% translate is a clean loop.
  // Pad to at least 8 items so there's no visible gap.
  const padded = reviews.length > 0
    ? reviews.length < 8
      ? Array.from({ length: Math.ceil(8 / reviews.length) }, () => reviews).flat()
      : reviews
    : []

  // Double the padded list — scroll from 0 to -50% then reset instantly
  const loopItems = [...padded, ...padded]

  const total = reviews.length || 1
  const avg = reviews.length
    ? (reviews.reduce((s,r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0'

  const counts = [5,4,3,2,1].map(n => ({
    n,
    pct: reviews.length
      ? Math.round(reviews.filter(r => r.rating === n).length / total * 100)
      : (n===5?80 : n===4?15 : 0)
  }))

  return (
    <section className={styles.section}>
      <div className={styles.inner}>

        {/* HEADER */}
        <div className={styles.header}>
          <div className={styles.headerText}>
            <p className={styles.label}>
              <span className={styles.line}/>
              Reviews
            </p>
            <h2 className={styles.heading}>ماذا يقول<br/><em>عملاؤنا</em></h2>
          </div>

          <div className={styles.statsCard}>
            <div className={styles.statsScore}>
              <span className={styles.scoreNum}>{avg}</span>
              <div className={styles.scoreRight}>
                <Stars rating={Math.round(parseFloat(avg))}/>
                <span className={styles.scoreSub}>
                  {isDemo ? '٨+ تقييم' : `${reviews.length}+ تقييم`}
                </span>
              </div>
            </div>
            <div className={styles.statsDivider}/>
            <div className={styles.statsBars}>
              {counts.map(({ n, pct }) => (
                <div key={n} className={styles.barRow}>
                  <span className={styles.barLabel}>{n}</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" className={styles.barStar}>
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                      fill={pct>0?'var(--accent)':'none'} stroke="var(--accent)" strokeWidth="2"/>
                  </svg>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{ width:`${pct}%` }}/>
                  </div>
                  <span className={styles.barPct}>{pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CAROUSEL */}
        {loading ? (
          <div className={styles.skeletonRow}>
            {[1,2,3,4].map(i => <div key={i} className={styles.skeleton}/>)}
          </div>
        ) : (
          <div
            className={styles.carouselWrap}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className={styles.fadeL}/>
            <div className={styles.fadeR}/>
            {/* The track scrolls from translateX(0) → translateX(-50%) then resets.
                Because both halves are identical, the reset is invisible = seamless loop */}
            <div className={`${styles.track} ${paused ? styles.trackPaused : ''}`}>
              {loopItems.map((r, i) => (
                <div key={`${r._id}-${i}`} className={styles.card}>
                  <span className={styles.quoteDecor}>"</span>
                  <p className={styles.comment}>{r.comment}</p>
                  <div className={styles.cardBottom}>
                    <Avatar name={r.name}/>
                    <div className={styles.cardMeta}>
                      <span className={styles.reviewer}>{r.name}</span>
                      {r.productName && <span className={styles.productTag}>✦ {r.productName}</span>}
                    </div>
                    <Stars rating={r.rating}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA — text wrapped in span so z-index works above ::before overlay */}
        <div className={styles.cta}>
          <a href="#shop" className={styles.ctaBtn}>
            <span className={styles.ctaText}>تسوق الآن وشارك تجربتك</span>
          </a>
        </div>

      </div>
    </section>
  )
}