import styles from './Marquee.module.css'

const items = ['تيشرتات','هوديات','كفرات موبايل','رسومات أصلية','طلبات مخصصة','فن قابل للارتداء','صُنع بحب']

export default function Marquee() {
  const doubled = [...items, ...items]
  return (
    <div className={styles.wrap}>
      <div className={styles.track}>
        {doubled.map((item, i) => (
          <span key={i} className={styles.item}>
            {item}<span className={styles.dot}>✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
