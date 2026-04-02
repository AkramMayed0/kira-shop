import { useEffect, useState } from 'react'
import { useReveal } from '../hooks/useReveal'
import styles from './Categories.module.css'
import { fetchSettings } from '../api'

const CATS = [
  { key: 'cat_tshirt', emoji: '👕', name: 'تيشرتات',      count: 'طباعة أصلية',    bg: 'linear-gradient(160deg,#0d2e2c,#1a4a47)' },
  { key: 'cat_hoodie', emoji: '🧥', name: 'هوديات',        count: 'راحة وفن',       bg: 'linear-gradient(160deg,#2a2010,#3d300a)' },
  { key: 'cat_case',   emoji: '📱', name: 'كفرات موبايل',  count: 'تصاميم مرسومة',  bg: 'linear-gradient(160deg,#1e102a,#2e1a40)' },
  { key: 'cat_art',    emoji: '🖼️', name: 'لوحات فنية',    count: 'رسومات أصلية',   bg: 'linear-gradient(160deg,#0d1e2a,#0e2a3d)' },
]

export default function Categories() {
  const ref = useReveal()
  const [images, setImages] = useState({})

  useEffect(() => {
    fetchSettings().then(setImages).catch(() => {})
  }, [])

  return (
    <section className={styles.section}>
      <div className={`${styles.header} reveal`} ref={ref}>
        <div>
          <p className={styles.label}><span className={styles.line}></span>Collactions</p>
          <h2 className={styles.heading}>ماذا <em>نصنع</em></h2>
        </div>
      </div>
      <div className={`${styles.grid} reveal`}>
        {CATS.map((c, i) => (
          <div key={i} className={styles.card}>
            <div className={styles.bg} style={{ background: images[c.key] ? 'none' : c.bg }}>
              {images[c.key]
                ? <img src={images[c.key]} alt={c.name} />
                : <span>{c.emoji}</span>
              }
            </div>
            <div className={styles.arrow}>↗</div>
            <div className={styles.info}>
              <div className={styles.name}>{c.name}</div>
              <div className={styles.count}>{c.count}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
