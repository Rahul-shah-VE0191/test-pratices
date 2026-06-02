import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGetFeaturedProductsQuery } from '../store/api/productsApi';
import ProductCard from '../components/product/ProductCard';
import { HiArrowRight, HiOutlineLightningBolt, HiOutlineTruck, HiOutlineShieldCheck, HiOutlineRefresh } from 'react-icons/hi';

const Home = () => {
  const { data: featuredData, isLoading } = useGetFeaturedProductsQuery();

  return (
    <div className="space-y-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-dark to-darker" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#e9456020,transparent_50%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <span className="inline-block bg-primary/20 text-primary px-4 py-1 rounded-full text-sm font-medium mb-4">
              🔥 Up to 50% off on new arrivals
            </span>
            <h1 className="font-heading text-4xl md:text-6xl font-bold leading-tight">
              The Future of <br />
              <span className="text-primary">Online Shopping</span>
            </h1>
            <p className="text-gray-400 text-lg mt-4 max-w-lg">
              Discover premium products with lightning-fast delivery. Your next favorite item is just a click away.
            </p>
            <div className="flex gap-4 mt-8">
              <Link to="/shop" className="btn-primary flex items-center gap-2">
                Shop Now <HiArrowRight />
              </Link>
              <Link to="/shop?featured=true" className="btn-outline">
                View Deals
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: HiOutlineTruck, label: 'Free Shipping', sub: 'Orders over ₹500' },
            { icon: HiOutlineRefresh, label: 'Easy Returns', sub: '7-day return policy' },
            { icon: HiOutlineShieldCheck, label: 'Secure Payment', sub: '100% protected' },
            { icon: HiOutlineLightningBolt, label: 'Flash Deals', sub: 'Daily new offers' },
          ].map((item, i) => (
            <div key={i} className="glass-card p-4 flex items-center gap-3">
              <item.icon className="w-8 h-8 text-primary flex-shrink-0" />
              <div>
                <p className="font-medium text-sm">{item.label}</p>
                <p className="text-xs text-gray-400">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Flash Sale */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold flex items-center gap-2">
              <HiOutlineLightningBolt className="text-primary" />
              Flash Sale
            </h2>
            <p className="text-gray-400 mt-1">Limited time deals — grab before they're gone!</p>
          </div>
          <Link to="/shop?sort=-discountPercent" className="text-primary hover:underline text-sm font-medium">
            View All →
          </Link>
        </div>
      </section>

      {/* Featured / New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-2xl md:text-3xl font-bold">New Arrivals</h2>
          <Link to="/shop?sort=-createdAt" className="text-primary hover:underline text-sm font-medium">
            View All →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass-card aspect-square animate-pulse bg-white/5 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredData?.products?.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Promo Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-8 bg-gradient-to-r from-navy/50 to-transparent rounded-2xl">
            <h3 className="font-heading text-2xl font-bold">Summer Collection</h3>
            <p className="text-gray-400 mt-2">Up to 40% off on all summer essentials</p>
            <Link to="/shop" className="btn-primary mt-4 inline-block text-sm">Shop Now</Link>
          </div>
          <div className="glass-card p-8 bg-gradient-to-r from-primary/20 to-transparent rounded-2xl">
            <h3 className="font-heading text-2xl font-bold">Premium Range</h3>
            <p className="text-gray-400 mt-2">Exclusive luxury products at best prices</p>
            <Link to="/shop" className="btn-outline mt-4 inline-block text-sm">Explore</Link>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="glass-card p-8 md:p-12 text-center">
          <h2 className="font-heading text-2xl md:text-3xl font-bold">Get 10% Off Your First Order</h2>
          <p className="text-gray-400 mt-2">Subscribe to our newsletter for exclusive deals and updates</p>
          <div className="max-w-md mx-auto mt-6 flex">
            <input type="email" placeholder="Enter your email" className="input-field rounded-r-none" />
            <button className="btn-primary rounded-l-none whitespace-nowrap">Subscribe</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
