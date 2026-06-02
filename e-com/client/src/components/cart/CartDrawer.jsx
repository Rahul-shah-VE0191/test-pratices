import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { HiOutlineX, HiPlus, HiMinus, HiOutlineTrash } from 'react-icons/hi';
import { selectCartItems, selectCartTotal, removeFromCart, updateQty } from '../../store/slices/cartSlice';

const CartDrawer = ({ open, onClose }) => {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-dark border-l border-white/10 z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="font-heading text-xl font-bold">Shopping Cart ({items.length})</h2>
              <button onClick={onClose} className="text-gray-400 hover:text-white">
                <HiOutlineX className="w-6 h-6" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="text-center text-gray-400 mt-20">
                  <p className="text-lg">Your cart is empty</p>
                  <Link to="/shop" onClick={onClose} className="text-primary mt-2 inline-block">
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.product} className="flex gap-4 glass-card p-3">
                    <img
                      src={item.image || '/placeholder.png'}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium truncate">{item.name}</h4>
                      <p className="text-primary font-bold mt-1">₹{item.price.toLocaleString()}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => dispatch(updateQty({ product: item.product, qty: Math.max(1, item.qty - 1) }))}
                          className="w-6 h-6 rounded bg-white/10 flex items-center justify-center hover:bg-white/20"
                        >
                          <HiMinus className="w-3 h-3" />
                        </button>
                        <span className="text-sm w-6 text-center">{item.qty}</span>
                        <button
                          onClick={() => dispatch(updateQty({ product: item.product, qty: item.qty + 1 }))}
                          className="w-6 h-6 rounded bg-white/10 flex items-center justify-center hover:bg-white/20"
                        >
                          <HiPlus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => dispatch(removeFromCart(item.product))}
                      className="text-gray-400 hover:text-red-400"
                    >
                      <HiOutlineTrash className="w-5 h-5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-white/10 space-y-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">₹{total.toLocaleString()}</span>
                </div>
                <Link
                  to="/checkout"
                  onClick={onClose}
                  className="btn-primary w-full block text-center"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
