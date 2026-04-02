import { useEffect, useState } from 'react'
import styles from './Hero.module.css'
import { fetchSettings } from '../api'

const CARDS = [
  { key: 'hero_tshirt', emoji: '👕', label: 'تيشرتات' },
  { key: 'hero_hoodie', emoji: '🧥', label: 'هوديات' },
  { key: 'hero_case',   emoji: '📱', label: 'كفرات' },
  { key: 'hero_art',    emoji: '🎨', label: 'رسومات' },
]

export default function Hero() {
  const [images, setImages] = useState({})

  useEffect(() => {
    fetchSettings().then(setImages).catch(() => {})
  }, [])

  return (
    <section id="home" className={styles.hero}>
      <div className={styles.right}>
        <div className={styles.blob}></div>
        <div className={styles.grid}>
          {CARDS.map((c, i) => (
            <div key={i} className={`${styles.card} ${styles[`card${i + 1}`]}`}>
              <div className={styles.cardImg}>
                {images[c.key]
                  ? <img src={images[c.key]} alt={c.label} />
                  : <span>{c.emoji}</span>
                }
              </div>
              <div className={styles.cardLabel}>{c.label}</div>
            </div>
          ))}
        </div>
        <div className={`${styles.floatTag} ${styles.t1}`}>✦ رسم أصلي</div>
        <div className={`${styles.floatTag} ${styles.t2}`}>✦ طباعة يدوية</div>
      </div>

      <div className={styles.left}>
        <p className={styles.tag}>
          <span className={styles.tagLine}></span>
          مرسوم بحب · مطبوع بعناية
        </p>
        <h1 className={styles.title}>
          ارتدِ<strong>الفن</strong>
        </h1>
        <p className={styles.subtitle}>
          رسومات أصلية مطبوعة على تيشرتات، هوديات، وكفرات موبايل كل قطعة لوحة فنية
        </p>
        <div className={styles.actions}>
          <a href="#shop" className={styles.btnPrimary}>تصفح المجموعة</a>
          <a href="#contact" className={styles.btnGhost}>← اطلب تصميم خاص</a>
        </div>
      </div>
    </section>
  )
}