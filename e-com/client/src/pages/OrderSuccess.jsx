import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineCheckCircle } from 'react-icons/hi';

const OrderSuccess = () => {
  const { state } = useLocation();

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <HiOutlineCheckCircle className="w-24 h-24 text-green-400 mx-auto" />
      </motion.div>
      <h1 className="font-heading text-3xl font-bold mt-6">Order Placed!</h1>
      <p className="text-gray-400 mt-3">
        Thank you for your purchase. Your order has been placed successfully.
      </p>
      {state?.orderId && (
        <p className="text-sm text-gray-500 mt-2">Order ID: {state.orderId}</p>
      )}
      <div className="flex gap-4 justify-center mt-8">
        <Link to="/orders" className="btn-outline">View Orders</Link>
        <Link to="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
