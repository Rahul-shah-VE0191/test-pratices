import multer from 'multer';
import multerS3 from 'multer-s3';
import { s3Client } from '../config/s3.js';
import path from 'path';

// File filter: only images
const imageFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// Lazy-initialize multer to avoid reading env vars at import time
let _productUpload;
let _avatarUpload;

export const productUpload = (req, res, next) => {
  if (!_productUpload) {
    _productUpload = multer({
      storage: multerS3({
        s3: s3Client,
        bucket: process.env.AWS_S3_BUCKET,
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: (req, file, cb) => {
          const productId = req.params.id || 'new';
          const filename = `products/${productId}/${Date.now()}-${file.originalname}`;
          cb(null, filename);
        },
      }),
      fileFilter: imageFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }).array('images', 5);
  }
  _productUpload(req, res, next);
};

export const avatarUpload = (req, res, next) => {
  if (!_avatarUpload) {
    _avatarUpload = multer({
      storage: multerS3({
        s3: s3Client,
        bucket: process.env.AWS_S3_BUCKET,
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: (req, file, cb) => {
          const userId = req.user._id;
          const filename = `avatars/${userId}/${Date.now()}-avatar${path.extname(file.originalname)}`;
          cb(null, filename);
        },
      }),
      fileFilter: imageFilter,
      limits: { fileSize: 2 * 1024 * 1024 },
    }).single('avatar');
  }
  _avatarUpload(req, res, next);
};
