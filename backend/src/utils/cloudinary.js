import cloudinaryPkg from 'cloudinary'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const cloudinary = cloudinaryPkg.v2

const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name'

let upload

if (isCloudinaryConfigured) {
  // ── Cloudinary storage ──────────────────────────────────
  const { CloudinaryStorage } = await import('multer-storage-cloudinary')

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  })

  const storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: 'kira-shop',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto' }]
    }
  })

  upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } })
  console.log('☁️  Cloudinary storage enabled')

} else {
  // ── Local disk storage (fallback) ───────────────────────
  const __dirname = path.dirname(fileURLToPath(import.meta.url))
  const uploadDir = path.join(__dirname, '../../uploads')
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9)
      cb(null, unique + path.extname(file.originalname))
    }
  })

  upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } })
  console.log('💾  Local disk storage enabled (configure Cloudinary for production)')
}

// Stub delete function — works for both modes
async function deleteImage(publicId) {
  if (isCloudinaryConfigured && publicId) {
    await cloudinary.uploader.destroy(publicId).catch(() => {})
  }
}

export { upload, cloudinary, deleteImage, isCloudinaryConfigured }
