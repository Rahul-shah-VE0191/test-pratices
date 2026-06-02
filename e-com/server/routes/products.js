import { Router } from 'express';
import { getProducts, getProduct, getProductBySlug, createProduct, updateProduct, deleteProduct, getFeaturedProducts, getProductsByCategory, getMyProducts } from '../controllers/productController.js';
import { verifyToken, isAdmin, isAdminOrSeller } from '../middleware/auth.js';
import { productUpload } from '../middleware/upload.js';

const router = Router();

router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/category/:catId', getProductsByCategory);
router.get('/slug/:slug', getProductBySlug);
router.get('/my-products', verifyToken, isAdminOrSeller, getMyProducts);
router.get('/:id', getProduct);
router.post('/', verifyToken, isAdminOrSeller, productUpload, createProduct);
router.put('/:id', verifyToken, isAdmin, productUpload, updateProduct);
router.delete('/:id', verifyToken, isAdmin, deleteProduct);

export default router;
