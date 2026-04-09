import Router from '@koa/router'
import multer from '@koa/multer'
import { analyze } from '../controllers/analyzeController.js'

const router = new Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (allowed.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('仅支持 JPG / PNG / WebP / GIF 格式'))
    }
  },
})

router.post('/api/analyze', upload.single('image'), analyze)

export default router
