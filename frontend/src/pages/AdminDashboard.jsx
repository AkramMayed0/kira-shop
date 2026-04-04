import { useState, useEffect } from 'react'
import { fetchAllProducts, deleteProduct, toggleProduct } from '../api'
import { useAuth } from '../context/AuthContext'
import ProductForm from './ProductForm'
import SettingsForm from './SettingsForm'
import styles from './AdminDashboard.module.css'

export default function AdminDashboard() {
  const { logout } = useAuth()
  const [tab, setTab] = useState('products') // 'products' | 'settings'
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingProduct, setEditingProduct] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [toast, setToast] = useState(null)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function loadProducts() {
    try {
      const data = await fetchAllProducts()
      setProducts(data)
    } catch {
      showToast('فشل تحميل المنتجات', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadProducts() }, [])

  async function handleToggle(id) {
    try {
      const res = await toggleProduct(id)
      setProducts(prev => prev.map(p => p._id === id ? { ...p, visible: res.visible } : p))
      showToast(res.visible ? 'تم إظهار المنتج' : 'تم إخفاء المنتج')
    } catch {
      showToast('فشل تغيير الحالة', 'error')
    }
  }

  async function handleDelete(id) {
    try {
      await deleteProduct(id)
      setProducts(prev => prev.filter(p => p._id !== id))
      setDeleteConfirm(null)
      showToast('تم حذف المنتج')
    } catch {
      showToast('فشل الحذف', 'error')
    }
  }

  function openAdd() { setEditingProduct(null); setShowForm(true) }
  function openEdit(product) { setEditingProduct(product); setShowForm(true) }

  function handleSaved(product, isNew) {
    if (isNew) setProducts(prev => [product, ...prev])
    else setProducts(prev => prev.map(p => p._id === product._id ? product : p))
    setShowForm(false)
    showToast(isNew ? 'تم إضافة المنتج ✓' : 'تم تحديث المنتج ✓')
  }

const categoryLabel = { tshirt: 'تيشرت', hoodie: 'هودي', case: 'كفر موبايل', boots: 'بواتي', art: 'لوحات فنية', gift: 'هدايا' }

  return (
    <div className={styles.page}>
      {toast && (
        <div className={`${styles.toast} ${toast.type === 'error' ? styles.toastError : ''}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>✦ Kira Admin</span>
          <span className={styles.count}>{products.length} منتج</span>
        </div>
        <div className={styles.headerRight}>
          <a href="/" target="_blank" className={styles.viewBtn}>عرض المتجر ↗</a>
          <button onClick={logout} className={styles.logoutBtn}>خروج</button>
        </div>
      </header>

      {/* Tabs */}
      <div className={styles.tabBar}>
        <button
          className={`${styles.tabBtn} ${tab === 'products' ? styles.activeTab : ''}`}
          onClick={() => setTab('products')}
        >📦 المنتجات</button>
        <button
          className={`${styles.tabBtn} ${tab === 'settings' ? styles.activeTab : ''}`}
          onClick={() => setTab('settings')}
        >🖼 صور الفئات</button>
      </div>

      <main className={styles.main}>
        {/* ── Products Tab ── */}
        {tab === 'products' && (
          <>
            <div className={styles.toolbar}>
              <h1 className={styles.title}>إدارة المنتجات</h1>
              <button onClick={openAdd} className={styles.addBtn}>+ إضافة منتج</button>
            </div>

            {loading ? (
              <div className={styles.loadingWrap}>
                <div className={styles.spinner}></div>
                <p>جاري التحميل...</p>
              </div>
            ) : products.length === 0 ? (
              <div className={styles.empty}>
                <div className={styles.emptyIcon}>📦</div>
                <p>لا توجد منتجات بعد</p>
                <button onClick={openAdd} className={styles.addBtn}>أضف أول منتج</button>
              </div>
            ) : (
              <div className={styles.grid}>
                {products.map(p => (
                  <div key={p._id} className={`${styles.card} ${!p.visible ? styles.hidden : ''}`}>
                    <div className={styles.imgWrap} style={{ background: p.image ? 'none' : p.bgGradient }}>
                      {p.image
                        ? <img src={p.image} alt={p.name} className={styles.img} />
                        : <span className={styles.emoji}>{p.emoji}</span>
                      }
                      {!p.visible && <div className={styles.hiddenOverlay}>مخفي</div>}
                    </div>
                    <div className={styles.info}>
                      <div className={styles.meta}>
                        <span className={styles.catBadge}>{categoryLabel[p.category] || p.category}</span>
                        {p.badge && <span className={styles.badge}>{p.badge}</span>}
                      </div>
                      <div className={styles.name}>{p.name}</div>
                      <div className={styles.price}>{p.price} ريال</div>
                    </div>
                    <div className={styles.actions}>
                      <button
                        className={`${styles.toggleBtn} ${p.visible ? styles.toggleOn : styles.toggleOff}`}
                        onClick={() => handleToggle(p._id)}
                      >
                        {p.visible ? '👁 ظاهر' : '🚫 مخفي'}
                      </button>
                      <button className={styles.editBtn} onClick={() => openEdit(p)}>✏ تعديل</button>
                      <button className={styles.deleteBtn} onClick={() => setDeleteConfirm(p._id)}>🗑</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── Settings Tab ── */}
        {tab === 'settings' && (
          <SettingsForm onToast={showToast} />
        )}
      </main>

      {showForm && (
        <ProductForm
          product={editingProduct}
          onSave={handleSaved}
          onClose={() => setShowForm(false)}
        />
      )}

      {deleteConfirm && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <div className={styles.confirmIcon}>🗑</div>
            <h3>حذف المنتج؟</h3>
            <p>هذا الإجراء لا يمكن التراجع عنه</p>
            <div className={styles.confirmBtns}>
              <button onClick={() => handleDelete(deleteConfirm)} className={styles.confirmDelete}>نعم، احذف</button>
              <button onClick={() => setDeleteConfirm(null)} className={styles.confirmCancel}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}