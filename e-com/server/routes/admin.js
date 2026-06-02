import { Router } from 'express';
import { getDashboardStats, getAnalytics, getAllUsers, changeUserRole, deleteUser } from '../controllers/adminController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken, isAdmin); // All admin routes require auth + admin

router.get('/dashboard', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.put('/users/:id/role', changeUserRole);
router.delete('/users/:id', deleteUser);

export default router;
