import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.brand}>
          <a href="#home" className={styles.logo}>Kir<span>a</span></a>
          <div className={styles.tagline}>ارتدِ الفن احتفظ بالشعور</div>
        </div>
        <div className={styles.links}>
          <div className={styles.col}>
            <div className={styles.colTitle}>التنقل</div>
            <a href="#home">الرئيسية</a>
            <a href="#shop">المتجر</a>
            <a href="#contact">التواصل</a>
          </div>
          <div className={styles.col}>
            <div className={styles.colTitle}>المنتجات</div>
            <a href="#shop">تيشرتات</a>
            <a href="#shop">هوديات</a>
            <a href="#shop">كفرات موبايل</a>
            <a href="#shop">لوحات فنية</a>
          </div>
          <div className={styles.col}>
            <div className={styles.colTitle}>تواصل</div>
            <a href="https://wa.me/+967733262227" target="_blank" rel="noreferrer">واتساب</a>
            <a href="https://instagram.com/kirastore.ye" target="_blank" rel="noreferrer">انستغرام</a>
          </div>
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.copy}>© 2026 <span>Kira</span> · جميع الحقوق محفوظة</div>
        <div className={styles.copy}>صُنع بـ ♥ وكتير من الفن</div>
      </div>
    </footer>
  )
}
