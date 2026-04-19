import { useState, useEffect, useRef } from "react";
import { useCustomerAuth } from "../context/CustomerAuthContext";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { customer, logout } = useCustomerAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const fn = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setMenuOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const initials = customer
    ? customer.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : null;

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ""}`}>
      <a href="#home" className={styles.logo}>
        kir<span>a</span>
      </a>

      <div className={styles.rightGroup}>
        <ul className={styles.links}>
          <li>
            <a href="#home">الرئيسية</a>
          </li>
          <li>
            <a href="#shop">المتجر</a>
          </li>
          <li>
            <a href="#contact" className={styles.cta}>
              اطلب الآن
            </a>
          </li>
        </ul>

        <div className={styles.authArea} ref={menuRef}>
          {customer ? (
            // Logged in — avatar circle with dropdown
            <>
              <button
                className={styles.avatarBtn}
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="حسابي"
              >
                {initials}
                <span className={styles.avatarOnline} />
              </button>

              {menuOpen && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <span className={styles.dropdownName}>{customer.name}</span>
                    <span className={styles.dropdownEmail}>
                      {customer.email}
                    </span>
                  </div>
                  <div className={styles.dropdownDivider} />
                  <a
                    href="/profile"
                    className={styles.dropdownItem}
                    onClick={() => setMenuOpen(false)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <circle
                        cx="12"
                        cy="8"
                        r="4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                    ملفي الشخصي
                  </a>
                  <button
                    className={`${styles.dropdownItem} ${styles.dropdownLogout}`}
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    تسجيل الخروج
                  </button>
                </div>
              )}
            </>
          ) : (
            // Not logged in — ghost circle icon
            <a
              href="/profile"
              className={styles.avatarGhost}
              aria-label="تسجيل الدخول"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="8"
                  r="4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}
