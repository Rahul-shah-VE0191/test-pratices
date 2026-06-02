import crypto from 'crypto';
import razorpayInstance from '../config/razorpay.js';
import Order from '../models/Order.js';

// @desc Create Razorpay order
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', orderId } = req.body;

    const options = {
      amount: Math.round(amount * 100), // Razorpay expects paise
      currency,
      receipt: orderId || `receipt_${Date.now()}`,
    };

    const razorpayOrder = await razorpayInstance.orders.create(options);

    res.json({
      success: true,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Verify Razorpay payment signature
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    // Verify signature
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    // Update order
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.paymentResult = {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      status: 'paid',
    };
    order.orderStatus = 'confirmed';
    order.statusHistory.push({ status: 'confirmed', note: 'Payment verified' });
    await order.save();

    res.json({ success: true, message: 'Payment verified', order });
  } catch (error) {
    next(error);
  }
};

// @desc Razorpay webhook handler
export const webhook = async (req, res, next) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(req.body)
      .digest('hex');

    if (expectedSignature !== signature) {
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const event = JSON.parse(req.body);

    switch (event.event) {
      case 'payment.captured': {
        const paymentId = event.payload.payment.entity.id;
        const order = await Order.findOne({ 'paymentResult.razorpayPaymentId': paymentId });
        if (order && order.orderStatus === 'pending') {
          order.orderStatus = 'confirmed';
          order.paymentResult.status = 'paid';
          order.statusHistory.push({ status: 'confirmed', note: 'Webhook: payment captured' });
          await order.save();
        }
        break;
      }
      case 'payment.failed': {
        const paymentId = event.payload.payment.entity.id;
        const orderId = event.payload.payment.entity.notes?.orderId;
        if (orderId) {
          const order = await Order.findById(orderId);
          if (order) {
            order.paymentResult.status = 'failed';
            order.statusHistory.push({ status: 'pending', note: 'Webhook: payment failed' });
            await order.save();
          }
        }
        break;
      }
      case 'refund.processed': {
        const refundId = event.payload.refund.entity.id;
        const paymentId = event.payload.refund.entity.payment_id;
        const order = await Order.findOne({ 'paymentResult.razorpayPaymentId': paymentId });
        if (order) {
          order.orderStatus = 'refunded';
          order.refundId = refundId;
          order.statusHistory.push({ status: 'refunded', note: 'Webhook: refund processed' });
          await order.save();
        }
        break;
      }
    }

    res.json({ status: 'ok' });
  } catch (error) {
    next(error);
  }
};

// @desc Initiate refund (admin)
export const refundPayment = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!order.paymentResult.razorpayPaymentId) {
      return res.status(400).json({ message: 'No payment to refund' });
    }

    const refund = await razorpayInstance.payments.refund(order.paymentResult.razorpayPaymentId, {
      amount: Math.round(order.totalPrice * 100),
      notes: { reason: req.body.reason || 'Admin initiated refund' },
    });

    order.orderStatus = 'refunded';
    order.refundId = refund.id;
    order.statusHistory.push({ status: 'refunded', note: `Refund initiated: ${refund.id}` });
    await order.save();

    res.json({ success: true, refund, order });
  } catch (error) {
    next(error);
  }
};
