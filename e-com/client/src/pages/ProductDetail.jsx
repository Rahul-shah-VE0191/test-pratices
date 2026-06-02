import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { HiOutlineStar, HiStar, HiOutlineHeart, HiOutlineShoppingBag, HiMinus, HiPlus } from 'react-icons/hi';
import { useGetProductBySlugQuery } from '../store/api/productsApi';
import { addToCart } from '../store/slices/cartSlice';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { data, isLoading } = useGetProductBySlugQuery(slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);

  if (isLoading) return <Loader />;
  const product = data?.product;
  if (!product) return <div className="text-center py-20 text-gray-400">Product not found</div>;

  const handleAddToCart = () => {
    dispatch(addToCart({
      product: product._id,
      name: product.name,
      image: product.imageUrls?.[0] || product.thumbnail,
      price: product.discountPrice || product.price,
      countInStock: product.countInStock,
      qty,
    }));
    toast.success('Added to cart!');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Images */}
        <div className="space-y-4">
          <div className="glass-card aspect-square overflow-hidden rounded-2xl">
            <img
              src={product.imageUrls?.[selectedImage] || '/placeholder.png'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.imageUrls?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.imageUrls.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors flex-shrink-0 ${
                    selectedImage === i ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <p className="text-primary text-sm font-medium uppercase tracking-wider">{product.brand}</p>
            <h1 className="font-heading text-3xl font-bold mt-2">{product.name}</h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                i < Math.round(product.rating)
                  ? <HiStar key={i} className="w-5 h-5 text-yellow-400" />
                  : <HiOutlineStar key={i} className="w-5 h-5 text-gray-500" />
              ))}
            </div>
            <span className="text-gray-400 text-sm">({product.numReviews} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-white">
              ₹{(product.discountPrice || product.price).toLocaleString()}
            </span>
            {product.discountPrice > 0 && (
              <>
                <span className="text-xl text-gray-500 line-through">₹{product.price.toLocaleString()}</span>
                <span className="bg-primary/20 text-primary text-sm px-2 py-1 rounded-full font-medium">
                  {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-400 leading-relaxed">{product.description}</p>

          {/* Stock */}
          <p className={`text-sm font-medium ${product.countInStock > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {product.countInStock > 0 ? `${product.countInStock} in stock` : 'Out of Stock'}
          </p>

          {/* Quantity & Actions */}
          {product.countInStock > 0 && (
            <div className="flex items-center gap-4">
              <div className="flex items-center glass-card">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:text-primary">
                  <HiMinus className="w-4 h-4" />
                </button>
                <span className="px-4 font-medium">{qty}</span>
                <button onClick={() => setQty(Math.min(product.countInStock, qty + 1))} className="p-3 hover:text-primary">
                  <HiPlus className="w-4 h-4" />
                </button>
              </div>

              <button onClick={handleAddToCart} className="btn-primary flex items-center gap-2 flex-1">
                <HiOutlineShoppingBag className="w-5 h-5" />
                Add to Cart
              </button>

              <button className="p-3 glass-card hover:border-primary/30 transition-colors">
                <HiOutlineHeart className="w-6 h-6" />
              </button>
            </div>
          )}

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
              {product.tags.map((tag, i) => (
                <span key={i} className="text-xs bg-white/5 text-gray-400 px-3 py-1 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductDetail;
