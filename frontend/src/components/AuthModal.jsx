import { useState } from 'react'
import { useCustomerAuth } from '../context/CustomerAuthContext'
import styles from './AuthModal.module.css'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function AuthModal({ onClose, defaultTab = 'login' }) {
  const { saveSession } = useCustomerAuth()
  const [tab, setTab]       = useState(defaultTab) // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phone: ''
  })
  function set(k, v) { setForm(p => ({ ...p, [k]: v })); setError('') }

  async function handleLogin(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const res = await fetch(`${BASE}/customers/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'فشل تسجيل الدخول')
      saveSession(data.token, data.customer)
      onClose()
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  async function handleRegister(e) {
    e.preventDefault(); setError(''); setLoading(true)
    if (form.password !== form.confirmPassword) {
      setError('كلمتا المرور غير متطابقتين'); setLoading(false); return
    }
    try {
      const res = await fetch(`${BASE}/customers/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, email: form.email,
          password: form.password, phone: form.phone
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'فشل إنشاء الحساب')
      setSuccess(`أهلاً ${data.customer.name}! تم إنشاء حسابك بنجاح ✦`)
      setTimeout(() => {
        saveSession(data.token, data.customer)
        onClose()
      }, 1200)
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.logo}>kir<span>a</span></div>
          <button className={styles.closeBtn} onClick={onClose} type="button">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tabBtn} ${tab === 'login' ? styles.tabActive : ''}`}
            onClick={() => { setTab('login'); setError('') }}>
            تسجيل الدخول
          </button>
          <button
            className={`${styles.tabBtn} ${tab === 'register' ? styles.tabActive : ''}`}
            onClick={() => { setTab('register'); setError('') }}>
            حساب جديد
          </button>
        </div>

        <div className={styles.body}>
          {success ? (
            <div className={styles.successMsg}>
              <span className={styles.successIcon}>✦</span>
              {success}
            </div>
          ) : tab === 'login' ? (

            // ── LOGIN FORM ──
            <form className={styles.form} onSubmit={handleLogin}>
              <p className={styles.formSubtitle}>أهلاً بعودتك — سجّل دخولك لترك تقييمك</p>

              <div className={styles.field}>
                <label>البريد الإلكتروني</label>
                <input type="email" value={form.email}
                  onChange={e => set('email', e.target.value)}
                  placeholder="you@example.com" required autoFocus/>
              </div>
              <div className={styles.field}>
                <label>كلمة المرور</label>
                <input type="password" value={form.password}
                  onChange={e => set('password', e.target.value)}
                  placeholder="••••••••" required/>
              </div>

              {error && <div className={styles.error}>⚠ {error}</div>}

              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? <span className={styles.spinner}/> : 'دخول'}
              </button>

              <p className={styles.switchHint}>
                ليس لديك حساب؟{' '}
                <button type="button" className={styles.switchLink}
                  onClick={() => { setTab('register'); setError('') }}>
                  سجّل الآن
                </button>
              </p>
            </form>

          ) : (

            // ── REGISTER FORM ──
            <form className={styles.form} onSubmit={handleRegister}>
              <p className={styles.formSubtitle}>انضم لعائلة كيرا — مجاني تماماً</p>

              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label>الاسم <span className={styles.req}>*</span></label>
                  <input type="text" value={form.name}
                    onChange={e => set('name', e.target.value)}
                    placeholder="محمد العمري" required maxLength={80} autoFocus/>
                </div>
                <div className={styles.field}>
                  <label>رقم الجوال</label>
                  <input type="tel" value={form.phone}
                    onChange={e => set('phone', e.target.value)}
                    placeholder="7XX XXX XXX"/>
                </div>
              </div>

              <div className={styles.field}>
                <label>البريد الإلكتروني <span className={styles.req}>*</span></label>
                <input type="email" value={form.email}
                  onChange={e => set('email', e.target.value)}
                  placeholder="you@example.com" required/>
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label>كلمة المرور <span className={styles.req}>*</span></label>
                  <input type="password" value={form.password}
                    onChange={e => set('password', e.target.value)}
                    placeholder="٦ أحرف على الأقل" required minLength={6}/>
                </div>
                <div className={styles.field}>
                  <label>تأكيد المرور <span className={styles.req}>*</span></label>
                  <input type="password" value={form.confirmPassword}
                    onChange={e => set('confirmPassword', e.target.value)}
                    placeholder="••••••••" required/>
                </div>
              </div>

              {error && <div className={styles.error}>⚠ {error}</div>}

              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? <span className={styles.spinner}/> : 'إنشاء الحساب'}
              </button>

              <p className={styles.switchHint}>
                لديك حساب؟{' '}
                <button type="button" className={styles.switchLink}
                  onClick={() => { setTab('login'); setError('') }}>
                  سجّل دخولك
                </button>
              </p>
            </form>
          )}
        </div>

        {/* Privacy note */}
        <div className={styles.footer}>
          <span>🔒</span>
          بياناتك آمنة ولن تُشارك مع أي طرف ثالث
        </div>
      </div>
    </div>
  )
}
