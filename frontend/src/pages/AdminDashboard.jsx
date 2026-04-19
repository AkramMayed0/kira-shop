import { useState, useEffect } from 'react'
import { fetchAllProducts, fetchAllReviews, deleteProduct, toggleProduct, deleteReview } from '../api'
import { useAuth } from '../context/AuthContext'
import ProductForm from './ProductForm'
import SettingsForm from './SettingsForm'
import styles from './AdminDashboard.module.css'

function Stars({ rating }) {
  return (
    <span style={{ display:'inline-flex', gap:1 }}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width="11" height="11" viewBox="0 0 24 24">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            fill={i<=rating?'var(--accent)':'none'} stroke="var(--accent)" strokeWidth="2"/>
        </svg>
      ))}
    </span>
  )
}

export default function AdminDashboard() {
  const { logout } = useAuth()
  const [tab, setTab]               = useState('products')
  const [products, setProducts]     = useState([])
  const [reviews, setReviews]       = useState([])
  const [loading, setLoading]       = useState(true)
  const [revLoading, setRevLoading] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [showForm, setShowForm]     = useState(false)
  const [deleteConfirm, setDeleteConfirm]   = useState(null)
  const [deleteRevConfirm, setDeleteRevConfirm] = useState(null)
  const [toast, setToast]           = useState(null)
  const [revFilter, setRevFilter]   = useState('all')

  function showToast(msg, type = 'success') {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3000)
  }

  async function loadProducts() {
    try { setProducts(await fetchAllProducts()) }
    catch { showToast('فشل تحميل المنتجات', 'error') }
    finally { setLoading(false) }
  }

  async function loadReviews() {
    setRevLoading(true)
    try { setReviews(await fetchAllReviews()) }
    catch (e) { showToast(`فشل تحميل التقييمات: ${e.message}`, 'error') }
    finally { setRevLoading(false) }
  }

  useEffect(() => { loadProducts() }, [])
  useEffect(() => { if (tab === 'reviews') loadReviews() }, [tab])

  async function handleToggle(id) {
    try {
      const res = await toggleProduct(id)
      setProducts(p => p.map(x => x._id === id ? { ...x, visible: res.visible } : x))
      showToast(res.visible ? 'تم إظهار المنتج' : 'تم إخفاء المنتج')
    } catch { showToast('فشل تغيير الحالة', 'error') }
  }

  async function handleDeleteProduct(id) {
    try {
      await deleteProduct(id)
      setProducts(p => p.filter(x => x._id !== id))
      setDeleteConfirm(null); showToast('تم حذف المنتج')
    } catch { showToast('فشل الحذف', 'error') }
  }

  async function handleDeleteReview(id) {
    try {
      await deleteReview(id)
      setReviews(r => r.filter(x => x._id !== id))
      setDeleteRevConfirm(null); showToast('تم حذف التقييم')
    } catch { showToast('فشل حذف التقييم', 'error') }
  }

  function handleSaved(p, isNew) {
    if (isNew) setProducts(prev => [p, ...prev])
    else setProducts(prev => prev.map(x => x._id === p._id ? p : x))
    setShowForm(false)
    showToast(isNew ? 'تم إضافة المنتج ✓' : 'تم تحديث المنتج ✓')
  }

  const catLabel = { tshirt:'تيشرت', hoodie:'هودي', case:'كفر موبايل', boots:'بواتي', art:'لوحات فنية', gift:'هدايا' }
  const filteredReviews = revFilter === 'all' ? reviews : reviews.filter(r => r.rating === parseInt(revFilter))

  return (
    <div className={styles.page}>
      {toast && <div className={`${styles.toast} ${toast.type==='error'?styles.toastError:''}`}>{toast.msg}</div>}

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

      <div className={styles.tabBar}>
        <button className={`${styles.tabBtn} ${tab==='products'?styles.activeTab:''}`} onClick={()=>setTab('products')}>📦 المنتجات</button>
        <button className={`${styles.tabBtn} ${tab==='reviews'?styles.activeTab:''}`} onClick={()=>setTab('reviews')}>
          ⭐ التقييمات
          {reviews.length > 0 && <span className={styles.tabBadge}>{reviews.length}</span>}
        </button>
        <button className={`${styles.tabBtn} ${tab==='settings'?styles.activeTab:''}`} onClick={()=>setTab('settings')}>🖼 صور الفئات</button>
      </div>

      <main className={styles.main}>

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <>
            <div className={styles.toolbar}>
              <h1 className={styles.title}>إدارة المنتجات</h1>
              <button onClick={() => { setEditingProduct(null); setShowForm(true) }} className={styles.addBtn}>+ إضافة منتج</button>
            </div>
            {loading ? (
              <div className={styles.loadingWrap}><div className={styles.spinner}/><p>جاري التحميل...</p></div>
            ) : products.length === 0 ? (
              <div className={styles.empty}>
                <div className={styles.emptyIcon}>📦</div><p>لا توجد منتجات بعد</p>
                <button onClick={() => { setEditingProduct(null); setShowForm(true) }} className={styles.addBtn}>أضف أول منتج</button>
              </div>
            ) : (
              <div className={styles.grid}>
                {products.map(p => (
                  <div key={p._id} className={`${styles.card} ${!p.visible?styles.hidden:''}`}>
                    <div className={styles.imgWrap} style={{ background: p.image?'none':p.bgGradient }}>
                      {p.image ? <img src={p.image} alt={p.name} className={styles.img}/> : <span className={styles.emoji}>{p.emoji}</span>}
                      {!p.visible && <div className={styles.hiddenOverlay}>مخفي</div>}
                    </div>
                    <div className={styles.info}>
                      <div className={styles.meta}>
                        <span className={styles.catBadge}>{catLabel[p.category]||p.category}</span>
                        {p.badge && <span className={styles.badge}>{p.badge}</span>}
                      </div>
                      <div className={styles.name}>{p.name}</div>
                      <div className={styles.price}>{p.price} ريال</div>
                    </div>
                    <div className={styles.actions}>
                      <button className={`${styles.toggleBtn} ${p.visible?styles.toggleOn:styles.toggleOff}`} onClick={()=>handleToggle(p._id)}>
                        {p.visible?'👁 ظاهر':'🚫 مخفي'}
                      </button>
                      <button className={styles.editBtn} onClick={()=>{ setEditingProduct(p); setShowForm(true) }}>✏ تعديل</button>
                      <button className={styles.deleteBtn} onClick={()=>setDeleteConfirm(p._id)}>🗑</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* REVIEWS TAB */}
        {tab === 'reviews' && (
          <>
            <div className={styles.toolbar}>
              <h1 className={styles.title}>إدارة التقييمات</h1>
              <div className={styles.revFilters}>
                <span className={styles.revFilterLabel}>فلتر:</span>
                {['all','5','4','3','2','1'].map(v => (
                  <button key={v}
                    className={`${styles.revFilterBtn} ${revFilter===v?styles.revFilterActive:''}`}
                    onClick={() => setRevFilter(v)}>
                    {v==='all' ? 'الكل' : `${v}★`}
                  </button>
                ))}
              </div>
            </div>
            {revLoading ? (
              <div className={styles.loadingWrap}><div className={styles.spinner}/><p>جاري التحميل...</p></div>
            ) : filteredReviews.length === 0 ? (
              <div className={styles.empty}><div className={styles.emptyIcon}>⭐</div><p>لا توجد تقييمات</p></div>
            ) : (
              <div className={styles.reviewsGrid}>
                {filteredReviews.map(r => (
                  <div key={r._id} className={styles.reviewAdminCard}>
                    <div className={styles.reviewAdminTop}>
                      <div className={styles.reviewAdminLeft}>
                        <div className={styles.reviewAdminAvatar}>{r.name.charAt(0).toUpperCase()}</div>
                        <div>
                          <div className={styles.reviewAdminName}>{r.name}</div>
                          <Stars rating={r.rating}/>
                        </div>
                      </div>
                      <div className={styles.reviewAdminRight}>
                        <span className={styles.reviewAdminDate}>
                          {new Date(r.createdAt).toLocaleDateString('ar-YE',{year:'numeric',month:'short',day:'numeric'})}
                        </span>
                        <button className={styles.deleteBtn} onClick={()=>setDeleteRevConfirm(r._id)}>🗑</button>
                      </div>
                    </div>
                    <p className={styles.reviewAdminComment}>{r.comment}</p>
                    {r.productName && <span className={styles.reviewAdminProduct}>📦 {r.productName}</span>}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* SETTINGS TAB */}
        {tab === 'settings' && <SettingsForm onToast={showToast}/>}
      </main>

      {showForm && <ProductForm product={editingProduct} onSave={handleSaved} onClose={()=>setShowForm(false)}/>}

      {deleteConfirm && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <div className={styles.confirmIcon}>🗑</div>
            <h3>حذف المنتج؟</h3><p>هذا الإجراء لا يمكن التراجع عنه</p>
            <div className={styles.confirmBtns}>
              <button onClick={()=>handleDeleteProduct(deleteConfirm)} className={styles.confirmDelete}>نعم، احذف</button>
              <button onClick={()=>setDeleteConfirm(null)} className={styles.confirmCancel}>إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {deleteRevConfirm && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <div className={styles.confirmIcon}>⚠️</div>
            <h3>حذف التقييم؟</h3><p>سيتم حذف هذا التقييم نهائياً</p>
            <div className={styles.confirmBtns}>
              <button onClick={()=>handleDeleteReview(deleteRevConfirm)} className={styles.confirmDelete}>نعم، احذف</button>
              <button onClick={()=>setDeleteRevConfirm(null)} className={styles.confirmCancel}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}