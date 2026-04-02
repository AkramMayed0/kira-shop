import { useState, useEffect } from 'react'
import styles from './Navbar.module.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <a href="#home" className={styles.logo}>kir<span>a</span></a>
      <ul className={styles.links}>
        <li><a href="#home">الرئيسية</a></li>
        <li><a href="#shop">المتجر</a></li>
        <li><a href="#contact" className={styles.cta}>اطلب الآن</a></li>
      </ul>
    </nav>
  )
}
