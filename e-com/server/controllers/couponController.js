import Coupon from '../models/Coupon.js';

// @desc Validate coupon
export const validateCoupon = async (req, res, next) => {
  try {
    const { code, cartTotal } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon) return res.status(404).json({ valid: false, message: 'Invalid coupon code' });
    if (coupon.expiresAt < Date.now()) return res.status(400).json({ valid: false, message: 'Coupon expired' });
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ valid: false, message: 'Coupon usage limit reached' });
    }
    if (cartTotal < coupon.minOrderValue) {
      return res.status(400).json({ valid: false, message: `Minimum order ₹${coupon.minOrderValue} required` });
    }

    let discount = 0;
    if (coupon.type === 'percent') {
      discount = Math.round((cartTotal * coupon.value) / 100);
      if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
    } else {
      discount = coupon.value;
    }

    res.json({
      valid: true,
      discount,
      finalTotal: cartTotal - discount,
      message: `Coupon applied! You save ₹${discount}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create coupon (admin)
export const createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

// @desc List coupons (admin)
export const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort('-createdAt');
    res.json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

// @desc Update coupon (admin)
export const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
    res.json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

// @desc Delete coupon (admin)
export const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    next(error);
  }
};
