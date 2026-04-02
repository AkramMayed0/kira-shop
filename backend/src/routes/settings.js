import { useState, useEffect, useRef } from 'react'
import { fetchSettings, updateSettings } from '../api'
import styles from './SettingsForm.module.css'

const HERO_SLOTS = [
  { key: 'hero_tshirt', label: 'تيشرتات', emoji: '👕' },
  { key: 'hero_hoodie', label: 'هوديات',   emoji: '🧥' },
  { key: 'hero_case',   label: 'كفرات',    emoji: '📱' },
  { key: 'hero_art',    label: 'رسومات',   emoji: '🎨' },
]

const CAT_SLOTS = [
  { key: 'cat_tshirt', label: 'تيشرتات', emoji: '👕' },
  { key: 'cat_hoodie', label: 'هوديات',   emoji: '🧥' },
  { key: 'cat_case',   label: 'كفرات',    emoji: '📱' },
  { key: 'cat_art',    label: 'رسومات',   emoji: '🎨' },
]

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function ImageGrid({ slots, images, onUpload, onRemove, fileRefs }) {
  return (
    <div className={styles.grid}>
      {slots.map(slot => (
        <div key={slot.key} className={styles.card}>
          <div className={styles.preview}>
            {images[slot.key]
              ? <img src={images[slot.key]} alt={slot.label} className={styles.img} />
              : <span className={styles.emoji}>{slot.emoji}</span>
            }
          </div>
          <div className={styles.cardLabel}>{slot.label}</div>
          <div className={styles.actions}>
            <input
              type="file"
              accept="image/*"
              ref={el => fileRefs.current[slot.key] = el}
              onChange={e => onUpload(slot.key, e)}
              className={styles.fileInput}
            />
            <button onClick={() => fileRefs.current[slot.key]?.click()} className={styles.uploadBtn}>
              📷 {images[slot.key] ? 'تغيير' : 'رفع صورة'}
            </button>
            {images[slot.key] && (
              <button onClick={() => onRemove(slot.key)} className={styles.removeBtn}>🗑</button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function SettingsForm({ onToast }) {
  const [images, setImages] = useState({})
  const [changed, setChanged] = useState(new Set()) // track only modified keys
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const fileRefs = useRef({})

  useEffect(() => {
    fetchSettings().then(setImages).catch(() => {}).finally(() => setLoading(false))
  }, [])

  async function handleUpload(key, e) {
    const file = e.target.files[0]
    if (!file) return
    const base64 = await toBase64(file)
    setImages(prev => ({ ...prev, [key]: base64 }))
    setChanged(prev => new Set(prev).add(key))
  }

  function handleRemove(key) {
    setImages(prev => ({ ...prev, [key]: '' }))
    setChanged(prev => new Set(prev).add(key))
    if (fileRefs.current[key]) fileRefs.current[key].value = ''
  }

  async function handleSave() {
    if (changed.size === 0) return onToast('لا يوجد تغييرات للحفظ')

    // Only send the keys that were actually changed
    const payload = {}
    changed.forEach(key => { payload[key] = images[key] })

    setSaving(true)
    try {
      await updateSettings(payload)
      setChanged(new Set()) // reset after successful save
      onToast('تم حفظ الصور ✓')
    } catch {
      onToast('فشل الحفظ', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className={styles.loading}><div className={styles.spinner}></div></div>

  return (
    <div className={styles.wrap}>
      <div className={styles.topBar}>
        <div>
          <h2 className={styles.title}>صور الفئات</h2>
          <p className={styles.sub}>تحكم في صور قسم Hero وقسم الفئات بشكل منفصل</p>
        </div>
        <button onClick={handleSave} disabled={saving} className={styles.saveBtn}>
          {saving ? 'جاري الحفظ...' : 'حفظ الكل'}
        </button>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>🖼 صور قسم Hero</h3>
        <p className={styles.sectionSub}>تظهر في البطاقات الأربع على يسار الصفحة الرئيسية</p>
        <ImageGrid slots={HERO_SLOTS} images={images} onUpload={handleUpload} onRemove={handleRemove} fileRefs={fileRefs} />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>📦 صور قسم الفئات</h3>
        <p className={styles.sectionSub}>تظهر في قسم "ماذا نصنع" أسفل الصفحة</p>
        <ImageGrid slots={CAT_SLOTS} images={images} onUpload={handleUpload} onRemove={handleRemove} fileRefs={fileRefs} />
      </div>
    </div>
  )
}