import { Router } from 'express';
import { createRazorpayOrder, verifyPayment, webhook, refundPayment } from '../controllers/paymentController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/create-order', verifyToken, createRazorpayOrder);
router.post('/verify', verifyToken, verifyPayment);
router.post('/webhook', webhook); // Raw body handled in server.js
router.post('/refund/:orderId', verifyToken, isAdmin, refundPayment);

export default router;
