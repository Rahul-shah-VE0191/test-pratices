import { Router } from 'express';
import { getProfile, updateProfile, changePassword, addAddress, updateAddress, deleteAddress, toggleWishlist, getWishlist } from '../controllers/userController.js';
import { verifyToken } from '../middleware/auth.js';
import { avatarUpload } from '../middleware/upload.js';

const router = Router();

router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, avatarUpload, updateProfile);
router.put('/change-password', verifyToken, changePassword);
router.post('/address', verifyToken, addAddress);
router.put('/address/:addrId', verifyToken, updateAddress);
router.delete('/address/:addrId', verifyToken, deleteAddress);
router.post('/wishlist/:productId', verifyToken, toggleWishlist);
router.get('/wishlist', verifyToken, getWishlist);

export default router;
