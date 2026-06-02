import { motion } from 'framer-motion';
import { HiOutlineTrash, HiOutlineShoppingBag } from 'react-icons/hi';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';

const Wishlist = () => {
  const dispatch = useDispatch();
  // In a real app, fetch wishlist from API
  const wishlistItems = [];

  const handleMoveToCart = (product) => {
    dispatch(addToCart({
      product: product._id,
      name: product.name,
      image: product.thumbnail,
      price: product.discountPrice || product.price,
      countInStock: product.countInStock,
      qty: 1,
    }));
    toast.success('Moved to cart!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">My Wishlist</h1>

      {wishlistItems.length === 0 ? (
        <div className="text-center text-gray-400 py-20">
          <p className="text-xl">Your wishlist is empty</p>
          <p className="mt-2">Save items you love for later!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {wishlistItems.map((product) => (
            <motion.div key={product._id} className="glass-card overflow-hidden">
              <img src={product.thumbnail || '/placeholder.png'} alt={product.name} className="w-full aspect-square object-cover" />
              <div className="p-4">
                <h3 className="text-sm font-medium truncate">{product.name}</h3>
                <p className="text-primary font-bold mt-1">₹{product.price.toLocaleString()}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => handleMoveToCart(product)} className="flex-1 btn-primary text-xs py-2 flex items-center justify-center gap-1">
                    <HiOutlineShoppingBag className="w-4 h-4" /> Cart
                  </button>
                  <button className="p-2 glass-card hover:text-red-400">
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
