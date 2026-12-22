import { Router } from 'express';
import authRoutes from './authRoutes.js';
import equipmentRoutes from './equipmentRoutes.js';
import healthRoutes from './healthRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/equipment', equipmentRoutes);

export default router;
