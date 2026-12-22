import { Router } from 'express';
import {
  createEquipment,
  deleteEquipment,
  getActivity,
  getEquipment,
  listEquipment,
  updateEquipment,
  updateEquipmentStatus,
} from '../controllers/equipmentController.js';
import { authenticate } from '../middleware/auth.js';
import {
  createEquipmentSchema,
  updateEquipmentSchema,
  updateStatusSchema,
  validateBody,
  validateObjectId,
} from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/activity/recent', getActivity);
router.get('/', listEquipment);
router.get('/:id', validateObjectId('id'), getEquipment);
router.post('/', validateBody(createEquipmentSchema), createEquipment);
router.put('/:id', validateObjectId('id'), validateBody(updateEquipmentSchema), updateEquipment);
router.patch(
  '/:id/status',
  validateObjectId('id'),
  validateBody(updateStatusSchema),
  updateEquipmentStatus
);
router.delete('/:id', validateObjectId('id'), deleteEquipment);

export default router;
