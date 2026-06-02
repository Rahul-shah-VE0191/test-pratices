import Product from '../models/Product.js';
import Category from '../models/Category.js'; // ensure Category model is registered for populate
import ApiFeatures from '../utils/apiFeatures.js';
import { getPresignedUrl, deleteS3Object } from '../config/s3.js';

// @desc Get all products with search, filter, sort, pagination
export const getProducts = async (req, res, next) => {
  try {
    const countQuery = new ApiFeatures(Product.find({ isActive: true }), req.query).search().filter();
    const total = await Product.countDocuments(countQuery.query.getFilter());

    const features = new ApiFeatures(Product.find({ isActive: true }), req.query)
      .search()
      .filter()
      .sort()
      .paginate();

    const products = await features.query.populate('category', 'name slug');

    // Generate presigned URLs for thumbnails
    const productsWithUrls = await Promise.all(
      products.map(async (p) => {
        const product = p.toObject();
        if (product.thumbnail) {
          product.thumbnailUrl = await getPresignedUrl(product.thumbnail);
        }
        return product;
      })
    );

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;

    res.json({
      success: true,
      products: productsWithUrls,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single product by ID
export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const productObj = product.toObject();
    // Generate presigned URLs for all images
    productObj.imageUrls = await Promise.all(
      product.images.map(key => getPresignedUrl(key))
    );

    res.json({ success: true, product: productObj });
  } catch (error) {
    next(error);
  }
};

// @desc Get product by slug
export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name slug');
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const productObj = product.toObject();
    productObj.imageUrls = await Promise.all(product.images.map(key => getPresignedUrl(key)));

    res.json({ success: true, product: productObj });
  } catch (error) {
    next(error);
  }
};

// @desc Create product (admin/seller)
export const createProduct = async (req, res, next) => {
  try {
    const images = req.files ? req.files.map(f => f.key) : [];
    const productData = { ...req.body, images, thumbnail: images[0] || '', createdBy: req.user._id };

    if (req.body.variants) {
      productData.variants = JSON.parse(req.body.variants);
    }
    if (req.body.tags) {
      productData.tags = JSON.parse(req.body.tags);
    }

    const product = await Product.create(productData);
    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc Update product (admin only)
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Only admin can update
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can update products' });
    }

    // If new images uploaded, add them
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(f => f.key);
      req.body.images = [...product.images, ...newImages];
      req.body.thumbnail = req.body.images[0];
    }

    if (req.body.variants) req.body.variants = JSON.parse(req.body.variants);
    if (req.body.tags) req.body.tags = JSON.parse(req.body.tags);

    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, product: updated });
  } catch (error) {
    next(error);
  }
};

// @desc Delete product (admin only)
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Only admin can delete
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can delete products' });
    }

    // Delete images from S3
    await Promise.all(product.images.map(key => deleteS3Object(key)));

    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc Get my products (seller sees own, admin sees all)
export const getMyProducts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const skip = (page - 1) * limit;

    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('category', 'name')
      .populate('createdBy', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    res.json({ success: true, products, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc Get featured products
export const getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isActive: true }).limit(8).populate('category', 'name');
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// @desc Get products by category
export const getProductsByCategory = async (req, res, next) => {
  try {
    const features = new ApiFeatures(
      Product.find({ category: req.params.catId, isActive: true }),
      req.query
    ).sort().paginate();

    const products = await features.query;
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};
