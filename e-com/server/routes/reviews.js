import { Router } from 'express';
import { addReview, updateReview, deleteReview, getProductReviews } from '../controllers/reviewController.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

router.post('/product/:productId', verifyToken, addReview);
router.put('/:reviewId', verifyToken, updateReview);
router.delete('/:reviewId', verifyToken, deleteReview);
router.get('/product/:productId', getProductReviews);

export default router;
