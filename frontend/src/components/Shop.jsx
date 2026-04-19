import { useState, useEffect } from 'react'
import styles from './Shop.module.css'
import { fetchProducts } from '../api'

const tabs = [
  { key: 'all',    label: 'الكل' },
  { key: 'tshirt', label: 'تيشرتات' },
  { key: 'hoodie', label: 'هوديات' },
  { key: 'case',   label: 'كفرات' },
  { key: 'boots',  label: 'بواتي' },
  { key: 'art',    label: 'لوحات' },
  { key: 'gift',   label: 'هدايا' },
]

const DEMO = [
  { _id:'1', category:'tshirt', emoji:'🌿', name:'النباتات الحالمة', type:'تيشرت', price:250, bgGradient:'linear-gradient(135deg,#0d2e2c,#1a4a47)', badge:'جديد', badgeType:'' },
  { _id:'2', category:'hoodie', emoji:'🌙', name:'زهرة منتصف الليل', type:'هودي', price:450, bgGradient:'linear-gradient(135deg,#2a2010,#3d300a)', badge:'جديد', badgeType:'' },
  { _id:'3', category:'case',   emoji:'🦋', name:'سلسلة الفراشة', type:'كفر موبايل', price:180, bgGradient:'linear-gradient(135deg,#1e102a,#2e1a40)', badge:'فن', badgeType:'art' },
  { _id:'4', category:'tshirt', emoji:'🌊', name:'موجة الهدوء', type:'تيشرت', price:250, bgGradient:'linear-gradient(135deg,#0d1e2a,#0e2a3d)', badge:'', badgeType:'' },
  { _id:'5', category:'hoodie', emoji:'🔥', name:'الجمر والرماد', type:'هودي', price:450, bgGradient:'linear-gradient(135deg,#2a1010,#3d1515)', badge:'الأكثر طلبًا', badgeType:'sale' },
  { _id:'6', category:'case',   emoji:'🌸', name:'بتلة وحبر', type:'كفر موبايل', price:180, bgGradient:'linear-gradient(135deg,#102a10,#153d15)', badge:'فن', badgeType:'art' },
]

export default function Shop({ onProductClick }) {
  const [active, setActive] = useState('all')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
      .then(data => setProducts(data.length > 0 ? data : DEMO))
      .catch(() => setProducts(DEMO))
      .finally(() => setLoading(false))
  }, [])

  const visible = products.filter(p => active === 'all' || p.category === active)

  function handleCardClick(e, product) {
    // Don't trigger if clicking the "اطلب الان" button
    if (e.target.closest('a')) return
    if (onProductClick) onProductClick(product._id)
  }

  return (
    <section id="shop" className={styles.section}>
      <div className={styles.header}>
        <div>
          <p className={styles.label}><span className={styles.line}></span>Collaction</p>
          <h2 className={styles.heading}>تسوق <em>الان</em></h2>
        </div>

        {/* Desktop tabs */}
        <div className={styles.tabs}>
          {tabs.map(t => (
            <button
              key={t.key}
              className={`${styles.tab} ${active === t.key ? styles.activeTab : ''}`}
              onClick={() => setActive(t.key)}
            >{t.label}</button>
          ))}
        </div>

        {/* Mobile dropdown */}
        <div className={styles.dropdown}>
          <select
            className={styles.dropdownSelect}
            value={active}
            onChange={e => setActive(e.target.value)}
          >
            {tabs.map(t => (
              <option key={t.key} value={t.key}>{t.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}><div className={styles.spinner}></div></div>
      ) : (
        <div className={styles.grid}>
          {visible.map(p => (
            <div
              key={p._id}
              className={styles.card}
              onClick={e => handleCardClick(e, p)}
              style={{ cursor: 'pointer' }}
            >
              <div className={styles.img} style={{ background: p.image ? 'none' : p.bgGradient }}>
                {p.image
                  ? <img src={p.image} alt={p.name} className={styles.productImg} />
                  : <span>{p.emoji}</span>
                }
                {p.badge && (
                  <span className={`${styles.badge} ${p.badgeType === 'art' ? styles.art : p.badgeType === 'sale' ? styles.sale : ''}`}>
                    {p.badge}
                  </span>
                )}
              </div>
              <div className={styles.info}>
                <div className={styles.category}>{p.type}</div>
                <div className={styles.name}>{p.name}</div>
                {p.description && <div className={styles.desc}>{p.description}</div>}
                <div className={styles.footer}>
                  <div className={styles.price}><small>يبدأ من</small> {p.price} ريال يمني</div>
                  <a href="#contact" className={styles.orderBtn}>اطلب الان</a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}