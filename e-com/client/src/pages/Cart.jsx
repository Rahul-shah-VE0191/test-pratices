import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineTrash, HiPlus, HiMinus } from 'react-icons/hi';
import { selectCartItems, selectCartTotal, removeFromCart, updateQty, clearCart } from '../store/slices/cartSlice';

const Cart = () => {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-3xl font-bold mb-4">Your Cart is Empty</h1>
        <p className="text-gray-400 mb-8">Looks like you haven't added anything yet.</p>
        <Link to="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  const taxPrice = Math.round(total * 0.18);
  const shippingPrice = total > 500 ? 0 : 50;
  const grandTotal = total + taxPrice + shippingPrice;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <motion.div
              key={item.product}
              layout
              className="glass-card p-4 flex gap-4"
            >
              <img src={item.image || '/placeholder.png'} alt={item.name} className="w-24 h-24 rounded-lg object-cover" />
              <div className="flex-1">
                <h3 className="font-medium">{item.name}</h3>
                <p className="text-primary font-bold mt-1">₹{item.price.toLocaleString()}</p>
                <div className="flex items-center gap-3 mt-3">
                  <button
                    onClick={() => dispatch(updateQty({ product: item.product, qty: Math.max(1, item.qty - 1) }))}
                    className="w-8 h-8 rounded glass-card flex items-center justify-center hover:border-primary/30"
                  >
                    <HiMinus className="w-4 h-4" />
                  </button>
                  <span className="font-medium">{item.qty}</span>
                  <button
                    onClick={() => dispatch(updateQty({ product: item.product, qty: item.qty + 1 }))}
                    className="w-8 h-8 rounded glass-card flex items-center justify-center hover:border-primary/30"
                  >
                    <HiPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <button
                onClick={() => dispatch(removeFromCart(item.product))}
                className="text-gray-400 hover:text-red-400 self-start"
              >
                <HiOutlineTrash className="w-5 h-5" />
              </button>
            </motion.div>
          ))}

          <button onClick={() => dispatch(clearCart())} className="text-sm text-gray-400 hover:text-red-400">
            Clear Cart
          </button>
        </div>

        {/* Summary */}
        <div className="glass-card p-6 h-fit sticky top-20 space-y-4">
          <h2 className="font-heading text-xl font-bold">Order Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-gray-400">Subtotal</span><span>₹{total.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Tax (18% GST)</span><span>₹{taxPrice.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Shipping</span><span>{shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}</span></div>
            <div className="border-t border-white/10 pt-3 flex justify-between text-lg font-bold">
              <span>Total</span><span className="text-primary">₹{grandTotal.toLocaleString()}</span>
            </div>
          </div>
          <Link to="/checkout" className="btn-primary w-full block text-center mt-4">
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
