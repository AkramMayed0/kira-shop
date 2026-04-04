import { useState, useRef } from 'react'
import { createProduct, updateProduct } from '../api'
import styles from './ProductForm.module.css'

function compressImage(file, maxPx = 800, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        let { width, height } = img
        if (width > maxPx || height > maxPx) {
          if (width > height) { height = Math.round(height * maxPx / width); width = maxPx }
          else { width = Math.round(width * maxPx / height); height = maxPx }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width; canvas.height = height
        canvas.getContext('2d').drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

const CATEGORIES = [
  { value: 'tshirt', label: 'تيشرت',      icon: '👕' },
  { value: 'hoodie', label: 'هودي',        icon: '🧥' },
  { value: 'case',   label: 'كفر موبايل', icon: '📱' },
  { value: 'boots',  label: 'بواتي',       icon: '👟' },
  { value: 'art',    label: 'لوحات فنية',  icon: '🎨' },
  { value: 'gift',   label: 'هدايا',       icon: '🎁' },
]

const BADGES = [
  { value: '',              label: 'بدون',          type: '' },
  { value: 'جديد',         label: 'جديد',          type: '' },
  { value: 'الأكثر طلبًا', label: 'الأكثر طلبًا', type: 'sale' },
  { value: 'فن',           label: 'فن',          type: 'art' },
  { value: 'محدود',        label: 'محدود',        type: 'sale' },
]

export default function ProductForm({ product, onSave, onClose }) {
  const isEdit = !!product
  const [form, setForm] = useState({
    name:        product?.name        || '',
    type:        product?.type        || 'تيشرت',
    category:    product?.category    || 'tshirt',
    price:       product?.price       || '',
    description: product?.description || '',
    badge:       product?.badge       || '',
    badgeType:   product?.badgeType   || '',
    visible:     product?.visible !== false,
  })
  const [imagePreview, setImagePreview] = useState(product?.image || '')
  const [imageBase64,  setImageBase64]  = useState(product?.image || '')
  const [imageChanged, setImageChanged] = useState(false)
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState('')
  const [dragOver,     setDragOver]     = useState(false)
  const fileRef = useRef()

  function set(key, val) { setForm(prev => ({ ...prev, [key]: val })) }

  async function processFile(file) {
    if (!file || !file.type.startsWith('image/')) return
    try {
      const compressed = await compressImage(file)
      setImageBase64(compressed)
      setImagePreview(compressed)
      setImageChanged(true)
    } catch { setError('فشل تحميل الصورة') }
  }

  function handleDrop(e) {
    e.preventDefault(); setDragOver(false)
    processFile(e.dataTransfer.files[0])
  }

  function removeImage() {
    setImageBase64(''); setImagePreview(''); setImageChanged(true)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const payload = { ...form, ...(imageChanged ? { image: imageBase64 } : {}) }
      const saved = isEdit
        ? await updateProduct(product._id, payload)
        : await createProduct(payload)
      onSave(saved, !isEdit)
    } catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.headerText}>
            <span className={styles.headerTag}>{isEdit ? 'تعديل' : 'جديد'}</span>
            <h2>{isEdit ? 'تعديل المنتج' : 'إضافة منتج'}</h2>
          </div>
          <button onClick={onClose} className={styles.closeBtn} type="button">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div
            className={`${styles.dropzone} ${dragOver ? styles.dragOver : ''} ${imagePreview ? styles.hasImage : ''}`}
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            {imagePreview ? (
              <>
                <img src={imagePreview} alt="preview" className={styles.dropzoneImg} />
                <div className={styles.dropzoneOverlay}><span>تغيير الصورة</span></div>
              </>
            ) : (
              <div className={styles.dropzonePlaceholder}>
                <div className={styles.uploadIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p className={styles.dropzoneTitle}>ارفع صورة المنتج</p>
                <p className={styles.dropzoneSub}>اسحب وأفلت أو اضغط للاختيار</p>
              </div>
            )}
            <input type="file" accept="image/*" ref={fileRef} onChange={e => processFile(e.target.files[0])} className={styles.fileInput} />
          </div>

          {imagePreview && (
            <button type="button" onClick={removeImage} className={styles.removeBtn}>حذف الصورة</button>
          )}

          <div className={styles.section}>
            <label className={styles.sectionLabel}>الفئة</label>
            <div className={styles.catGrid}>
              {CATEGORIES.map(c => (
                <button
                  key={c.value} type="button"
                  className={`${styles.catBtn} ${form.category === c.value ? styles.catActive : ''}`}
                  onClick={() => { set('category', c.value); set('type', c.label) }}
                >
                  <span className={styles.catIcon}>{c.icon}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.fields}>
            <div className={styles.field}>
              <label>اسم المنتج <span className={styles.req}>*</span></label>
              <input value={form.name} onChange={e => set('name', e.target.value)} required placeholder="النباتات الحالمة" />
            </div>
            <div className={styles.field}>
              <label>السعر (ريال) <span className={styles.req}>*</span></label>
              <input type="number" value={form.price} onChange={e => set('price', e.target.value)} required min="0" placeholder="250" />
            </div>
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label>Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={2} placeholder="وصف قصير للمنتج..." />
            </div>
          </div>

          <div className={styles.section}>
            <label className={styles.sectionLabel}>شارة (اختياري)</label>
            <div className={styles.badgeGrid}>
              {BADGES.map(b => (
                <button
                  key={b.value} type="button"
                  className={`${styles.badgeBtn} ${form.badge === b.value ? styles.badgeActive : ''} ${b.type === 'sale' ? styles.badgeSale : b.type === 'art' ? styles.badgeArt : ''}`}
                  onClick={() => { set('badge', b.value); set('badgeType', b.type) }}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.toggleRow}>
            <div>
              <p className={styles.toggleTitle}>إظهار في المتجر</p>
              <p className={styles.toggleSub}>{form.visible ? 'المنتج ظاهر للعملاء' : 'المنتج مخفي'}</p>
            </div>
            <button
              type="button"
              className={`${styles.toggle} ${form.visible ? styles.toggleOn : ''}`}
              onClick={() => set('visible', !form.visible)}
            >
              <span className={styles.toggleThumb} />
            </button>
          </div>

          {error && <div className={styles.error}>⚠ {error}</div>}

          <div className={styles.footer}>
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? <span className={styles.spinner} /> : isEdit ? 'حفظ التغييرات' : 'إضافة المنتج'}
            </button>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>إلغاء</button>
          </div>
        </form>
      </div>
    </div>
  )
}