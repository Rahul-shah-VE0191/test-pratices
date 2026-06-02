import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineShoppingBag, HiOutlineHeart, HiOutlineStar } from 'react-icons/hi';
import { selectCurrentUser } from '../../store/slices/authSlice';
import { useGetMyOrdersQuery } from '../../store/api/ordersApi';

const Dashboard = () => {
  const user = useSelector(selectCurrentUser);
  const { data: ordersData } = useGetMyOrdersQuery();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 mb-8">
        <h1 className="font-heading text-2xl font-bold">Welcome back, {user?.name}! 👋</h1>
        <p className="text-gray-400 mt-2">Here's what's happening with your account.</p>
        <div className="flex items-center gap-2 mt-3">
          <span className="bg-primary/20 text-primary text-sm px-3 py-1 rounded-full font-medium">
            ⭐ {user?.loyaltyPoints || 0} Loyalty Points
          </span>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link to="/orders" className="glass-card p-6 hover:border-primary/30 transition-colors">
          <HiOutlineShoppingBag className="w-8 h-8 text-primary" />
          <p className="text-2xl font-bold mt-3">{ordersData?.orders?.length || 0}</p>
          <p className="text-gray-400 text-sm">Total Orders</p>
        </Link>
        <Link to="/wishlist" className="glass-card p-6 hover:border-primary/30 transition-colors">
          <HiOutlineHeart className="w-8 h-8 text-primary" />
          <p className="text-2xl font-bold mt-3">{user?.wishlist?.length || 0}</p>
          <p className="text-gray-400 text-sm">Wishlist Items</p>
        </Link>
        <div className="glass-card p-6">
          <HiOutlineStar className="w-8 h-8 text-primary" />
          <p className="text-2xl font-bold mt-3">{user?.loyaltyPoints || 0}</p>
          <p className="text-gray-400 text-sm">Loyalty Points</p>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-heading text-xl font-bold">Recent Orders</h2>
          <Link to="/orders" className="text-primary text-sm hover:underline">View All</Link>
        </div>
        {ordersData?.orders?.length === 0 ? (
          <p className="text-gray-400">No orders yet. <Link to="/shop" className="text-primary">Start shopping!</Link></p>
        ) : (
          <div className="space-y-3">
            {ordersData?.orders?.slice(0, 3).map((order) => (
              <div key={order._id} className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-sm font-medium">Order #{order._id.slice(-8)}</p>
                  <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">₹{order.totalPrice.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    order.orderStatus === 'delivered' ? 'bg-green-500/20 text-green-400' :
                    order.orderStatus === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <Link to="/profile" className="glass-card p-4 text-center hover:border-primary/30 transition-colors">
          <p className="text-sm font-medium">Edit Profile</p>
        </Link>
        <Link to="/orders" className="glass-card p-4 text-center hover:border-primary/30 transition-colors">
          <p className="text-sm font-medium">My Orders</p>
        </Link>
        <Link to="/wishlist" className="glass-card p-4 text-center hover:border-primary/30 transition-colors">
          <p className="text-sm font-medium">Wishlist</p>
        </Link>
        <Link to="/shop" className="glass-card p-4 text-center hover:border-primary/30 transition-colors">
          <p className="text-sm font-medium">Shop Now</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
