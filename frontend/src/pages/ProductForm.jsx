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
          if (width > height) {
            height = Math.round(height * maxPx / width)
            width = maxPx
          } else {
            width = Math.round(width * maxPx / height)
            height = maxPx
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        canvas.getContext('2d').drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export default function ProductForm({ product, onSave, onClose }) {
  const isEdit = !!product
  const [form, setForm] = useState({
    name: product?.name || '',
    type: product?.type || '',
    category: product?.category || 'tshirt',
    price: product?.price || '',
    description: product?.description || '',
    badge: product?.badge || '',
    badgeType: product?.badgeType || '',
    visible: product?.visible !== false,
  })
  const [imagePreview, setImagePreview] = useState(product?.image || '')
  const [imageBase64, setImageBase64] = useState(product?.image || '')
  const [imageChanged, setImageChanged] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()

  function set(key, val) {
    setForm(prev => ({ ...prev, [key]: val }))
  }

  async function handleImageChange(e) {
    const file = e.target.files[0]
    if (!file) return
    try {
      const compressed = await compressImage(file)
      setImageBase64(compressed)
      setImagePreview(compressed)
      setImageChanged(true)
    } catch {
      setError('فشل تحميل الصورة')
    }
  }

  function removeImage() {
    setImageBase64('')
    setImagePreview('')
    setImageChanged(true)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { ...form, ...(imageChanged ? { image: imageBase64 } : {}) }
      const saved = isEdit
        ? await updateProduct(product._id, payload)
        : await createProduct(payload)
      onSave(saved, !isEdit)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{isEdit ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h2>
          <button onClick={onClose} className={styles.closeBtn}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.imageSection}>
            <div
              className={styles.imagePreview}
              style={{ background: imagePreview ? 'none' : '#1a2a2a' }}
              onClick={() => !imagePreview && fileRef.current?.click()}
            >
              {imagePreview
                ? <img src={imagePreview} alt="preview" className={styles.previewImg} />
                : <div className={styles.uploadPlaceholder}>
                    <p>انقر لرفع صورة</p>
                  </div>
              }
            </div>
            <div className={styles.imageActions}>
              <input type="file" accept="image/*" ref={fileRef} onChange={handleImageChange} className={styles.fileInput} />
              <button type="button" onClick={() => fileRef.current?.click()} className={styles.uploadBtn}>
                📷 {imagePreview ? 'تغيير الصورة' : 'رفع صورة'}
              </button>
              {imagePreview && (
                <button type="button" onClick={removeImage} className={styles.removeImgBtn}>🗑 حذف</button>
              )}
            </div>
          </div>

          <div className={styles.fields}>
            <div className={styles.field}>
              <label>اسم المنتج *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} required placeholder="النباتات الحالمة" />
            </div>
            <div className={styles.field}>
              <label>الفئة *</label>
              <select value={form.category} onChange={e => {
                const labels = { tshirt: 'تيشرت', hoodie: 'هودي', case: 'كفر موبايل', boots: 'بواتي' }
                set('category', e.target.value)
                set('type', labels[e.target.value] || '')
              }}>
                <option value="tshirt">تيشرت</option>
                <option value="hoodie">هودي</option>
                <option value="case">كفر موبايل</option>
                <option value="boots">بواتي</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>السعر (ريال) *</label>
              <input type="number" value={form.price} onChange={e => set('price', e.target.value)} required min="0" placeholder="250" />
            </div>
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label>الوصف</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={2} placeholder="وصف قصير للمنتج..." />
            </div>
            <div className={styles.field}>
              <label>شارة (اختياري)</label>
              <select value={form.badge} onChange={e => {
                const types = { '': '', 'جديد': '', 'الأكثر طلبًا': 'sale', 'فن': 'art', 'محدود': 'sale' }
                set('badge', e.target.value)
                set('badgeType', types[e.target.value] ?? form.badgeType)
              }}>
                <option value="">بدون شارة</option>
                <option value="جديد">جديد</option>
                <option value="الأكثر طلبًا">الأكثر طلبًا</option>
                <option value="فن">فن</option>
                <option value="محدود">محدود</option>
              </select>
            </div>
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label className={styles.checkLabel}>
                <input type="checkbox" checked={form.visible} onChange={e => set('visible', e.target.checked)} className={styles.checkbox} />
                <span>إظهار في المتجر</span>
              </label>
            </div>
          </div>

          {error && <div className={styles.error}>⚠ {error}</div>}

          <div className={styles.formFooter}>
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? 'جاري الحفظ...' : isEdit ? 'حفظ التغييرات' : 'إضافة المنتج'}
            </button>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>إلغاء</button>
          </div>
        </form>
      </div>
    </div>
  )
}