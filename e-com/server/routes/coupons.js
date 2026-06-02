import { Router } from 'express';
import { validateCoupon, createCoupon, getCoupons, updateCoupon, deleteCoupon } from '../controllers/couponController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/validate', verifyToken, validateCoupon);
router.post('/', verifyToken, isAdmin, createCoupon);
router.get('/', verifyToken, isAdmin, getCoupons);
router.put('/:id', verifyToken, isAdmin, updateCoupon);
router.delete('/:id', verifyToken, isAdmin, deleteCoupon);

export default router;
