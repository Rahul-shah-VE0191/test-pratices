import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

const seed = async () => {
  try {
    await connectDB();

    await Product.deleteMany({});
    await Category.deleteMany({});
    console.log('Cleared existing data');

    const categories = await Category.insertMany([
      { name: 'Electronics', slug: 'electronics', description: 'Gadgets and devices' },
      { name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories' },
      { name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Home appliances and kitchenware' },
      { name: 'Sports', slug: 'sports', description: 'Sports and fitness equipment' },
      { name: 'Books', slug: 'books', description: 'Books and stationery' },
    ]);
    console.log(`${categories.length} categories created`);

    const [electronics, fashion, homeKitchen, sports, books] = categories;

    const products = await Product.create([
      { name: 'Wireless Noise Cancelling Headphones', description: 'Premium over-ear headphones with ANC, 30hr battery.', category: electronics._id, brand: 'SoundMax', price: 7999, discountPrice: 5999, discountPercent: 25, countInStock: 50, isFeatured: true, tags: ['headphones', 'wireless'], rating: 4.5, numReviews: 128, sku: 'SM-WH-001' },
      { name: 'Smart Fitness Watch Pro', description: 'Advanced fitness tracker with heart rate, GPS, SpO2.', category: electronics._id, brand: 'FitTech', price: 12999, discountPrice: 9999, discountPercent: 23, countInStock: 35, isFeatured: true, tags: ['smartwatch', 'fitness'], rating: 4.3, numReviews: 89, sku: 'FT-SW-002' },
      { name: 'Men Slim Fit Casual Shirt', description: 'Premium cotton slim-fit shirt, modern collar.', category: fashion._id, brand: 'UrbanStyle', price: 1499, discountPrice: 899, discountPercent: 40, countInStock: 200, tags: ['shirt', 'men'], rating: 4.1, numReviews: 256, sku: 'US-SH-003' },
      { name: 'Women Running Shoes Air Mesh', description: 'Lightweight breathable running shoes with cushioned sole.', category: fashion._id, brand: 'SprintX', price: 3499, discountPrice: 2499, discountPercent: 29, countInStock: 80, isFeatured: true, tags: ['shoes', 'women'], rating: 4.6, numReviews: 312, sku: 'SX-RS-004' },
      { name: 'Stainless Steel Pressure Cooker 5L', description: 'Heavy-duty 5L cooker with induction base.', category: homeKitchen._id, brand: 'CookMaster', price: 2999, discountPrice: 2299, discountPercent: 23, countInStock: 60, tags: ['kitchen', 'cooker'], rating: 4.4, numReviews: 178, sku: 'CM-PC-005' },
      { name: 'Automatic Coffee Maker Machine', description: 'Fully automatic drip coffee maker, 12-cup, built-in grinder.', category: homeKitchen._id, brand: 'BrewPro', price: 8999, discountPrice: 6999, discountPercent: 22, countInStock: 25, isFeatured: true, tags: ['coffee', 'kitchen'], rating: 4.7, numReviews: 64, sku: 'BP-CM-006' },
      { name: 'Professional Yoga Mat 6mm', description: 'Anti-slip TPE yoga mat with alignment lines.', category: sports._id, brand: 'ZenFit', price: 1299, discountPrice: 899, discountPercent: 31, countInStock: 150, tags: ['yoga', 'fitness'], rating: 4.2, numReviews: 420, sku: 'ZF-YM-007' },
      { name: 'Adjustable Dumbbell Set 20kg', description: 'Space-saving adjustable pair, 2kg to 20kg.', category: sports._id, brand: 'IronGrip', price: 6999, discountPrice: 5499, discountPercent: 21, countInStock: 30, isFeatured: true, tags: ['gym', 'weights'], rating: 4.5, numReviews: 95, sku: 'IG-DB-008' },
      { name: 'The Psychology of Money', description: 'Timeless lessons on wealth by Morgan Housel.', category: books._id, brand: 'Jaico', price: 399, discountPrice: 299, discountPercent: 25, countInStock: 500, tags: ['finance', 'bestseller'], rating: 4.8, numReviews: 1240, sku: 'JP-BK-009' },
      { name: 'Atomic Habits by James Clear', description: 'Build good habits and break bad ones. NYT Bestseller.', category: books._id, brand: 'Penguin', price: 499, discountPrice: 349, discountPercent: 30, countInStock: 400, isFeatured: true, tags: ['self-help', 'bestseller'], rating: 4.9, numReviews: 2100, sku: 'PG-BK-010' },
    ]);

    console.log(`${products.length} products seeded successfully!`);
  } catch (error) {
    console.error('Seeder error:', error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seed();
