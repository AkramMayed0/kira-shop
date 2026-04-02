import styles from './Process.module.css'

const steps = [
  { num:'01', icon:'✏️', title:'من الرسم', desc:'كل تصميم يبدأ كرسم يدوي أصلي. كل خط مقصود، وكل قطعة حكاية قبل ما تكون منتج.' },
  { num:'02', icon:'🖨️', title:'حتئ الطباعة', desc:'يتحول الفن لطباعة على قطع مميزة — تيشرتات وهوديات وكفرات بجودة عالية وأناقة تدوم.' },
  { num:'03', icon:'📦', title:'الئ بيتك', desc:'اطلب عبر اانستقرام، نأكد المقاس والتفاصيل، ونوصّلها لك.' },
]

export default function Process() {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <p className={styles.label}><span className={styles.line}></span>How we work</p>
        <h2 className={styles.heading}>من <em>فرشة الفن</em><br />الئ بيتك</h2>
      </div>
      <div className={styles.steps}>
        {steps.map((s, i) => (
          <div key={i} className={styles.step}>
            <div className={styles.num}>{s.num}</div>
            <div className={styles.icon}>{s.icon}</div>
            <div className={styles.title}>{s.title}</div>
            <div className={styles.desc}>{s.desc}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
