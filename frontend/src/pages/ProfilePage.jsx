import { useState, useEffect } from 'react'
import { useCustomerAuth } from '../context/CustomerAuthContext'
import AuthModal from '../components/AuthModal'
import styles from './ProfilePage.module.css'
import { User, PenLine, Lock, LogOut } from 'lucide-react'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function getToken() { return localStorage.getItem('kira_customer_token') }
function authH() {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` }
}

// ── Skeleton components ─────────────────────────────────
function SidebarSkeleton() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.skeletonAvatar} />
      <div className={`${styles.skeletonLine} ${styles.skeletonName}`} />
      <div className={`${styles.skeletonLine} ${styles.skeletonEmail}`} />
      <div className={`${styles.skeletonLine} ${styles.skeletonJoin}`} />
      <div className={styles.skeletonNav}>
        <div className={`${styles.skeletonLine} ${styles.skeletonNavItem}`} />
        <div className={`${styles.skeletonLine} ${styles.skeletonNavItem}`} />
        <div className={`${styles.skeletonLine} ${styles.skeletonNavItem}`} />
        <div className={`${styles.skeletonLine} ${styles.skeletonNavItem}`} />
      </div>
    </aside>
  )
}

function MainSkeleton() {
  return (
    <main className={styles.main}>
      <div className={styles.section}>
        <div className={`${styles.skeletonLine} ${styles.skeletonSectionTitle}`} />
        <div className={styles.skeletonInfoGrid}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeletonInfoRow}>
              <div className={`${styles.skeletonLine} ${styles.skeletonInfoLabel}`} />
              <div className={`${styles.skeletonLine} ${styles.skeletonInfoValue}`} />
            </div>
          ))}
        </div>
        <div className={`${styles.skeletonLine} ${styles.skeletonBtn}`} />
      </div>
    </main>
  )
}

function StatCard({ icon, label, value }) {
  return (
    <div className={styles.statCard}>
      <span className={styles.statIcon}>{icon}</span>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
}

export default function ProfilePage() {
  const { customer, checking, updateCustomer, logout } = useCustomerAuth()
  const [tab, setTab]           = useState('info')
  const [saving, setSaving]     = useState(false)
  const [msg, setMsg]           = useState(null)
  const [showAuth, setShowAuth] = useState(false)
  const [authTab, setAuthTab]   = useState('login')

  const [editForm, setEditForm] = useState({
    name:  customer?.name  || '',
    phone: customer?.phone || '',
    city:  customer?.city  || '',
  })

  const [passForm, setPassForm] = useState({
    current: '', next: '', confirm: ''
  })

  useEffect(() => {
    if (customer) {
      setEditForm({
        name:  customer.name  || '',
        phone: customer.phone || '',
        city:  customer.city  || '',
      })
    }
  }, [customer])

  function flash(type, text) {
    setMsg({ type, text })
    setTimeout(() => setMsg(null), 3500)
  }

  async function saveInfo(e) {
    e.preventDefault(); setSaving(true)
    try {
      const res = await fetch(`${BASE}/customers/me`, {
        method: 'PUT', headers: authH(),
        body: JSON.stringify(editForm)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      updateCustomer(data)
      flash('ok', 'تم حفظ المعلومات بنجاح ✦')
    } catch (err) { flash('err', err.message) }
    finally { setSaving(false) }
  }

  async function changePassword(e) {
    e.preventDefault(); setSaving(true)
    if (passForm.next !== passForm.confirm) {
      flash('err', 'كلمتا المرور الجديدتان غير متطابقتين')
      setSaving(false); return
    }
    try {
      const res = await fetch(`${BASE}/customers/me/password`, {
        method: 'PUT', headers: authH(),
        body: JSON.stringify({ currentPassword: passForm.current, newPassword: passForm.next })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setPassForm({ current: '', next: '', confirm: '' })
      flash('ok', 'تم تغيير كلمة المرور بنجاح ✦')
    } catch (err) { flash('err', err.message) }
    finally { setSaving(false) }
  }

  // ── Checking state — show skeleton ──────────────────────
  if (checking) {
    return (
      <div className={styles.page}>
        <div className={styles.bgDeco} />
        <div className={styles.container}>
          <SidebarSkeleton />
          <MainSkeleton />
        </div>
      </div>
    )
  }

  // ── Not logged in ───────────────────────────────────────
  if (!customer) {
    return (
      <div className={styles.page}>
        <div className={styles.guestWrap}>
          <div className={styles.guestLogo}>kir<span>a</span></div>
          <h2 className={styles.guestTitle}>حسابك في كيرا</h2>
          <p className={styles.guestSub}>سجّل دخولك لعرض ملفك الشخصي وكتابة تقييماتك</p>
          <div className={styles.guestBtns}>
            <button className={styles.guestLogin}
              onClick={() => { setAuthTab('login'); setShowAuth(true) }}>
              تسجيل الدخول
            </button>
            <button className={styles.guestRegister}
              onClick={() => { setAuthTab('register'); setShowAuth(true) }}>
              إنشاء حساب جديد
            </button>
          </div>
          <a href="/" className={styles.guestBack}>← العودة للمتجر</a>
        </div>
        {showAuth && <AuthModal defaultTab={authTab} onClose={() => setShowAuth(false)}/>}
      </div>
    )
  }

  // ── Logged in ───────────────────────────────────────────
  const initials = customer.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const joinDate = new Date(customer.createdAt).toLocaleDateString('ar-YE', { year: 'numeric', month: 'long' })

  return (
    <div className={styles.page}>
      <div className={styles.bgDeco}/>

      <div className={styles.container}>

        {/* ── SIDEBAR ── */}
        <aside className={styles.sidebar}>
          <div className={styles.avatarWrap}>
            <div className={styles.avatar}>{initials}</div>
            <div className={styles.avatarGlow}/>
          </div>
          <h2 className={styles.sidebarName}>{customer.name}</h2>
          <p className={styles.sidebarEmail}>{customer.email}</p>
          <p className={styles.sidebarJoin}>عضو منذ {joinDate}</p>

          <nav className={styles.nav}>
            {[
              { key: 'info',     icon: <User size={16}/>,    label: 'معلوماتي' },
              { key: 'edit',     icon: <PenLine size={16}/>,  label: 'تعديل الملف' },
              { key: 'password', icon: <Lock size={16}/>,     label: 'كلمة المرور' },
            ].map(item => (
              <button key={item.key}
                className={`${styles.navBtn} ${tab === item.key ? styles.navActive : ''}`}
                onClick={() => { setTab(item.key); setMsg(null) }}>
                <span className={styles.navIcon}>{item.icon}</span>
                {item.label}
              </button>
            ))}
              <button className={`${styles.navBtn} ${styles.navLogout}`} onClick={logout}>
                <LogOut size={16}/>
                تسجيل الخروج
              </button>
          </nav>

          <a href="/" className={styles.backToStore}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            العودة للمتجر
          </a>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className={styles.main}>

          {msg && (
            <div className={`${styles.toast} ${msg.type === 'err' ? styles.toastErr : ''}`}>
              {msg.type === 'ok' ? '✓' : '⚠'} {msg.text}
            </div>
          )}

          {tab === 'info' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>معلوماتي</h3>
              <div className={styles.infoGrid}>
                {[
                  { label: 'الاسم الكامل',        value: customer.name || '—' },
                  { label: 'البريد الإلكتروني',   value: customer.email },
                  { label: 'رقم الجوال',          value: customer.phone || 'غير محدد' },
                  { label: 'المدينة',             value: customer.city  || 'غير محددة' },
                  { label: 'تاريخ الانضمام',      value: joinDate },
                ].map(({ label, value }) => (
                  <div key={label} className={styles.infoRow}>
                    <span className={styles.infoLabel}>{label}</span>
                    <span className={styles.infoValue}>{value}</span>
                  </div>
                ))}
              </div>
              <button className={styles.editHint} onClick={() => setTab('edit')}>
                تعديل المعلومات ←
              </button>
            </div>
          )}

          {tab === 'edit' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>تعديل الملف الشخصي</h3>
              <form className={styles.form} onSubmit={saveInfo}>
                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label>الاسم الكامل <span className={styles.req}>*</span></label>
                    <input type="text" value={editForm.name}
                      onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                      required maxLength={80} placeholder="اسمك الكامل"/>
                  </div>
                  <div className={styles.field}>
                    <label>رقم الجوال</label>
                    <input type="tel" value={editForm.phone}
                      onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="7XX XXX XXX"/>
                  </div>
                  <div className={styles.field}>
                    <label>المدينة</label>
                    <input type="text" value={editForm.city}
                      onChange={e => setEditForm(f => ({ ...f, city: e.target.value }))}
                      placeholder="صنعاء، عدن..."/>
                  </div>
                  <div className={styles.field}>
                    <label>البريد الإلكتروني</label>
                    <input type="email" value={customer.email} disabled
                      className={styles.disabled}/>
                    <span className={styles.fieldNote}>لا يمكن تغيير البريد الإلكتروني</span>
                  </div>
                </div>
                <button type="submit" className={styles.saveBtn} disabled={saving}>
                  {saving ? <span className={styles.spinner}/> : 'حفظ التغييرات'}
                </button>
              </form>
            </div>
          )}

          {tab === 'password' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>تغيير كلمة المرور</h3>
              <form className={styles.form} onSubmit={changePassword}>
                <div className={styles.formSingle}>
                  <div className={styles.field}>
                    <label>كلمة المرور الحالية <span className={styles.req}>*</span></label>
                    <input type="password" value={passForm.current}
                      onChange={e => setPassForm(f => ({ ...f, current: e.target.value }))}
                      placeholder="••••••••" required/>
                  </div>
                  <div className={styles.passRule}>
                    <span className={styles.passRuleIcon}>ℹ</span>
                    كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل
                  </div>
                  <div className={styles.field}>
                    <label>كلمة المرور الجديدة <span className={styles.req}>*</span></label>
                    <input type="password" value={passForm.next}
                      onChange={e => setPassForm(f => ({ ...f, next: e.target.value }))}
                      placeholder="••••••••" required minLength={6}/>
                  </div>
                  <div className={styles.field}>
                    <label>تأكيد كلمة المرور الجديدة <span className={styles.req}>*</span></label>
                    <input type="password" value={passForm.confirm}
                      onChange={e => setPassForm(f => ({ ...f, confirm: e.target.value }))}
                      placeholder="••••••••" required/>
                    {passForm.confirm && passForm.next && (
                      <span className={`${styles.matchHint} ${passForm.next === passForm.confirm ? styles.matchOk : styles.matchErr}`}>
                        {passForm.next === passForm.confirm ? '✓ متطابقتان' : '✗ غير متطابقتين'}
                      </span>
                    )}
                  </div>
                </div>
                <button type="submit" className={styles.saveBtn} disabled={saving}>
                  {saving ? <span className={styles.spinner}/> : 'تغيير كلمة المرور'}
                </button>
              </form>
            </div>
          )}

        </main>
      </div>
    </div>
  )
}