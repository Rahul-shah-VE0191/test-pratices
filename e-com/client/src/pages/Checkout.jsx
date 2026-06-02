import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { selectCartItems, selectCartTotal, clearCart } from '../store/slices/cartSlice';
import { useCreateOrderMutation } from '../store/api/ordersApi';
import { useCreateRazorpayOrderMutation, useVerifyPaymentMutation } from '../store/api/paymentsApi';

const Checkout = () => {
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [createOrder] = useCreateOrderMutation();
  const [createRazorpayOrder] = useCreateRazorpayOrderMutation();
  const [verifyPayment] = useVerifyPaymentMutation();

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [address, setAddress] = useState({
    fullName: '', phone: '', street: '', city: '', state: '', pincode: '',
  });

  const taxPrice = Math.round(subtotal * 0.18);
  const shippingPrice = subtotal > 500 ? 0 : 50;
  const totalPrice = subtotal + taxPrice + shippingPrice;

  const handlePlaceOrder = async () => {
    try {
      const orderData = {
        orderItems: items.map((i) => ({
          product: i.product, name: i.name, image: i.image, qty: i.qty, price: i.price,
        })),
        shippingAddress: address,
        paymentMethod,
      };

      const { data: orderResult } = await createOrder(orderData);
      const orderId = orderResult.order._id;

      if (paymentMethod === 'razorpay') {
        // Create Razorpay order
        const { data: rzpData } = await createRazorpayOrder({ amount: totalPrice, orderId });

        // Open Razorpay checkout
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: rzpData.amount,
          currency: rzpData.currency,
          name: 'MERN Shop',
          description: `Order #${orderId}`,
          order_id: rzpData.razorpayOrderId,
          handler: async (response) => {
            // Verify payment
            await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              orderId,
            });
            dispatch(clearCart());
            navigate('/order-success', { state: { orderId } });
          },
          prefill: { name: address.fullName, contact: address.phone },
          theme: { color: '#e94560' },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // COD
        dispatch(clearCart());
        navigate('/order-success', { state: { orderId } });
      }
    } catch (error) {
      toast.error(error?.data?.message || 'Order failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">Checkout</h1>

      {/* Steps indicator */}
      <div className="flex items-center gap-2 mb-10">
        {['Address', 'Payment', 'Review'].map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step > i + 1 ? 'bg-green-500' : step === i + 1 ? 'bg-primary' : 'bg-white/10'
            }`}>
              {i + 1}
            </div>
            <span className={`text-sm ${step === i + 1 ? 'text-white' : 'text-gray-500'}`}>{s}</span>
            {i < 2 && <div className="w-12 h-0.5 bg-white/10" />}
          </div>
        ))}
      </div>

      <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
        {/* Step 1: Address */}
        {step === 1 && (
          <div className="glass-card p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold">Shipping Address</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input className="input-field" placeholder="Full Name" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} />
              <input className="input-field" placeholder="Phone" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
              <input className="input-field md:col-span-2" placeholder="Street Address" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
              <input className="input-field" placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
              <input className="input-field" placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
              <input className="input-field" placeholder="Pincode" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} />
            </div>
            <button onClick={() => setStep(2)} className="btn-primary">Continue to Payment</button>
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && (
          <div className="glass-card p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold">Payment Method</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 glass-card p-4 cursor-pointer hover:border-primary/30 transition-colors">
                <input type="radio" name="payment" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={(e) => setPaymentMethod(e.target.value)} className="accent-primary" />
                <span>Razorpay (UPI / Card / Netbanking)</span>
              </label>
              <label className="flex items-center gap-3 glass-card p-4 cursor-pointer hover:border-primary/30 transition-colors">
                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={(e) => setPaymentMethod(e.target.value)} className="accent-primary" />
                <span>Cash on Delivery</span>
              </label>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-outline">Back</button>
              <button onClick={() => setStep(3)} className="btn-primary">Review Order</button>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="glass-card p-6 space-y-6">
            <h2 className="font-heading text-xl font-bold">Order Review</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.product} className="flex justify-between text-sm">
                  <span>{item.name} × {item.qty}</span>
                  <span>₹{(item.price * item.qty).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Tax (18%)</span><span>₹{taxPrice.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}</span></div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/10">
                <span>Total</span><span className="text-primary">₹{totalPrice.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="btn-outline">Back</button>
              <button onClick={handlePlaceOrder} className="btn-primary flex-1">
                {paymentMethod === 'razorpay' ? 'Pay Now' : 'Place Order'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Checkout;
