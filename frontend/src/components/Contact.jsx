import styles from './Contact.module.css'

export default function Contact() {
  return (
    <section id="contact" className={styles.section}>
      <p className={styles.label}><span className={styles.line}></span>Contact us</p>
      <h2 className={styles.heading}>اطلب أو<br /><em>قول مرحبا</em></h2>
      <p className={styles.desc}>
       .حاب قطعة معينة أو تصميم خاص؟ تواصل معنا عبر الواتساب أو الانستغرام
      </p>
      <div className={styles.channels}>
        <a href="https://wa.me/+967733262227" target="_blank" rel="noreferrer" className={styles.channel}>
          <span className={styles.chIcon}>💬</span>
          <div className={styles.chInfo}>
            <div className={styles.chName}>واتساب</div>
            <div className={styles.chHandle}>7733262227</div>
          </div>
            <span className={styles.chArrow}>←</span>
        </a>
        <a href="https://instagram.com/kirastore.ye" target="_blank" rel="noreferrer" className={styles.channel}>
            <span className={styles.chIcon}>📸</span>
          <div className={styles.chInfo}>
            <div className={styles.chName}>انستغرام</div>
            <div className={styles.chHandle}>@kirastore.ye</div>
          </div>
            <span className={styles.chArrow}>←</span>
        </a>
      </div>
    </section>
  )
}
