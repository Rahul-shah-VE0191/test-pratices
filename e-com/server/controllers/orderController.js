import Order from '../models/Order.js';
import Product from '../models/Product.js';

// @desc Create new order
export const createOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, couponApplied } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    // Calculate prices
    let itemsPrice = 0;
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Product ${item.product} not found` });
      if (product.countInStock < item.qty) {
        return res.status(400).json({ message: `${product.name} is out of stock` });
      }
      itemsPrice += (product.discountPrice || product.price) * item.qty;

      // Decrement stock
      product.countInStock -= item.qty;
      product.sold += item.qty;
      await product.save();
    }

    const taxPrice = Math.round(itemsPrice * 0.18); // 18% GST
    const shippingPrice = itemsPrice > 500 ? 0 : 50;
    let totalPrice = itemsPrice + taxPrice + shippingPrice;

    // Apply coupon discount
    if (couponApplied && couponApplied.discount) {
      totalPrice -= couponApplied.discount;
    }

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      couponApplied,
      statusHistory: [{ status: 'pending', note: 'Order placed' }],
    });

    // Award loyalty points (1 point per ₹100)
    req.user.loyaltyPoints += Math.floor(totalPrice / 100);
    await req.user.save();

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc Get logged-in user's orders
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// @desc Get order by ID
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Users can only view their own orders (admins can view all)
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc Cancel order (user)
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({ message: 'Order cannot be cancelled at this stage' });
    }

    order.orderStatus = 'cancelled';
    order.cancelledAt = Date.now();
    order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by user' });

    // Restore stock
    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.countInStock += item.qty;
        product.sold -= item.qty;
        await product.save();
      }
    }

    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc Get all orders (admin)
export const getAllOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.orderStatus = req.query.status;

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    res.json({ success: true, orders, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc Update order status (admin)
export const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.orderStatus = req.body.status;
    order.statusHistory.push({ status: req.body.status, note: req.body.note || '' });

    if (req.body.status === 'delivered') {
      order.deliveredAt = Date.now();
    }

    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};
