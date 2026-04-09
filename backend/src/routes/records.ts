import Router from '@koa/router'
import { getRecords, createRecord, deleteRecord } from '../controllers/recordsController.js'
import { validateRecord } from '../middleware/validate.js'

const router = new Router()

router.get('/api/records', getRecords)
router.post('/api/records', validateRecord, createRecord)
router.delete('/api/records/:id', deleteRecord)

export default router
