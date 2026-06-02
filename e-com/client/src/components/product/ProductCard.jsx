import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { HiOutlineHeart, HiHeart, HiOutlineStar } from 'react-icons/hi';
import { addToCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';

const ProductCard = ({ product, isWishlisted, onToggleWishlist }) => {
  const dispatch = useDispatch();

  const handleAddToCart = (e) => {
    e.preventDefault();
    dispatch(addToCart({
      product: product._id,
      name: product.name,
      image: product.thumbnailUrl || product.thumbnail,
      price: product.discountPrice || product.price,
      countInStock: product.countInStock,
      qty: 1,
    }));
    toast.success('Added to cart!');
  };

  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group glass-card overflow-hidden hover:border-primary/30 transition-all duration-300"
    >
      <Link to={`/product/${product.slug}`}>
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-dark">
          <img
            src={product.thumbnailUrl || '/placeholder.png'}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />

          {/* Discount badge */}
          {discountPercent > 0 && (
            <span className="absolute top-3 left-3 bg-primary text-white text-xs font-bold px-2 py-1 rounded-full">
              {discountPercent}% OFF
            </span>
          )}

          {/* Wishlist button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist?.(product._id);
            }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-darker/60 backdrop-blur-sm flex items-center justify-center hover:bg-primary transition-colors"
          >
            {isWishlisted ? (
              <HiHeart className="w-5 h-5 text-primary" />
            ) : (
              <HiOutlineHeart className="w-5 h-5 text-white" />
            )}
          </button>

          {/* Add to Cart overlay */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAddToCart}
              className="w-full bg-primary hover:bg-red-600 text-white py-3 font-semibold text-sm transition-colors"
            >
              Add to Cart
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wider">{product.brand}</p>
          <h3 className="font-medium text-white mt-1 line-clamp-1">{product.name}</h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-2">
            <HiOutlineStar className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm text-gray-300">{product.rating}</span>
            <span className="text-xs text-gray-500">({product.numReviews})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-lg font-bold text-white">
              ₹{(product.discountPrice || product.price).toLocaleString()}
            </span>
            {product.discountPrice > 0 && (
              <span className="text-sm text-gray-500 line-through">
                ₹{product.price.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
